import { supabase } from "@/integrations/supabase/client";

export interface LandAnalysisImage {
  mimeType: string;
  data: string;
}

export interface LandAnalysisResult {
  visibleCharacteristics: {
    soilSurface: string;
    soilColour: string;
    surfaceMoistureAppearance: string;
    vegetation: string;
    cropResidues: string;
    landCondition: string;
    otherFeatures: string[];
    soilTextureEstimate: string;
    drainageEstimate: string;
    erosionIndicators: string;
    waterloggingIndicators: string;
  };
  soilChemistryNotice: string;
  farmerProvidedMeasurements: string;
  nextSteps: string[];
}

export interface LandAnalysisInput {
  images: LandAnalysisImage[];
  location: string;
  soilType: string;
  labResults: string;
  climate: {
    temperature: string;
    humidity: string;
    rainfall: string;
  };
  farmerInputs: {
    landArea: string;
    irrigation: string;
    previousCrops: string;
    preferredSeason: string;
  };
  language: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isString = (value: unknown): value is string => typeof value === "string";
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isString);

const isLandAnalysisResult = (value: unknown): value is LandAnalysisResult => {
  if (!isRecord(value) || !isRecord(value.visibleCharacteristics)) return false;
  const characteristics = value.visibleCharacteristics;
  return (
    isNonEmptyString(characteristics.soilSurface)
    && isNonEmptyString(characteristics.soilColour)
    && isNonEmptyString(characteristics.surfaceMoistureAppearance)
    && isNonEmptyString(characteristics.vegetation)
    && isNonEmptyString(characteristics.cropResidues)
    && isNonEmptyString(characteristics.landCondition)
    && isNonEmptyString(characteristics.soilTextureEstimate)
    && isNonEmptyString(characteristics.drainageEstimate)
    && isNonEmptyString(characteristics.erosionIndicators)
    && isNonEmptyString(characteristics.waterloggingIndicators)
    && isStringArray(characteristics.otherFeatures)
    && isString(value.soilChemistryNotice)
    && isString(value.farmerProvidedMeasurements)
    && isStringArray(value.nextSteps)
    && value.nextSteps.length > 0
  );
};

export async function analyzeLand(input: LandAnalysisInput): Promise<LandAnalysisResult> {
  const { data, error } = await supabase.functions.invoke("analyze-land", { body: input });
  if (error) {
    const context = error.context;
    if (context instanceof Response) {
      const body: unknown = await context.clone().json().catch(() => null);
      if (body && typeof body === "object" && "error" in body && typeof body.error === "string") {
        throw new Error(body.error);
      }
    }
    throw error;
  }
  if (!data || typeof data !== "object" || !("data" in data) || !isLandAnalysisResult(data.data)) {
    throw new Error("The land analysis service returned an invalid response.");
  }
  return data.data;
}
