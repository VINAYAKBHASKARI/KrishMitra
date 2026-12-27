import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_REQUEST_BYTES = 12 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SUPPORTED_LANGUAGES = new Set([
  "en", "hi", "kn", "ta", "te", "ml", "mr", "gu", "bn", "pa", "or", "as",
  "es", "fr", "ar", "pt", "ru", "zh", "ja", "de", "ko", "id",
]);

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

class RequestBodyTooLarge extends Error {}

const readJsonBody = async (request: Request): Promise<unknown> => {
  if (!request.body) throw new Error("The analysis request has no body.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REQUEST_BYTES) {
      await reader.cancel();
      throw new RequestBodyTooLarge("The analysis request is too large.");
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  return JSON.parse(text);
};

const matchesImageSignature = (mimeType: string, base64: string) => {
  try {
    const bytes = Uint8Array.from(atob(base64.slice(0, 24)), (character) => character.charCodeAt(0));
    if (mimeType === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    if (mimeType === "image/png") {
      return bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
    }
    if (mimeType === "image/webp") {
      return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
        && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    }
    return false;
  } catch {
    return false;
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);
  const contentLength = Number(req.headers.get("Content-Length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return jsonResponse({ error: "The combined image size must be no larger than 8 MB." }, 413);
  }

  try {
    const accessToken = req.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!accessToken) return jsonResponse({ error: "Sign in to analyze land photographs." }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !supabaseKey) throw new Error("Supabase function credentials are not configured.");
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) return jsonResponse({ error: "Your session is invalid. Please sign in again." }, 401);

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return jsonResponse({
        error: "Land image analysis is not configured. Set LOVABLE_API_KEY in your Supabase function secrets, then deploy the analyze-land function.",
      }, 503);
    }

    let request: Record<string, unknown>;
    try {
      const parsed: unknown = await readJsonBody(req);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return jsonResponse({ error: "The analysis request must be a JSON object." }, 400);
      }
      request = parsed as Record<string, unknown>;
    } catch (error) {
      if (error instanceof RequestBodyTooLarge) {
        return jsonResponse({ error: "The combined image size must be no larger than 8 MB." }, 413);
      }
      return jsonResponse({ error: "The analysis request contains invalid JSON." }, 400);
    }
    const images = request.images;
    if (!Array.isArray(images) || images.length < 1 || images.length > MAX_IMAGES) {
      return jsonResponse({ error: `Upload between 1 and ${MAX_IMAGES} land photographs.` }, 400);
    }

    let totalBytes = 0;
    const validImages: Array<{ mimeType: string; data: string }> = [];
    for (const image of images) {
      if (
        !image
        || typeof image !== "object"
        || Array.isArray(image)
      ) {
        return jsonResponse({ error: "Only valid JPG, PNG, and WEBP images can be analyzed." }, 400);
      }
      const imageRecord = image as Record<string, unknown>;
      const mimeType = imageRecord.mimeType;
      const imageData = imageRecord.data;
      if (
        typeof mimeType !== "string"
        || !ALLOWED_TYPES.has(mimeType)
        || typeof imageData !== "string"
        || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageData)
      ) {
        return jsonResponse({ error: "Only valid JPG, PNG, and WEBP images can be analyzed." }, 400);
      }
      if (!matchesImageSignature(mimeType, imageData)) {
        return jsonResponse({ error: "The photograph content does not match its declared image type." }, 400);
      }
      const imageBytes = Math.floor((imageData.length * 3) / 4) - (imageData.endsWith("==") ? 2 : imageData.endsWith("=") ? 1 : 0);
      if (imageBytes <= 0 || imageBytes > MAX_IMAGE_BYTES) {
        return jsonResponse({ error: "Each image must be no larger than 4 MB." }, 413);
      }
      totalBytes += imageBytes;
      validImages.push({ mimeType, data: imageData });
    }
    if (totalBytes > 8 * 1024 * 1024) {
      return jsonResponse({ error: "The combined image size must be no larger than 8 MB." }, 413);
    }

    const { location, soilType, labResults, climate, farmerInputs, language } = request;
    const requestedLanguage = typeof language === "string" ? language.split("-")[0] : "en";
    const climateInput = climate && typeof climate === "object" && !Array.isArray(climate)
      ? climate as Record<string, unknown>
      : {};
    const farmerInput = farmerInputs && typeof farmerInputs === "object" && !Array.isArray(farmerInputs)
      ? farmerInputs as Record<string, unknown>
      : {};
    const context = {
      location: typeof location === "string" ? location.slice(0, 120) : "",
      soilType: typeof soilType === "string" ? soilType.slice(0, 120) : "",
      labResults: typeof labResults === "string" ? labResults.slice(0, 500) : "",
      climate: {
        temperature: typeof climateInput.temperature === "string" ? climateInput.temperature.slice(0, 20) : "",
        humidity: typeof climateInput.humidity === "string" ? climateInput.humidity.slice(0, 20) : "",
        rainfall: typeof climateInput.rainfall === "string" ? climateInput.rainfall.slice(0, 20) : "",
      },
      farmerInputs: {
        landArea: typeof farmerInput.landArea === "string" ? farmerInput.landArea.slice(0, 40) : "",
        irrigation: typeof farmerInput.irrigation === "string" ? farmerInput.irrigation.slice(0, 40) : "",
        previousCrops: typeof farmerInput.previousCrops === "string" ? farmerInput.previousCrops.slice(0, 250) : "",
        preferredSeason: typeof farmerInput.preferredSeason === "string" ? farmerInput.preferredSeason.slice(0, 40) : "",
      },
      language: SUPPORTED_LANGUAGES.has(requestedLanguage) ? requestedLanguage : "en",
    };
    const prompt = `Analyze the attached agricultural field photographs and return ONLY a JSON object in ${context.language}.
Use only visible evidence to describe soil surface/texture appearance, visible soil colour, apparent dry/moist surface (never a percentage), vegetation/cover, crop residues, drainage, erosion, waterlogging clues, and land condition. State uncertainty where an image cannot establish a fact.
Never infer or invent soil pH, NPK, salinity, or other chemical measurements from a photograph. Clearly label visible soil observations as estimates. Lab measurements may only be repeated as farmer-provided lab results.
Use this farmer-provided context when relevant; do not invent missing conditions: ${JSON.stringify(context)}
Provide observations and practical next steps only. Crop recommendations and scores are calculated by the application from its crop database, not by visual guessing.
Required JSON shape:
{"visibleCharacteristics":{"soilSurface":"...","soilColour":"...","surfaceMoistureAppearance":"...","vegetation":"...","cropResidues":"...","landCondition":"...","otherFeatures":["..."],"soilTextureEstimate":"...","drainageEstimate":"...","erosionIndicators":"...","waterloggingIndicators":"..."},"soilChemistryNotice":"...","farmerProvidedMeasurements":"...","nextSteps":["..."]}
Do not include markdown fences.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{
          role: "user",
          content: [
            { type: "text", text: prompt },
            ...validImages.map((image) => ({
              type: "image_url",
              image_url: { url: `data:${image.mimeType};base64,${image.data}` },
            })),
          ],
        }],
        temperature: 0.2,
        max_tokens: 1200,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) return jsonResponse({ error: "The AI service is busy. Please try again shortly." }, 429);
      if (response.status === 402) return jsonResponse({ error: "The AI service requires credits. Please contact the app administrator." }, 402);
      console.error("Land analysis gateway error:", response.status);
      return jsonResponse({ error: "Land image analysis is temporarily unavailable. Please try again later." }, 502);
    }

    const completion = await response.json();
    const content = completion?.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("The AI service returned an invalid response.");
    let result: unknown;
    try {
      result = JSON.parse(content);
    } catch {
      throw new Error("The AI service returned an unreadable analysis. Please try again.");
    }
    if (
      !result
      || typeof result !== "object"
      || !("visibleCharacteristics" in result)
      || !("nextSteps" in result)
      || !Array.isArray(result.nextSteps)
    ) {
      throw new Error("The AI service returned an incomplete analysis. Please try again.");
    }
    const analysis = result as Record<string, unknown>;
    const characteristics = analysis.visibleCharacteristics;
    const isText = (value: unknown) => typeof value === "string" && value.trim().length > 0;
    if (
      !characteristics
      || typeof characteristics !== "object"
      || !isText((characteristics as Record<string, unknown>).soilSurface)
      || !isText((characteristics as Record<string, unknown>).soilColour)
      || !isText((characteristics as Record<string, unknown>).surfaceMoistureAppearance)
      || !isText((characteristics as Record<string, unknown>).vegetation)
      || !isText((characteristics as Record<string, unknown>).cropResidues)
      || !isText((characteristics as Record<string, unknown>).landCondition)
      || !isText((characteristics as Record<string, unknown>).soilTextureEstimate)
      || !isText((characteristics as Record<string, unknown>).drainageEstimate)
      || !isText((characteristics as Record<string, unknown>).erosionIndicators)
      || !isText((characteristics as Record<string, unknown>).waterloggingIndicators)
      || !Array.isArray((characteristics as Record<string, unknown>).otherFeatures)
      || !(characteristics as Record<string, unknown>).otherFeatures.every(isText)
      || !isText(analysis.soilChemistryNotice)
      || typeof analysis.farmerProvidedMeasurements !== "string"
      || !analysis.nextSteps.every(isText)
    ) {
      throw new Error("The AI service returned incomplete land observations. Please try again.");
    }
    return jsonResponse({ data: result });
  } catch (error) {
    console.error("Land image analysis failed:", error);
    return jsonResponse({ error: error instanceof Error ? error.message : "Land image analysis failed." }, 500);
  }
});
