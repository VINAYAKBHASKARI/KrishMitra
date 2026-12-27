import { supabase } from "@/integrations/supabase/client";
import { rankCropRecommendations, type CropRecommendation } from "@/lib/crop-recommendations";

export interface AgriInputRecord {
  id: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph_level: number;
  temperature: number;
  humidity?: number;
  rainfall: number;
  previous_crop: string | null;
  soil_moisture: number;
  created_at: string;
}

export interface AgriResultRecord {
  id: string;
  input_id: string;
  best_crop: string;
  yield_prediction: number;
  fertilizer_plan: string;
  crop_recommendations?: CropRecommendation[];
  created_at: string;
}

export interface PredictionSummary {
  input: AgriInputRecord;
  result: AgriResultRecord | null;
}

export interface PredictionStats {
  totalPredictions: number;
  avgYield: number;
  mostCommonCrop: string;
}

const LEGACY_PREDICTIONS_STORAGE_KEY = "agriadvisor_predictions";
const PREDICTIONS_STORAGE_PREFIX = "krishimitra_predictions";

const getPredictionStorageKey = async () => {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const userId = data.session?.user.id;
  if (!userId) throw new Error("Sign in to access saved predictions.");

  const storageKey = `${PREDICTIONS_STORAGE_PREFIX}:${userId}`;
  const hasUserPredictions = localStorage.getItem(storageKey) !== null;
  const legacyPredictions = localStorage.getItem(LEGACY_PREDICTIONS_STORAGE_KEY);
  if (!hasUserPredictions && legacyPredictions) {
    localStorage.setItem(storageKey, legacyPredictions);
    localStorage.removeItem(LEGACY_PREDICTIONS_STORAGE_KEY);
  } else if (hasUserPredictions && legacyPredictions) {
    localStorage.removeItem(LEGACY_PREDICTIONS_STORAGE_KEY);
  }
  return storageKey;
};

const readStoredPredictions = (storageKey: string): PredictionSummary[] => {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("Saved prediction data is invalid.");
  return parsed as PredictionSummary[];
};

const writeStoredPredictions = (storageKey: string, items: PredictionSummary[]) => {
  localStorage.setItem(storageKey, JSON.stringify(items));
};

const generateId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const computePrediction = (input: Omit<AgriInputRecord, "id" | "created_at">) => {
  const { nitrogen, phosphorus, potassium, ph_level, temperature, rainfall, soil_moisture } = input;

  const crop_recommendations = rankCropRecommendations(input);
  const best_crop = crop_recommendations[0]?.crop ?? "Pulses";

  // Yield prediction formula
  const base_yield = 3000;
  const n_factor = (nitrogen / 100) * 500;
  const p_factor = (phosphorus / 50) * 400;
  const k_factor = (potassium / 50) * 300;
  const ph_factor = ph_level >= 6 && ph_level <= 7.5 ? 200 : -100;
  const temp_factor = temperature >= 20 && temperature <= 30 ? 300 : -150;
  const rain_factor = rainfall >= 100 && rainfall <= 250 ? 400 : -100;
  const moisture_factor = (soil_moisture / 100) * 200;

  const yield_prediction = Math.round(
    Math.max(
      1500,
      base_yield + n_factor + p_factor + k_factor + ph_factor + temp_factor + rain_factor + moisture_factor
    )
  );

  // Fertilizer plan logic
  const n_deficit = Math.max(0, 90 - nitrogen);
  const p_deficit = Math.max(0, 45 - phosphorus);
  const k_deficit = Math.max(0, 45 - potassium);

  let fertilizer_plan = "Balanced NPK 10-10-10";
  if (n_deficit > 30) {
    fertilizer_plan = `High Nitrogen (Urea ${Math.round(n_deficit * 2)}kg/ha) + Balanced PK`;
  } else if (p_deficit > 20) {
    fertilizer_plan = `High Phosphorus (DAP ${Math.round(p_deficit * 2.5)}kg/ha) + NK`;
  } else if (k_deficit > 20) {
    fertilizer_plan = `High Potassium (MOP ${Math.round(k_deficit * 2)}kg/ha) + NP`;
  } else if (n_deficit > 10 || p_deficit > 10 || k_deficit > 10) {
    fertilizer_plan = `NPK 20-20-20 at ${Math.round((n_deficit + p_deficit + k_deficit) * 1.5)}kg/ha`;
  } else {
    fertilizer_plan = "Maintenance dose: NPK 10-10-10 at 150kg/ha";
  }

  if (ph_level < 6) {
    fertilizer_plan += " + Lime 500kg/ha for pH correction";
  } else if (ph_level > 7.5) {
    fertilizer_plan += " + Sulfur 200kg/ha for pH correction";
  }

  return { best_crop, yield_prediction, fertilizer_plan, crop_recommendations };
};

export const createPrediction = async (
  input: Omit<AgriInputRecord, "id" | "created_at">
): Promise<PredictionSummary> => {
  const storageKey = await getPredictionStorageKey();
  const now = new Date().toISOString();
  const inputRecord: AgriInputRecord = {
    ...input,
    id: generateId(),
    created_at: now,
  };

  const resultRecord: AgriResultRecord = {
    id: generateId(),
    input_id: inputRecord.id,
    ...computePrediction(input),
    created_at: now,
  };

  const summary: PredictionSummary = {
    input: inputRecord,
    result: resultRecord,
  };

  const existing = readStoredPredictions(storageKey);
  writeStoredPredictions(storageKey, [summary, ...existing]);
  return summary;
};

export const fetchPredictionStats = async (): Promise<PredictionStats> => {
  const items = readStoredPredictions(await getPredictionStorageKey());
  const results = items.map((item) => item.result).filter((r): r is AgriResultRecord => r !== null);

  if (results.length === 0) {
    return {
      totalPredictions: items.length,
      avgYield: 0,
      mostCommonCrop: "N/A",
    };
  }

  const avgYield = results.reduce((sum, r) => sum + Number(r.yield_prediction), 0) / results.length;
  const cropCounts: Record<string, number> = {};
  results.forEach((r) => {
    cropCounts[r.best_crop] = (cropCounts[r.best_crop] || 0) + 1;
  });
  const mostCommonCrop = Object.entries(cropCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

  return {
    totalPredictions: items.length,
    avgYield: Math.round(avgYield),
    mostCommonCrop,
  };
};

export const fetchPredictionHistory = async (limit?: number): Promise<PredictionSummary[]> => {
  const items = readStoredPredictions(await getPredictionStorageKey());
  return limit ? items.slice(0, limit) : items;
};

export const fetchPredictionDetail = async (inputId: string): Promise<PredictionSummary | null> => {
  const items = readStoredPredictions(await getPredictionStorageKey());
  return items.find((item) => item.input.id === inputId) || null;
};

export const fetchLatestPredictionDetail = async (): Promise<PredictionSummary | null> => {
  const items = readStoredPredictions(await getPredictionStorageKey());
  return items.find((item) => item.result !== null) || null;
};

export const deletePrediction = async (inputId: string): Promise<void> => {
  const storageKey = await getPredictionStorageKey();
  const items = readStoredPredictions(storageKey);
  writeStoredPredictions(storageKey, items.filter((item) => item.input.id !== inputId));
};

export const clearAllPredictions = async (): Promise<void> => {
  localStorage.removeItem(await getPredictionStorageKey());
};

export const exportAllPredictions = async (): Promise<string> => {
  return JSON.stringify(readStoredPredictions(await getPredictionStorageKey()), null, 2);
};
