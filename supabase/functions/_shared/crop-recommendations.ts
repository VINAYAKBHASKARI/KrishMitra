export interface CropConditions {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph_level: number;
  temperature: number;
  humidity?: number;
  rainfall: number;
}

export interface CropRecommendation {
  crop: string;
  score: number;
  description: string;
  soilSuitability: string;
  climateSuitability: string;
  expectedConditions: string;
}

interface Range {
  min: number;
  max: number;
  margin: number;
}

interface CropProfile {
  crop: string;
  description: string;
  soilSuitability: string;
  climateSuitability: string;
  expectedConditions: string;
  nitrogen: Range;
  phosphorus: Range;
  potassium: Range;
  ph: Range;
  temperature: Range;
  humidity: Range;
  rainfall: Range;
}

const profiles: CropProfile[] = [
  {
    crop: "Rice",
    description: "A warm-season cereal suited to moist, fertile fields.",
    soilSuitability: "N 80–140, P 35–60, K 30–60 kg/ha; pH 5.5–7.0.",
    climateSuitability: "Warm (22–32°C), humid (70–90% RH), with dependable rainfall.",
    expectedConditions: "Keep soil consistently moist; provide drainage and irrigation control.",
    nitrogen: { min: 80, max: 140, margin: 60 },
    phosphorus: { min: 35, max: 60, margin: 35 },
    potassium: { min: 30, max: 60, margin: 35 },
    ph: { min: 5.5, max: 7, margin: 1.5 },
    temperature: { min: 22, max: 32, margin: 15 },
    humidity: { min: 70, max: 90, margin: 35 },
    rainfall: { min: 150, max: 300, margin: 150 },
  },
  {
    crop: "Wheat",
    description: "A cool-season cereal that performs best in fertile, well-drained soil.",
    soilSuitability: "N 60–120, P 30–60, K 25–60 kg/ha; pH 6.0–7.5.",
    climateSuitability: "Cool growth period (12–25°C), moderate humidity, limited excess rain.",
    expectedConditions: "Use well-drained loam; avoid heat during flowering and grain fill.",
    nitrogen: { min: 60, max: 120, margin: 55 },
    phosphorus: { min: 30, max: 60, margin: 35 },
    potassium: { min: 25, max: 60, margin: 35 },
    ph: { min: 6, max: 7.5, margin: 1.5 },
    temperature: { min: 12, max: 25, margin: 15 },
    humidity: { min: 40, max: 70, margin: 35 },
    rainfall: { min: 30, max: 100, margin: 100 },
  },
  {
    crop: "Maize",
    description: "A versatile cereal with a strong response to balanced nutrients.",
    soilSuitability: "N 80–140, P 35–60, K 35–65 kg/ha; pH 5.5–7.5.",
    climateSuitability: "Warm (18–30°C), moderate humidity, and regular rainfall.",
    expectedConditions: "Provide good drainage and moisture around tasseling and silking.",
    nitrogen: { min: 80, max: 140, margin: 60 },
    phosphorus: { min: 35, max: 60, margin: 35 },
    potassium: { min: 35, max: 65, margin: 35 },
    ph: { min: 5.5, max: 7.5, margin: 1.5 },
    temperature: { min: 18, max: 30, margin: 15 },
    humidity: { min: 45, max: 75, margin: 35 },
    rainfall: { min: 50, max: 150, margin: 120 },
  },
  {
    crop: "Cotton",
    description: "A warm-season fiber crop suited to deep soils and a long frost-free period.",
    soilSuitability: "N 50–100, P 25–50, K 30–70 kg/ha; pH 6.0–8.0.",
    climateSuitability: "Warm (22–35°C), moderate humidity, and moderate rainfall.",
    expectedConditions: "Choose deep, well-drained soil; avoid waterlogging during boll development.",
    nitrogen: { min: 50, max: 100, margin: 50 },
    phosphorus: { min: 25, max: 50, margin: 30 },
    potassium: { min: 30, max: 70, margin: 40 },
    ph: { min: 6, max: 8, margin: 1.5 },
    temperature: { min: 22, max: 35, margin: 15 },
    humidity: { min: 40, max: 70, margin: 35 },
    rainfall: { min: 50, max: 150, margin: 120 },
  },
  {
    crop: "Millets",
    description: "Drought-tolerant small grains that can thrive with modest inputs.",
    soilSuitability: "N 30–80, P 20–50, K 20–50 kg/ha; pH 5.5–7.5.",
    climateSuitability: "Warm (22–35°C), lower humidity, and relatively low rainfall.",
    expectedConditions: "Suitable for rain-fed fields; avoid prolonged waterlogging.",
    nitrogen: { min: 30, max: 80, margin: 45 },
    phosphorus: { min: 20, max: 50, margin: 30 },
    potassium: { min: 20, max: 50, margin: 30 },
    ph: { min: 5.5, max: 7.5, margin: 1.5 },
    temperature: { min: 22, max: 35, margin: 15 },
    humidity: { min: 30, max: 60, margin: 35 },
    rainfall: { min: 20, max: 100, margin: 100 },
  },
  {
    crop: "Sugarcane",
    description: "A long-duration crop with high water and nutrient demand.",
    soilSuitability: "N 100–180, P 40–80, K 80–150 kg/ha; pH 6.0–7.5.",
    climateSuitability: "Warm (24–35°C), humid, with abundant water through the growing season.",
    expectedConditions: "Requires a long frost-free season, deep soil, and reliable irrigation.",
    nitrogen: { min: 100, max: 180, margin: 70 },
    phosphorus: { min: 40, max: 80, margin: 45 },
    potassium: { min: 80, max: 150, margin: 60 },
    ph: { min: 6, max: 7.5, margin: 1.5 },
    temperature: { min: 24, max: 35, margin: 15 },
    humidity: { min: 60, max: 85, margin: 35 },
    rainfall: { min: 150, max: 300, margin: 150 },
  },
  {
    crop: "Pulses",
    description: "Leguminous crops that can fix atmospheric nitrogen when properly inoculated.",
    soilSuitability: "N 20–60, P 35–70, K 25–55 kg/ha; pH 6.0–7.5.",
    climateSuitability: "Mild-to-warm (18–30°C), moderate humidity, and moderate rainfall.",
    expectedConditions: "Use well-drained soil; avoid excess nitrogen and standing water.",
    nitrogen: { min: 20, max: 60, margin: 40 },
    phosphorus: { min: 35, max: 70, margin: 40 },
    potassium: { min: 25, max: 55, margin: 30 },
    ph: { min: 6, max: 7.5, margin: 1.5 },
    temperature: { min: 18, max: 30, margin: 15 },
    humidity: { min: 40, max: 70, margin: 35 },
    rainfall: { min: 40, max: 120, margin: 100 },
  },
  {
    crop: "Chickpea",
    description: "A cool-season pulse adapted to relatively dry conditions.",
    soilSuitability: "N 20–40, P 30–60, K 20–45 kg/ha; pH 6.0–8.0.",
    climateSuitability: "Cool-to-mild (15–25°C), low-to-moderate humidity, and low rainfall.",
    expectedConditions: "Needs a dry harvest period and well-drained soil.",
    nitrogen: { min: 20, max: 40, margin: 35 },
    phosphorus: { min: 30, max: 60, margin: 35 },
    potassium: { min: 20, max: 45, margin: 30 },
    ph: { min: 6, max: 8, margin: 1.5 },
    temperature: { min: 15, max: 25, margin: 15 },
    humidity: { min: 30, max: 60, margin: 35 },
    rainfall: { min: 20, max: 80, margin: 90 },
  },
  {
    crop: "Groundnut",
    description: "A warm-season legume whose pods develop underground.",
    soilSuitability: "N 20–40, P 30–60, K 40–80 kg/ha; pH 5.8–7.0.",
    climateSuitability: "Warm (22–30°C), moderate humidity, and steady moderate rainfall.",
    expectedConditions: "Use loose, well-drained soil for peg penetration and pod lifting.",
    nitrogen: { min: 20, max: 40, margin: 35 },
    phosphorus: { min: 30, max: 60, margin: 35 },
    potassium: { min: 40, max: 80, margin: 45 },
    ph: { min: 5.8, max: 7, margin: 1.5 },
    temperature: { min: 22, max: 30, margin: 15 },
    humidity: { min: 50, max: 75, margin: 35 },
    rainfall: { min: 50, max: 150, margin: 120 },
  },
  {
    crop: "Soybean",
    description: "A protein-rich legume that benefits from effective rhizobial nodulation.",
    soilSuitability: "N 30–60, P 40–70, K 40–80 kg/ha; pH 6.0–7.5.",
    climateSuitability: "Warm (20–30°C), moderate humidity, and regular rainfall.",
    expectedConditions: "Ensure drainage and inoculate seed where compatible rhizobia are absent.",
    nitrogen: { min: 30, max: 60, margin: 40 },
    phosphorus: { min: 40, max: 70, margin: 40 },
    potassium: { min: 40, max: 80, margin: 45 },
    ph: { min: 6, max: 7.5, margin: 1.5 },
    temperature: { min: 20, max: 30, margin: 15 },
    humidity: { min: 50, max: 75, margin: 35 },
    rainfall: { min: 60, max: 160, margin: 120 },
  },
  {
    crop: "Barley",
    description: "A cool-season cereal tolerant of drier conditions than many other grains.",
    soilSuitability: "N 40–90, P 25–50, K 20–50 kg/ha; pH 6.0–8.0.",
    climateSuitability: "Cool (12–25°C), lower humidity, and low-to-moderate rainfall.",
    expectedConditions: "Use well-drained soils; avoid prolonged heat during grain fill.",
    nitrogen: { min: 40, max: 90, margin: 45 },
    phosphorus: { min: 25, max: 50, margin: 30 },
    potassium: { min: 20, max: 50, margin: 30 },
    ph: { min: 6, max: 8, margin: 1.5 },
    temperature: { min: 12, max: 25, margin: 15 },
    humidity: { min: 35, max: 65, margin: 35 },
    rainfall: { min: 20, max: 80, margin: 90 },
  },
  {
    crop: "Sorghum",
    description: "A heat- and drought-resilient cereal for semi-arid production.",
    soilSuitability: "N 40–90, P 20–50, K 20–50 kg/ha; pH 5.5–8.0.",
    climateSuitability: "Warm-to-hot (25–35°C), lower humidity, and modest rainfall.",
    expectedConditions: "Performs well in rain-fed systems; avoid waterlogging.",
    nitrogen: { min: 40, max: 90, margin: 45 },
    phosphorus: { min: 20, max: 50, margin: 30 },
    potassium: { min: 20, max: 50, margin: 30 },
    ph: { min: 5.5, max: 8, margin: 1.5 },
    temperature: { min: 25, max: 35, margin: 15 },
    humidity: { min: 30, max: 60, margin: 35 },
    rainfall: { min: 30, max: 100, margin: 100 },
  },
];

