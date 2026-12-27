import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Activity, BookOpen, Droplets, ExternalLink, Loader2, Search, Sprout } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { fetchWeatherByCity, type WeatherData } from "@/lib/weather";
import { cropGuidanceNotice, cropGuides, type CropGuide } from "@/lib/crop-guides";

const fieldRows = (crop: CropGuide) => [
  ["cropSearch.soilTypes", crop.soilTypes],
  ["cropSearch.ph", crop.ph ? `${crop.ph[0]}–${crop.ph[1]}` : "cropSearch.notAvailable"],
  ["cropSearch.nutrients", crop.nutrients],
  ["cropSearch.temperature", crop.temperature ? `${crop.temperature[0]}–${crop.temperature[1]} °C` : "cropSearch.notAvailable"],
  ["cropSearch.humidity", crop.humidity],
  ["cropSearch.rainfall", crop.rainfall],
  ["cropSearch.seasons", crop.seasons],
  ["cropSearch.water", crop.water],
  ["cropSearch.duration", crop.duration],
  ["cropSearch.fertilizer", crop.fertilizer],
  ["cropSearch.irrigation", crop.irrigation],
  ["cropSearch.pests", crop.pests],
  ["cropSearch.harvest", crop.harvest],
] as const;

const intervalScore = (value: number, range: [number, number], margin: number) => {
  if (value >= range[0] && value <= range[1]) return 100;
  const distance = value < range[0] ? range[0] - value : value - range[1];
  return Math.max(0, Math.round(100 * (1 - distance / margin)));
};

