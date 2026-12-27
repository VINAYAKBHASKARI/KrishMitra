import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Camera, CameraOff, CheckCircle2, Loader2, MapPin, RotateCcw, Sprout, SwitchCamera, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { analyzeLand, type LandAnalysisResult } from "@/lib/land-analysis";
import { cropGuides, rankCatalogCrops, type RankedCrop } from "@/lib/crop-guides";
import { loadProfile } from "@/lib/local-profile";
import { useAuth } from "@/auth/AuthContext";

const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface PreviewImage {
  file: File;
  url: string;
  mimeType: string;
  source: "camera" | "gallery";
}

const imageMimeType = (file: File) => {
  if (file.type === "image/jpg") return "image/jpeg";
  if (file.type) return ALLOWED_TYPES.has(file.type) ? file.type : null;
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  return null;
};

const toBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Could not read ${file.name}.`));
        return;
      }
      resolve(reader.result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  });

const compressImage = async (file: File): Promise<Blob> => {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the photograph.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("This browser could not compress the photograph.")),
        "image/jpeg",
        0.82,
      );
    });
  } finally {
    bitmap.close();
  }
};

export default function LandAnalysis() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [images, setImages] = useState<PreviewImage[]>([]);
  const imagesRef = useRef<PreviewImage[]>([]);
  const cameraRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mountedRef = useRef(true);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeCameraId, setActiveCameraId] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("");
  const [soilType, setSoilType] = useState("");
  const [labResults, setLabResults] = useState("");
  const [soilPh, setSoilPh] = useState("");
  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [rainfall, setRainfall] = useState("");
  const [irrigation, setIrrigation] = useState("unknown");
  const [previousCrops, setPreviousCrops] = useState("");
  const [season, setSeason] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LandAnalysisResult | null>(null);
  const [recommendations, setRecommendations] = useState<RankedCrop[]>([]);

  useEffect(() => {
    if (!user) return;
    try {
      setLocation(loadProfile(user.id).farm_location);
    } catch (error) {
      console.error("Could not load the saved farm location:", error);
      toast.error(t("landAnalysis.profileError"));
    }
  }, [t, user]);

  imagesRef.current = images;
  useEffect(() => () => imagesRef.current.forEach((image) => URL.revokeObjectURL(image.url)), []);
  const stopCamera = useCallback(() => {
    cameraRef.current?.getTracks().forEach((track) => track.stop());
    cameraRef.current = null;
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cameraRef.current?.getTracks().forEach((track) => track.stop());
      cameraRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && cameraOpen && cameraRef.current) {
      videoRef.current.srcObject = cameraRef.current;
      void videoRef.current.play().catch((error: unknown) => {
        console.error("Could not start the camera preview:", error);
      });
    }
  }, [cameraOpen]);

  const openCamera = useCallback(async (deviceId?: string) => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t("landAnalysis.cameraUnsupported"));
      return;
    }
    stopCamera();
    try {
      const videoConstraints: MediaTrackConstraints = deviceId
        ? { deviceId: { exact: deviceId } }
        : { facingMode: { ideal: "environment" }, width: { ideal: 1600 }, height: { ideal: 1200 } };
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      } catch (error) {
        const canRetryGeneric = !deviceId
          && error instanceof DOMException
          && ["OverconstrainedError", "NotFoundError"].includes(error.name);
        if (!canRetryGeneric) throw error;
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      cameraRef.current = stream;
      setCameraOpen(true);
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (cameraRef.current !== stream) return;
        setCameraDevices(devices.filter((device) => device.kind === "videoinput"));
      } catch (error) {
        console.error("Could not enumerate device cameras:", error);
        setCameraDevices([]);
      }
      setActiveCameraId(stream.getVideoTracks()[0]?.getSettings().deviceId || deviceId || "");
      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (cameraRef.current === stream) {
          cameraRef.current = null;
          setCameraOpen(false);
          setCameraError(t("landAnalysis.cameraStopped"));
        }
      }, { once: true });
    } catch (error) {
      console.error("Could not open the device camera:", error);
      const name = error instanceof DOMException ? error.name : "";
      setCameraError(
        name === "NotAllowedError" || name === "SecurityError"
          ? t("landAnalysis.cameraPermission")
          : name === "NotFoundError" || name === "OverconstrainedError"
            ? t("landAnalysis.cameraUnavailable")
            : t("landAnalysis.cameraFailure"),
      );
    }
  }, [stopCamera, t]);

  const capturePhoto = () => {
    const video = videoRef.current;
    if (capturing) return;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError(t("landAnalysis.cameraNotReady"));
      return;
    }
    if (images.length >= MAX_IMAGES) {
      toast.error(t("landAnalysis.imageLimit", { count: MAX_IMAGES }));
      return;
    }
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError(t("landAnalysis.captureFailure"));
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturing(true);
    canvas.toBlob((blob) => {
      setCapturing(false);
      if (!blob) {
        setCameraError(t("landAnalysis.captureFailure"));
        return;
      }
      const file = new File([blob], `land-photo-${Date.now()}.jpg`, { type: "image/jpeg" });
      const combinedSize = [...images.map((image) => image.file.size), file.size]
        .reduce((total, size) => total + size, 0);
      if (file.size > MAX_IMAGE_BYTES || combinedSize > 8 * 1024 * 1024) {
        setCameraError(t("landAnalysis.imageSize"));
        return;
      }
      setImages((current) => [...current, {
        file,
        mimeType: "image/jpeg",
        source: "camera",
        url: URL.createObjectURL(file),
      }]);
      setResult(null);
    }, "image/jpeg", 0.82);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const selected = Array.from(files);
    const typedFiles = selected.map((file) => ({ file, mimeType: imageMimeType(file) }));
    const invalid = typedFiles.some(({ mimeType }) => mimeType === null);
    if (invalid) {
      toast.error(t("landAnalysis.invalidType"));
      return;
    }
    const validFiles = typedFiles.filter(
      (item): item is { file: File; mimeType: string } => item.mimeType !== null,
    );
    if (selected.some((file) => file.size > MAX_IMAGE_BYTES || file.size === 0)) {
      toast.error(t("landAnalysis.imageSize"));
      return;
    }
    if (images.length + selected.length > MAX_IMAGES) {
      toast.error(t("landAnalysis.imageLimit", { count: MAX_IMAGES }));
      return;
    }
    const combinedSize = [...images.map((image) => image.file.size), ...selected.map((file) => file.size)]
      .reduce((total, size) => total + size, 0);
    if (combinedSize > 8 * 1024 * 1024) {
      toast.error(t("landAnalysis.totalImageSize"));
      return;
    }
    setResult(null);
    setImages((current) => [
      ...current,
      ...validFiles.map(({ file, mimeType }) => ({
        file,
        mimeType,
        source: "gallery" as const,
        url: URL.createObjectURL(file),
      })),
    ]);
  };

  const removeImage = (index: number) => {
    setImages((current) => {
      const removed = current[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return current.filter((_, imageIndex) => imageIndex !== index);
    });
    setResult(null);
  };

  const handleAnalyze = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (images.length === 0) {
      toast.error(t("landAnalysis.addPhoto"));
      return;
    }
    setLoading(true);
    setResult(null);
    setRecommendations([]);
    try {
      const encodedImages = await Promise.all(images.map(async ({ file }) => {
        const compressed = await compressImage(file);
        return {
          mimeType: compressed.type || "image/jpeg",
          data: await toBase64(new File([compressed], file.name, { type: compressed.type || "image/jpeg" })),
        };
      }));
      const labMeasurements = [
        labResults.trim(),
        soilPh ? `pH: ${soilPh}` : "",
        nitrogen ? `N: ${nitrogen} kg/ha` : "",
        phosphorus ? `P: ${phosphorus} kg/ha` : "",
        potassium ? `K: ${potassium} kg/ha` : "",
      ].filter(Boolean).join("; ");
      const analysis = await analyzeLand({
        images: encodedImages,
        location: location.trim(),
        soilType: soilType.trim(),
        labResults: labMeasurements,
        climate: { temperature, humidity, rainfall },
        farmerInputs: {
          landArea: area.trim(),
          irrigation,
          previousCrops: previousCrops.trim(),
          preferredSeason: season,
        },
        language: i18n.resolvedLanguage || "en",
      });
      const scored = rankCatalogCrops({
        season: season as "" | "kharif" | "rabi" | "summer" | "year-round",
        irrigation: irrigation as "unknown" | "rainfed" | "limited" | "reliable",
        soilType: soilType.trim(),
        ph: soilPh ? Number(soilPh) : undefined,
        temperature: temperature ? Number(temperature) : undefined,
        rainfall: rainfall ? Number(rainfall) : undefined,
      });
      setResult(analysis);
      setRecommendations(scored);
    } catch (error) {
      console.error("Land analysis failed:", error);
      toast.error(error instanceof Error ? error.message : t("landAnalysis.error"));
    } finally {
      setLoading(false);
    }
  };

  const enteredLabResults = [
    labResults.trim(),
    soilPh ? `pH ${soilPh}` : "",
    nitrogen ? `N ${nitrogen} kg/ha` : "",
    phosphorus ? `P ${phosphorus} kg/ha` : "",
    potassium ? `K ${potassium} kg/ha` : "",
  ].filter(Boolean).join(" · ");

  return (
    <div className="container mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold sm:text-3xl">
          <Camera className="h-7 w-7 text-primary" />
          {t("landAnalysis.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("landAnalysis.subtitle")}</p>
      </div>

      <Card className="border-amber-500/25 bg-amber-500/5 shadow-none">
        <CardContent className="flex gap-3 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>{t("landAnalysis.chemistryWarning")}</p>
        </CardContent>
      </Card>

      <form onSubmit={handleAnalyze} className="space-y-6">
        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">{t("landAnalysis.photosTitle")}</CardTitle>
            <CardDescription>{t("landAnalysis.photosDescription", { count: MAX_IMAGES })}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!cameraOpen ? (
              <Button type="button" variant="outline" onClick={() => void openCamera()} className="w-full gap-2 sm:w-auto">
                <Camera className="h-4 w-4" />
                {t("landAnalysis.openCamera")}
              </Button>
            ) : (
              <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  aria-label={t("landAnalysis.cameraPreview")}
                  className="max-h-[60vh] w-full rounded-lg bg-black object-contain"
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" onClick={capturePhoto} disabled={capturing || images.length >= MAX_IMAGES} className="gap-2">
                    {capturing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                    {capturing ? t("landAnalysis.capturing") : t("landAnalysis.capturePhoto")}
                  </Button>
                  {cameraDevices.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const currentIndex = cameraDevices.findIndex((device) => device.deviceId === activeCameraId);
                        const next = cameraDevices[(currentIndex + 1) % cameraDevices.length];
                        if (next) void openCamera(next.deviceId);
                      }}
                      className="gap-2"
                    >
                      <SwitchCamera className="h-4 w-4" />
                      {t("landAnalysis.switchCamera")}
                    </Button>
                  )}
                  <Button type="button" variant="outline" onClick={stopCamera} className="gap-2">
                    <CameraOff className="h-4 w-4" />
                    {t("landAnalysis.closeCamera")}
                  </Button>
                </div>
              </div>
            )}
            {cameraError && (
              <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-800 dark:text-amber-300">
                {cameraError} {t("landAnalysis.galleryFallback")}
              </p>
            )}
            <Label
              htmlFor="land-photos"
              className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-5 text-center transition-colors hover:border-primary/60 hover:bg-primary/10"
            >
              <Upload className="mb-2 h-7 w-7 text-primary" />
              <span className="font-medium">{t("landAnalysis.uploadPrompt")}</span>
              <span className="mt-1 text-xs text-muted-foreground">{t("landAnalysis.uploadTypes")}</span>
            </Label>
            <Input
              id="land-photos"
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              multiple
              className="sr-only"
              onChange={(event) => {
                handleFiles(event.currentTarget.files);
                event.currentTarget.value = "";
              }}
              aria-label={t("landAnalysis.uploadPrompt")}
            />
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((image, index) => (
                  <div key={`${image.file.name}-${index}`} className="relative overflow-hidden rounded-lg border bg-muted">
                    <img src={image.url} alt={t("landAnalysis.photoAlt", { index: index + 1 })} className="h-36 w-full object-cover" />
                    <div className="absolute right-2 top-2 flex gap-1">
                      {image.source === "camera" && (
                        <button
                          type="button"
                          onClick={() => {
                            removeImage(index);
                            void openCamera();
                          }}
                          aria-label={t("landAnalysis.retakePhoto", { name: image.file.name })}
                          className="rounded-full bg-background/90 p-1.5 text-foreground shadow"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={t("landAnalysis.removePhoto", { name: image.file.name })}
                        className="rounded-full bg-background/90 p-1.5 text-foreground shadow"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="truncate px-2 py-1.5 text-xs text-muted-foreground">{image.file.name}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle className="text-base">{t("landAnalysis.contextTitle")}</CardTitle>
            <CardDescription>{t("landAnalysis.contextDescription")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="land-location">{t("landAnalysis.location")}</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="land-location" className="pl-9" value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t("landAnalysis.locationPlaceholder")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-soil">{t("landAnalysis.soilType")}</Label>
              <Input id="land-soil" value={soilType} onChange={(event) => setSoilType(event.target.value)} placeholder={t("landAnalysis.soilPlaceholder")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-area">{t("landAnalysis.landArea")}</Label>
              <Input id="land-area" type="number" min="0" step="0.01" value={area} onChange={(event) => setArea(event.target.value)} placeholder={t("landAnalysis.areaPlaceholder")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-irrigation">{t("landAnalysis.irrigation")}</Label>
              <select id="land-irrigation" value={irrigation} onChange={(event) => setIrrigation(event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="unknown">{t("landAnalysis.irrigationUnknown")}</option>
                <option value="rainfed">{t("landAnalysis.rainfed")}</option>
                <option value="limited">{t("landAnalysis.irrigationLimited")}</option>
                <option value="reliable">{t("landAnalysis.irrigationReliable")}</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-season">{t("landAnalysis.preferredSeason")}</Label>
              <select id="land-season" value={season} onChange={(event) => setSeason(event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">{t("landAnalysis.seasonUnknown")}</option>
                <option value="kharif">{t("landAnalysis.kharif")}</option>
                <option value="rabi">{t("landAnalysis.rabi")}</option>
                <option value="summer">{t("landAnalysis.summer")}</option>
                <option value="year-round">{t("landAnalysis.yearRound")}</option>
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="land-previous-crops">{t("landAnalysis.previousCrops")}</Label>
              <Input id="land-previous-crops" value={previousCrops} onChange={(event) => setPreviousCrops(event.target.value)} placeholder={t("landAnalysis.previousCropsPlaceholder")} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="land-lab">{t("landAnalysis.labResults")}</Label>
              <Textarea id="land-lab" value={labResults} onChange={(event) => setLabResults(event.target.value)} placeholder={t("landAnalysis.labPlaceholder")} />
              <p className="text-xs text-muted-foreground">{t("landAnalysis.labHelp")}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-ph">{t("landAnalysis.measuredPh")}</Label>
              <Input id="land-ph" type="number" min="0" max="14" step="0.1" value={soilPh} onChange={(event) => setSoilPh(event.target.value)} placeholder="pH" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-n">{t("landAnalysis.measuredNitrogen")}</Label>
              <Input id="land-n" type="number" min="0" step="0.1" value={nitrogen} onChange={(event) => setNitrogen(event.target.value)} placeholder="kg/ha" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-p">{t("landAnalysis.measuredPhosphorus")}</Label>
              <Input id="land-p" type="number" min="0" step="0.1" value={phosphorus} onChange={(event) => setPhosphorus(event.target.value)} placeholder="kg/ha" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-k">{t("landAnalysis.measuredPotassium")}</Label>
              <Input id="land-k" type="number" min="0" step="0.1" value={potassium} onChange={(event) => setPotassium(event.target.value)} placeholder="kg/ha" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-temperature">{t("landAnalysis.temperature")}</Label>
              <Input id="land-temperature" type="number" step="0.1" value={temperature} onChange={(event) => setTemperature(event.target.value)} placeholder="°C" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-humidity">{t("landAnalysis.humidity")}</Label>
              <Input id="land-humidity" type="number" step="0.1" min="0" max="100" value={humidity} onChange={(event) => setHumidity(event.target.value)} placeholder="%" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="land-rainfall">{t("landAnalysis.rainfall")}</Label>
              <Input id="land-rainfall" type="number" step="0.1" min="0" value={rainfall} onChange={(event) => setRainfall(event.target.value)} placeholder="mm" />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={loading || images.length === 0} className="gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sprout className="h-4 w-4" />}
            {loading ? t("landAnalysis.analyzing") : t("landAnalysis.analyze")}
          </Button>
        </div>
      </form>

      {loading && (
        <Card className="shadow-soft">
          <CardContent className="flex items-center justify-center gap-3 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            {t("landAnalysis.loading")}
          </CardContent>
        </Card>
      )}

      {result && (
        <div className="space-y-6" aria-live="polite">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>{t("landAnalysis.observations")}</CardTitle>
              <CardDescription>{t("landAnalysis.observationsDisclaimer")}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {[
                [t("landAnalysis.soilSurface"), result.visibleCharacteristics.soilSurface],
                [t("landAnalysis.soilColour"), result.visibleCharacteristics.soilColour],
                [t("landAnalysis.surfaceMoisture"), result.visibleCharacteristics.surfaceMoistureAppearance],
                [t("landAnalysis.vegetation"), result.visibleCharacteristics.vegetation],
                [t("landAnalysis.cropResidues"), result.visibleCharacteristics.cropResidues],
                [t("landAnalysis.landCondition"), result.visibleCharacteristics.landCondition],
                [t("landAnalysis.textureEstimate"), result.visibleCharacteristics.soilTextureEstimate],
                [t("landAnalysis.drainageEstimate"), result.visibleCharacteristics.drainageEstimate],
                [t("landAnalysis.erosionIndicators"), result.visibleCharacteristics.erosionIndicators],
                [t("landAnalysis.waterloggingIndicators"), result.visibleCharacteristics.waterloggingIndicators],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border bg-muted/20 p-3">
                  <p className="text-xs font-medium text-muted-foreground">{label}</p>
                  <p className="mt-1 text-sm">{value}</p>
                </div>
              ))}
              {result.visibleCharacteristics.otherFeatures.length > 0 && (
                <div className="rounded-lg border bg-muted/20 p-3">
                  <p className="text-xs font-medium text-muted-foreground">{t("landAnalysis.otherFeatures")}</p>
                  <ul className="mt-1 list-inside list-disc text-sm">
                    {result.visibleCharacteristics.otherFeatures.map((feature, index) => <li key={`${feature}-${index}`}>{feature}</li>)}
                  </ul>
                </div>
              )}
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 sm:col-span-2">
                <p className="text-xs font-medium text-amber-800 dark:text-amber-300">{t("landAnalysis.chemistry")}</p>
                <p className="mt-1 text-sm">{t("landAnalysis.chemistryWarning")}</p>
                <p className="mt-2 text-xs text-muted-foreground">{enteredLabResults || t("landAnalysis.noLabResults")}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>{t("landAnalysis.recommendations")}</CardTitle>
              <CardDescription>
                {t("landAnalysis.scoreDisclaimer")} {t("landAnalysis.catalogCount", { count: cropGuides.length })}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {recommendations.map((recommendation, index) => (
                <div key={recommendation.crop.name} className="rounded-xl border p-4">
                  <div className="flex gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-primary">
                      {recommendation.crop.image && recommendation.crop.image !== "/placeholder.svg"
                        ? <img src={recommendation.crop.image} alt="" className="h-full w-full object-cover" />
                        : <Sprout className="h-7 w-7" aria-hidden="true" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-muted-foreground">{t("landAnalysis.rank", { rank: index + 1 })}</p>
                          <h3 className="font-semibold">{recommendation.crop.name}</h3>
                          <p className="text-xs text-muted-foreground">{recommendation.crop.scientificName}</p>
                        </div>
                        <span className="shrink-0 text-lg font-bold text-primary">
                          {recommendation.score === null ? t("landAnalysis.provisional") : `${recommendation.score}%`}
                        </span>
                      </div>
                    </div>
                  </div>
                  {recommendation.score !== null && (
                    <Progress value={recommendation.score} aria-label={`${recommendation.crop.name}: ${recommendation.score}%`} className="my-3 h-2" />
                  )}
                  {recommendation.provisional && (
                    <p className="mt-2 rounded bg-amber-500/5 p-2 text-xs text-amber-800 dark:text-amber-300">
                      {t("landAnalysis.provisionalReason", { coverage: recommendation.evidenceCoverage })}
                    </p>
                  )}
                  <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                    {recommendation.reasons.map((reason, reasonIndex) => (
                      <li key={`${reason.key}-${reasonIndex}`}>• {t(reason.key, reason.values)}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-muted-foreground">{recommendation.crop.water}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{recommendation.crop.duration}</p>
                  <details className="mt-3 border-t pt-3">
                    <summary className="cursor-pointer text-sm font-medium text-primary">{t("landAnalysis.viewCropDetails")}</summary>
                    <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                      <p><strong>{t("cropSearch.soilTypes")}:</strong> {recommendation.crop.soilTypes}</p>
                      <p><strong>{t("cropSearch.ph")}:</strong> {recommendation.crop.ph ? `${recommendation.crop.ph[0]}–${recommendation.crop.ph[1]}` : t("landAnalysis.notAvailable")}</p>
                      <p><strong>{t("cropSearch.nutrients")}:</strong> {recommendation.crop.nutrients}</p>
                      <p><strong>{t("cropSearch.temperature")}:</strong> {recommendation.crop.temperature ? `${recommendation.crop.temperature[0]}–${recommendation.crop.temperature[1]} °C` : t("landAnalysis.notAvailable")}</p>
                      <p><strong>{t("cropSearch.seasons")}:</strong> {recommendation.crop.seasons}</p>
                      <p><strong>{t("cropSearch.irrigation")}:</strong> {recommendation.crop.irrigation}</p>
                      <p><strong>{t("cropSearch.fertilizer")}:</strong> {recommendation.crop.fertilizer}</p>
                      <p><strong>{t("cropSearch.pests")}:</strong> {recommendation.crop.pests}</p>
                      <p className="sm:col-span-2"><strong>{t("cropSearch.harvest")}:</strong> {recommendation.crop.harvest}</p>
                    </div>
                  </details>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader><CardTitle>{t("landAnalysis.nextSteps")}</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {result.nextSteps.map((step, index) => (
                  <li key={`${step}-${index}`} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