const scoreRange = (value: number, range: Range) => {
  if (value >= range.min && value <= range.max) return 100;
  const distance = value < range.min ? range.min - value : value - range.max;
  return Math.max(0, Math.round(100 * (1 - distance / range.margin)));
};

export function rankCropRecommendations(conditions: CropConditions): CropRecommendation[] {
  return profiles
    .map((profile) => {
      const dimensions: Array<{ score: number; weight: number }> = [
        {
          score: (
            scoreRange(conditions.nitrogen, profile.nitrogen)
            + scoreRange(conditions.phosphorus, profile.phosphorus)
            + scoreRange(conditions.potassium, profile.potassium)
          ) / 3,
          weight: 0.35,
        },
        { score: scoreRange(conditions.ph_level, profile.ph), weight: 0.15 },
        { score: scoreRange(conditions.temperature, profile.temperature), weight: 0.2 },
        { score: scoreRange(conditions.rainfall, profile.rainfall), weight: 0.2 },
      ];
      if (conditions.humidity !== undefined) {
        dimensions.push({ score: scoreRange(conditions.humidity, profile.humidity), weight: 0.1 });
      }
      const totalWeight = dimensions.reduce((sum, dimension) => sum + dimension.weight, 0);
      const score = Math.round(
        dimensions.reduce((sum, dimension) => sum + dimension.score * dimension.weight, 0) / totalWeight,
      );

      return {
        crop: profile.crop,
        score,
        description: profile.description,
        soilSuitability: profile.soilSuitability,
        climateSuitability: profile.climateSuitability,
        expectedConditions: profile.expectedConditions,
      };
    })
    .sort((a, b) => b.score - a.score || a.crop.localeCompare(b.crop))
    .slice(0, 5);
}