export default function ExploreCrops() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [selectedCrop, setSelectedCrop] = useState<CropGuide | null>(null);
  const [location, setLocation] = useState("");
  const [soilPh, setSoilPh] = useState("");
  const [soilType, setSoilType] = useState("");
  const [waterAccess, setWaterAccess] = useState("unknown");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized || selectedCrop?.name.toLowerCase() === normalized) return [];
    return cropGuides.filter((crop) => crop.name.toLowerCase().includes(normalized)).slice(0, 6);
  }, [query, selectedCrop]);

  const selectCrop = (crop: CropGuide) => {
    setSelectedCrop(crop);
    setQuery(crop.name);
  };

  const loadLocation = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const city = location.trim();
    if (!city) return;
    setLoading(true);
    try {
      setWeather(await fetchWeatherByCity(city));
    } catch (error) {
      console.error("Could not load local crop conditions:", error);
      toast.error(error instanceof Error ? error.message : t("cropSearch.locationError"));
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const pH = Number(soilPh);
  const phAvailable = soilPh.trim() !== "" && Number.isFinite(pH) && pH >= 0 && pH <= 14;
  const waterScore = waterAccess === "reliable" ? 90 : waterAccess === "limited" ? 35 : null;
  const climateScore = selectedCrop && weather && selectedCrop.temperature
    ? intervalScore(weather.temperature, selectedCrop.temperature, 12)
    : null;
  const phScore = selectedCrop && phAvailable && selectedCrop.ph
    ? intervalScore(pH, selectedCrop.ph, 2)
    : null;
  const soilTerms = ["clay", "loam", "sandy", "sand", "silt", "black", "red", "alluvial", "laterite"];
  const reportedSoilTerms = soilTerms.filter((term) => soilType.toLowerCase().includes(term));
  const soilTypeScore = selectedCrop && reportedSoilTerms.length > 0
    ? reportedSoilTerms.some((term) => selectedCrop.soilTypes.toLowerCase().includes(term)) ? 100 : 35
    : null;
  const availableSoilScores = [phScore, soilTypeScore].filter((score): score is number => score !== null);
  const soilScore = availableSoilScores.length > 0
    ? Math.round(availableSoilScores.reduce((sum, score) => sum + score, 0) / availableSoilScores.length)
    : null;
  const scoreFactors = [
    climateScore === null ? null : { score: climateScore, weight: 0.5 },
    soilScore === null ? null : { score: soilScore, weight: 0.3 },
    waterScore === null ? null : { score: waterScore, weight: 0.2 },
  ].filter((factor): factor is { score: number; weight: number } => factor !== null);
  const overallScore = climateScore === null || scoreFactors.length < 2
    ? null
    : Math.round(scoreFactors.reduce((sum, factor) => sum + factor.score * factor.weight, 0)
      / scoreFactors.reduce((sum, factor) => sum + factor.weight, 0));
  const challenges = selectedCrop && weather
    ? [
        climateScore !== null && climateScore < 70 ? t("cropSearch.temperatureChallenge") : null,
        phScore !== null && phScore < 70 ? t("cropSearch.phChallenge") : null,
        soilTypeScore !== null && soilTypeScore < 70 ? t("cropSearch.soilTypeChallenge") : null,
        waterAccess === "limited" && ["high", "moderate"].some((level) => selectedCrop.water.toLowerCase().includes(level))
          ? t("cropSearch.waterChallenge")
          : null,
      ].filter((item): item is string => item !== null)
    : [];

  return (
    <div className="container mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold sm:text-3xl">
          <BookOpen className="h-7 w-7 text-primary" />
          {t("cropSearch.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("cropSearch.subtitle")}</p>
      </div>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="text-base">{t("cropSearch.findCrop")}</CardTitle>
          <CardDescription>{t("cropSearch.findCropHelp")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (selectedCrop && selectedCrop.name.toLowerCase() !== event.target.value.toLowerCase()) {
                  setSelectedCrop(null);
                }
              }}
              placeholder={t("cropSearch.placeholder")}
              className="pl-9"
              role="combobox"
              aria-expanded={suggestions.length > 0}
              aria-controls="crop-suggestions"
              aria-autocomplete="list"
            />
            {suggestions.length > 0 && (
              <div id="crop-suggestions" role="listbox" className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border bg-popover p-1 shadow-medium">
                {suggestions.map((crop) => (
                  <button
                    key={crop.name}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => selectCrop(crop)}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                  >
                    <Sprout className="h-4 w-4 text-primary" />
                    {crop.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {cropGuides.map((crop) => (
              <Button
                key={crop.name}
                type="button"
                variant={selectedCrop?.name === crop.name ? "default" : "outline"}
                size="sm"
                onClick={() => selectCrop(crop)}
              >
                {crop.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedCrop && (
        <>
          <Card className="overflow-hidden shadow-soft">
            <div className="grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div className="relative flex min-h-52 flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/15 via-muted to-accent/15 text-primary md:min-h-full">
                {selectedCrop.image && selectedCrop.image !== "/placeholder.svg" ? (
                  <img
                    src={selectedCrop.image}
                    alt={t("cropSearch.cropImageAlt", { crop: selectedCrop.name })}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <>
                    <Sprout className="h-12 w-12" aria-hidden="true" />
                    <span className="font-medium">{selectedCrop.name}</span>
                    <span className="text-xs">{t("cropSearch.photoUnavailable")}</span>
                  </>
                )}
              </div>
              <div className="p-5 sm:p-7">
                <Badge variant="secondary">{t("cropSearch.cropGuide")}</Badge>
                <h2 className="mt-3 text-2xl font-bold">{selectedCrop.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{t("cropSearch.cropGuideIntro")}</p>
                <p className="mt-4 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">{cropGuidanceNotice}</p>
              </div>
            </div>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4 text-primary" />
                {t("cropSearch.localAssessment")}
              </CardTitle>
              <CardDescription>{t("cropSearch.localAssessmentHelp")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={loadLocation} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-2">
                  <Label htmlFor="crop-location">{t("cropSearch.location")}</Label>
                  <Input id="crop-location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t("cropSearch.cityPlaceholder")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop-ph">{t("cropSearch.soilPh")}</Label>
                  <Input id="crop-ph" type="number" min="0" max="14" step="0.1" value={soilPh} onChange={(event) => setSoilPh(event.target.value)} placeholder={t("cropSearch.optionalLabPh")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop-soil-type">{t("cropSearch.soilType")}</Label>
                  <Input id="crop-soil-type" value={soilType} onChange={(event) => setSoilType(event.target.value)} placeholder={t("cropSearch.soilTypePlaceholder")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="crop-water">{t("cropSearch.waterAccess")}</Label>
                  <select id="crop-water" value={waterAccess} onChange={(event) => setWaterAccess(event.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="unknown">{t("cropSearch.unknown")}</option>
                    <option value="reliable">{t("cropSearch.reliable")}</option>
                    <option value="moderate">{t("cropSearch.moderate")}</option>
                    <option value="limited">{t("cropSearch.limited")}</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={loading || !location.trim()} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    {loading ? t("cropSearch.checking") : t("cropSearch.checkLocation")}
                  </Button>
                </div>
              </form>

              {weather && overallScore !== null && (
                <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{weather.location}</h3>
                      <p className="text-xs text-muted-foreground">
                        {t("cropSearch.currentConditions", {
                          temperature: weather.temperature,
                          humidity: weather.humidity,
                          rainfall: weather.rainfall,
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">{t("cropSearch.overallScore")}</p>
                      <p className="text-2xl font-bold text-primary">{overallScore}%</p>
                    </div>
                  </div>
                  <Progress value={overallScore} aria-label={t("cropSearch.suitabilityScore", { score: overallScore })} className="h-2" />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border bg-background p-3">
                      <p className="text-xs text-muted-foreground">{t("cropSearch.climateSuitability")}</p>
                      <p className="mt-1 font-semibold">{climateScore}%</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t("cropSearch.temperatureOnly")}</p>
                    </div>
                    <div className="rounded-lg border bg-background p-3">
                      <p className="text-xs text-muted-foreground">{t("cropSearch.soilSuitability")}</p>
                      <p className="mt-1 font-semibold">{soilScore === null ? t("cropSearch.notAssessed") : `${soilScore}%`}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {phScore !== null ? t("cropSearch.phComparison", { ph: soilPh }) : t("cropSearch.labPhNeeded")}
                        {soilTypeScore !== null && ` ${soilTypeScore === 100 ? t("cropSearch.soilTypeMatch") : t("cropSearch.soilTypeMismatch")}`}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-background p-3">
                      <p className="text-xs text-muted-foreground">{t("cropSearch.waterConsiderations")}</p>
                      <p className="mt-1 flex items-center gap-1 font-semibold"><Droplets className="h-4 w-4 text-sky-600" />{t(`cropSearch.${waterAccess}`)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t("cropSearch.waterAvailabilityDisclaimer")}</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("cropSearch.scoreMethod", {
                      ph: selectedCrop.ph?.[0] ?? t("cropSearch.notAvailable"),
                      maxPh: selectedCrop.ph?.[1] ?? t("cropSearch.notAvailable"),
                      minTemp: selectedCrop.temperature?.[0] ?? t("cropSearch.notAvailable"),
                      maxTemp: selectedCrop.temperature?.[1] ?? t("cropSearch.notAvailable"),
                    })}
                  </p>
                  {challenges.length > 0 ? (
                    <div>
                      <p className="mb-1 text-sm font-semibold">{t("cropSearch.challenges")}</p>
                      <ul className="list-inside list-disc text-sm text-muted-foreground">{challenges.map((challenge) => <li key={challenge}>{challenge}</li>)}</ul>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">{t("cropSearch.noMajorChallenge")}</p>
                  )}
                </div>
              )}
              {weather && overallScore === null && (
                <p className="rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground">
                  {selectedCrop.temperature
                    ? t("cropSearch.needMoreInputs")
                    : t("cropSearch.requirementsUnavailable")}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base">{t("cropSearch.farmingGuide")}</CardTitle>
              <CardDescription>{t("cropSearch.farmingGuideDisclaimer")}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {fieldRows(selectedCrop).map(([key, value]) => (
                <div key={key} className="rounded-lg border bg-card p-3">
                  <p className="text-xs font-semibold text-primary">{t(key)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{value}</p>
                </div>
              ))}
              <div className="rounded-lg border bg-card p-3 sm:col-span-2">
                <p className="text-xs font-semibold text-primary">{t("cropSearch.references")}</p>
                <a href={selectedCrop.reference} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-primary underline">
                  {t("cropSearch.faoReference")} <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <p className="mt-1 text-xs text-muted-foreground">{t("cropSearch.localReference")}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground"><BookOpen className="h-3.5 w-3.5" />{t("cropSearch.advisoryNotice")}</p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
