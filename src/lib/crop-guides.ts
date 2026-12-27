export interface CropGuide {
  name: string;
  image: string;
  scientificName?: string;
  category?: "Cereal" | "Pulse" | "Oilseed" | "Commercial" | "Vegetable" | "Fruit";
  seasonCodes?: Array<"kharif" | "rabi" | "summer" | "year-round">;
  waterDemand?: "low" | "moderate" | "high" | null;
  soilClasses?: string[] | null;
  soilTypes: string;
  ph: [number, number] | null;
  nitrogen?: null;
  phosphorus?: null;
  potassium?: null;
  temperature: [number, number] | null;
  humidityRange?: [number, number] | null;
  humidity: string;
  rainfallRange?: [number, number] | null;
  rainfall: string;
  seasons: string;
  water: string;
  duration: string;
  nutrients: string;
  fertilizer: string;
  irrigation: string;
  pests: string;
  harvest: string;
  reference: string;
  sourceNote?: string;
}

const generalReference = "https://www.fao.org/land-water/databases-and-software/crop-information/en/";
const soilTestGuidance = "N, P and K fertilizer rates are soil-test-, variety- and region-specific. Use a current soil laboratory report and the local state agricultural university package of practices; a universal rate would be misleading.";

const establishedCropGuides: CropGuide[] = [
  {
    name: "Rice",
    image: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Clay loam to clay with good water-holding capacity; level fields help water management.",
    ph: [5.5, 7],
    temperature: [22, 32],
    humidity: "Warm, humid conditions are generally favorable; cultivar and growth stage matter.",
    rainfall: "High water demand; rainfall needs depend on season, soil and irrigation access.",
    seasons: "Kharif (monsoon); irrigated summer/rabi crops are region-specific.",
    water: "High; maintain shallow water or moist soil as appropriate to the planting system.",
    duration: "About 100–150 days; variety dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Split nitrogen applications; phosphorus and potassium should follow soil-test and state recommendations.",
    irrigation: "Manage water depth and drainage; use alternate wetting and drying only where locally recommended.",
    pests: "Stem borers, planthoppers, blast and bacterial leaf blight; use integrated pest management.",
    harvest: "Harvest when most grains are mature and straw has turned yellow; dry grain promptly.",
    reference: generalReference,
  },
  {
    name: "Wheat",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Well-drained loam or clay loam.",
    ph: [6, 7.5],
    temperature: [12, 25],
    humidity: "Cool, relatively dry weather is preferred during grain filling and harvest.",
    rainfall: "Moderate moisture; irrigation may be important in dry rabi regions.",
    seasons: "Rabi / cool season in India.",
    water: "Moderate; critical irrigation stages include crown-root initiation and flowering.",
    duration: "About 110–150 days; variety and temperature dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Apply nutrients according to soil test; split nitrogen based on local recommendations.",
    irrigation: "Avoid waterlogging; schedule irrigation around crop stage and available water.",
    pests: "Rusts, aphids and termites; scout regularly and use locally approved IPM.",
    harvest: "Harvest when ears and straw are dry and grains are hard.",
    reference: generalReference,
  },
  {
    name: "Maize",
    image: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Fertile, well-drained loam to silt loam.",
    ph: [5.5, 7.5],
    temperature: [18, 30],
    humidity: "Warm growing conditions; excessive humidity can increase disease pressure.",
    rainfall: "Moderate and well-distributed moisture, especially around flowering and grain fill.",
    seasons: "Kharif, rabi or spring depending on region and water supply.",
    water: "Moderate to high; avoid moisture stress at tasseling and silking.",
    duration: "About 80–120 days for grain; hybrid dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Use soil-test-based basal nutrients and split nitrogen; avoid fertilizer contact with seed.",
    irrigation: "Provide timely irrigation at tasseling/silking and grain filling when rainfall is inadequate.",
    pests: "Fall armyworm, stem borers and turcicum leaf blight; follow local scouting and IPM advice.",
    harvest: "Harvest grain after physiological maturity and dry to safe storage moisture.",
    reference: generalReference,
  },
  {
    name: "Cotton",
    image: "https://images.unsplash.com/photo-1594858428277-2b9a9f2c46e8?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Deep, well-drained soils; medium and deep black soils are important in many Indian regions.",
    ph: [6, 8],
    temperature: [22, 35],
    humidity: "Warm, relatively dry weather is useful for boll opening and picking.",
    rainfall: "Moderate seasonal rainfall; prolonged rain and waterlogging are harmful.",
    seasons: "Primarily Kharif in India; regional planting calendars differ.",
    water: "Moderate to high; avoid waterlogging and moisture stress at flowering and boll development.",
    duration: "About 150–200 days; species and cultivar dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Base nutrient decisions on soil tests and state-specific cotton recommendations.",
    irrigation: "Use furrow/drip methods where suitable; avoid excessive late-season irrigation.",
    pests: "Bollworms, whiteflies and sucking pests; use resistance management and IPM.",
    harvest: "Pick fully opened, dry bolls in multiple rounds; keep seed cotton clean.",
    reference: generalReference,
  },
  {
    name: "Sugarcane",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Deep, fertile, well-drained loam to clay loam with good water-holding capacity.",
    ph: [6, 7.5],
    temperature: [24, 35],
    humidity: "Warm, humid growing conditions support active growth.",
    rainfall: "High seasonal water requirement; dependable irrigation may be necessary.",
    seasons: "Planting seasons vary by state (autumn, spring or adsali in some regions).",
    water: "High; schedule irrigation for local climate and soil, with drainage during heavy rain.",
    duration: "About 10–18 months depending on region and planting season.",
    nutrients: soilTestGuidance,
    fertilizer: "Use soil-test-based rates and split nitrogen and potassium per state crop package.",
    irrigation: "Frequent irrigation during dry periods; avoid prolonged standing water.",
    pests: "Early shoot borer, top borer, pyrilla and red rot; use clean seed cane and IPM.",
    harvest: "Harvest at maturity using local maturity indicators and mill/extension guidance.",
    reference: generalReference,
  },
  {
    name: "Tomato",
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Well-drained sandy loam to clay loam rich in organic matter.",
    ph: [6, 7],
    temperature: [18, 30],
    humidity: "Moderate humidity and good airflow help limit foliar disease.",
    rainfall: "Steady moisture is needed; heavy rain can damage fruit and increase disease.",
    seasons: "Season depends on region; grown in kharif, rabi and summer with suitable protection.",
    water: "Moderate to high; consistent moisture is important during flowering and fruit development.",
    duration: "About 60–100 days after transplanting to first harvest; variety dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Base a split nutrient program on soil testing and local horticulture guidance.",
    irrigation: "Use drip or careful furrow irrigation; avoid wetting foliage where possible.",
    pests: "Fruit borer, whitefly, early blight and bacterial wilt; use IPM and resistant varieties.",
    harvest: "Pick at the maturity stage suited to fresh market or processing and handle gently.",
    reference: generalReference,
  },
  {
    name: "Potato",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Loose, well-drained sandy loam to loam; avoid compacted or waterlogged soil.",
    ph: [5, 6.5],
    temperature: [15, 25],
    humidity: "Cool conditions are favorable; humid weather increases foliar disease risk.",
    rainfall: "Moderate moisture; excess rain and poor drainage can cause tuber rot.",
    seasons: "Mainly rabi in India; summer production is possible in cooler regions.",
    water: "Moderate; maintain even moisture during tuber initiation and bulking.",
    duration: "About 70–120 days; variety and intended use dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Use soil testing and local recommendations; avoid excess nitrogen late in the season.",
    irrigation: "Irrigate uniformly and stop at an appropriate pre-harvest interval for skin set.",
    pests: "Late blight, early blight, cutworms and aphids; monitor weather and scout fields.",
    harvest: "Harvest after haulms mature and skins set; cure and store in suitable conditions.",
    reference: generalReference,
  },
  {
    name: "Groundnut",
    image: "https://images.unsplash.com/photo-1567892737950-30c4db37cd89?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Loose, friable, well-drained sandy loam for peg penetration and pod lifting.",
    ph: [5.8, 7],
    temperature: [22, 30],
    humidity: "Warm conditions; persistent wetness near maturity can increase disease and harvest loss.",
    rainfall: "Moderate, well-distributed rainfall; drainage is important.",
    seasons: "Kharif, rabi or summer depending on region and irrigation.",
    water: "Moderate; avoid drought around flowering and pod development.",
    duration: "About 90–150 days; bunch/spreading type dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Use soil-test recommendations; calcium needs near pegging are region and soil dependent.",
    irrigation: "Keep soil moisture adequate at flowering and pod filling; avoid waterlogging.",
    pests: "Leaf miner, thrips, leaf spots and rust; use clean seed, rotation and IPM.",
    harvest: "Dig when pods are mature; dry plants and pods carefully to reduce aflatoxin risk.",
    reference: generalReference,
  },
  {
    name: "Soybean",
    image: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Well-drained loam to clay loam; avoid prolonged standing water.",
    ph: [6, 7.5],
    temperature: [20, 30],
    humidity: "Warm monsoon conditions suit many cultivars; excessive humidity can raise disease pressure.",
    rainfall: "Moderate, well-distributed seasonal rainfall.",
    seasons: "Kharif / monsoon in most Indian production areas.",
    water: "Moderate; moisture is particularly important during flowering, pod set and seed fill.",
    duration: "About 85–135 days; cultivar dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Use soil test and inoculate seed with compatible rhizobia where locally recommended.",
    irrigation: "Usually rain-fed in kharif; provide drainage and protect reproductive stages from drought.",
    pests: "Stem fly, girdle beetle, pod borers and yellow mosaic; scout and use IPM.",
    harvest: "Harvest when most pods are mature and leaves have fallen; avoid shattering losses.",
    reference: generalReference,
  },
  {
    name: "Onion",
    image: "https://images.unsplash.com/photo-1508747703725-719777637510?auto=format&fit=crop&w=900&q=80",
    soilTypes: "Friable, well-drained sandy loam to loam with good structure.",
    ph: [6, 7],
    temperature: [13, 24],
    humidity: "Moderate humidity and dry weather during bulb maturity and curing.",
    rainfall: "Moderate water supply during growth; dry conditions are preferred near harvest.",
    seasons: "Kharif, late kharif and rabi crops are grown in different Indian regions.",
    water: "Moderate; shallow roots require regular, light irrigation.",
    duration: "About 90–150 days; season and variety dependent.",
    nutrients: soilTestGuidance,
    fertilizer: "Use soil testing and local horticulture guidance; avoid excess nitrogen near maturity.",
    irrigation: "Use frequent light irrigation; stop before harvest as recommended for the region.",
    pests: "Thrips, purple blotch and downy mildew; scout and maintain field hygiene.",
    harvest: "Harvest after tops fall; cure bulbs thoroughly before storage.",
    reference: generalReference,
  },
];

export const cropGuidanceNotice =
  "These are broad planning ranges, not a local prescription. Variety, season and site can change requirements; consult the linked FAO crop information and your state agricultural extension guidance.";

type CropSeason = "kharif" | "rabi" | "summer" | "year-round";
type CropCategory = NonNullable<CropGuide["category"]>;
type WaterDemand = NonNullable<CropGuide["waterDemand"]>;

interface AdditionalCrop {
  name: string;
  scientificName: string;
  category: CropCategory;
  seasonCodes: CropSeason[];
  waterDemand: WaterDemand;
  soilClasses: string[];
}

const additionalCrops: AdditionalCrop[] = [
  { name: "Barley", scientificName: "Hordeum vulgare", category: "Cereal", seasonCodes: ["rabi"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Sorghum", scientificName: "Sorghum bicolor", category: "Cereal", seasonCodes: ["kharif", "rabi"], waterDemand: "low", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Pearl Millet", scientificName: "Cenchrus americanus", category: "Cereal", seasonCodes: ["kharif"], waterDemand: "low", soilClasses: ["sandy", "sandy loam", "well-drained"] },
  { name: "Finger Millet", scientificName: "Eleusine coracana", category: "Cereal", seasonCodes: ["kharif"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Oats", scientificName: "Avena sativa", category: "Cereal", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Pigeon Pea", scientificName: "Cajanus cajan", category: "Pulse", seasonCodes: ["kharif"], waterDemand: "low", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Chickpea", scientificName: "Cicer arietinum", category: "Pulse", seasonCodes: ["rabi"], waterDemand: "low", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Green Gram", scientificName: "Vigna radiata", category: "Pulse", seasonCodes: ["kharif", "summer"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Black Gram", scientificName: "Vigna mungo", category: "Pulse", seasonCodes: ["kharif", "rabi"], waterDemand: "low", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Lentil", scientificName: "Lens culinaris", category: "Pulse", seasonCodes: ["rabi"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Field Pea", scientificName: "Pisum sativum", category: "Pulse", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Cowpea", scientificName: "Vigna unguiculata", category: "Pulse", seasonCodes: ["kharif", "summer"], waterDemand: "low", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Sunflower", scientificName: "Helianthus annuus", category: "Oilseed", seasonCodes: ["kharif", "rabi", "summer"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Mustard", scientificName: "Brassica juncea", category: "Oilseed", seasonCodes: ["rabi"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Sesame", scientificName: "Sesamum indicum", category: "Oilseed", seasonCodes: ["kharif", "summer"], waterDemand: "low", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Castor", scientificName: "Ricinus communis", category: "Oilseed", seasonCodes: ["kharif"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Linseed", scientificName: "Linum usitatissimum", category: "Oilseed", seasonCodes: ["rabi"], waterDemand: "low", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Tobacco", scientificName: "Nicotiana tabacum", category: "Commercial", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Jute", scientificName: "Corchorus olitorius", category: "Commercial", seasonCodes: ["kharif"], waterDemand: "high", soilClasses: ["alluvial", "loam", "clay loam"] },
  { name: "Brinjal", scientificName: "Solanum melongena", category: "Vegetable", seasonCodes: ["kharif", "rabi", "summer"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Cabbage", scientificName: "Brassica oleracea var. capitata", category: "Vegetable", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Cauliflower", scientificName: "Brassica oleracea var. botrytis", category: "Vegetable", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Chilli", scientificName: "Capsicum annuum", category: "Vegetable", seasonCodes: ["kharif", "rabi"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Okra", scientificName: "Abelmoschus esculentus", category: "Vegetable", seasonCodes: ["kharif", "summer"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Carrot", scientificName: "Daucus carota subsp. sativus", category: "Vegetable", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Radish", scientificName: "Raphanus sativus", category: "Vegetable", seasonCodes: ["rabi", "summer"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Spinach", scientificName: "Spinacia oleracea", category: "Vegetable", seasonCodes: ["rabi", "summer"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Cucumber", scientificName: "Cucumis sativus", category: "Vegetable", seasonCodes: ["summer", "kharif"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Pumpkin", scientificName: "Cucurbita moschata", category: "Vegetable", seasonCodes: ["kharif", "summer"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Bottle Gourd", scientificName: "Lagenaria siceraria", category: "Vegetable", seasonCodes: ["kharif", "summer"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Banana", scientificName: "Musa spp.", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "high", soilClasses: ["loam", "clay loam", "well-drained"] },
  { name: "Mango", scientificName: "Mangifera indica", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "moderate", soilClasses: ["loam", "alluvial", "well-drained"] },
  { name: "Papaya", scientificName: "Carica papaya", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "high", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Guava", scientificName: "Psidium guajava", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "moderate", soilClasses: ["loam", "alluvial", "well-drained"] },
  { name: "Watermelon", scientificName: "Citrullus lanatus", category: "Fruit", seasonCodes: ["summer"], waterDemand: "moderate", soilClasses: ["sandy", "sandy loam", "well-drained"] },
  { name: "Muskmelon", scientificName: "Cucumis melo", category: "Fruit", seasonCodes: ["summer"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Pineapple", scientificName: "Ananas comosus", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  { name: "Pomegranate", scientificName: "Punica granatum", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "low", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Grapes", scientificName: "Vitis vinifera", category: "Fruit", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Orange", scientificName: "Citrus × sinensis", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Lemon", scientificName: "Citrus × limon", category: "Fruit", seasonCodes: ["year-round"], waterDemand: "moderate", soilClasses: ["loam", "sandy loam", "well-drained"] },
  { name: "Apple", scientificName: "Malus domestica", category: "Fruit", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "well-drained"] },
];

const establishedMetadata: Record<string, Omit<AdditionalCrop, "name">> = {
  Rice: { scientificName: "Oryza sativa", category: "Cereal", seasonCodes: ["kharif", "rabi", "summer"], waterDemand: "high", soilClasses: ["clay", "clay loam", "loam"] },
  Wheat: { scientificName: "Triticum aestivum", category: "Cereal", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  Maize: { scientificName: "Zea mays", category: "Cereal", seasonCodes: ["kharif", "rabi", "summer"], waterDemand: "moderate", soilClasses: ["loam", "silt loam", "well-drained"] },
  Cotton: { scientificName: "Gossypium spp.", category: "Commercial", seasonCodes: ["kharif"], waterDemand: "moderate", soilClasses: ["black", "deep", "well-drained"] },
  "Sugarcane": { scientificName: "Saccharum officinarum", category: "Commercial", seasonCodes: ["kharif", "rabi"], waterDemand: "high", soilClasses: ["loam", "clay loam", "deep"] },
  Groundnut: { scientificName: "Arachis hypogaea", category: "Oilseed", seasonCodes: ["kharif", "rabi", "summer"], waterDemand: "moderate", soilClasses: ["sandy loam", "loose", "well-drained"] },
  Soybean: { scientificName: "Glycine max", category: "Oilseed", seasonCodes: ["kharif"], waterDemand: "moderate", soilClasses: ["loam", "clay loam", "well-drained"] },
  Tomato: { scientificName: "Solanum lycopersicum", category: "Vegetable", seasonCodes: ["kharif", "rabi", "summer"], waterDemand: "moderate", soilClasses: ["sandy loam", "clay loam", "well-drained"] },
  Potato: { scientificName: "Solanum tuberosum", category: "Vegetable", seasonCodes: ["rabi"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
  Onion: { scientificName: "Allium cepa", category: "Vegetable", seasonCodes: ["kharif", "rabi"], waterDemand: "moderate", soilClasses: ["sandy loam", "loam", "well-drained"] },
};

const additionalCropGuide = (crop: AdditionalCrop): CropGuide => ({
  ...crop,
  image: "/placeholder.svg",
  ph: null,
  nitrogen: null,
  phosphorus: null,
  potassium: null,
  temperature: null,
  humidityRange: null,
  rainfallRange: null,
  soilTypes: `Broad soil classes sometimes associated with this crop: ${crop.soilClasses.join(", ")}. Confirm local variety and soil suitability before planting.`,
  humidity: "No general numeric range is stored; humidity response varies by variety, growth stage and region.",
  rainfall: "No general numeric range is stored; use local seasonal climate and irrigation guidance.",
  seasons: `Broad India season tags: ${crop.seasonCodes.join(", ")}. Actual sowing windows vary by state, district, cultivar and water supply.`,
  water: `General water-demand category: ${crop.waterDemand}. This is a planning category, not an irrigation schedule.`,
  duration: "A verified general duration is not stored; consult the selected variety and local package of practices.",
  nutrients: soilTestGuidance,
  fertilizer: "No fixed fertilizer dose is stored. Base nutrient decisions on a current soil test and the state agricultural university's crop-specific package of practices.",
  irrigation: "Schedule irrigation using crop stage, local weather, soil and available supply; follow state extension guidance.",
  pests: "Pest and disease pressure varies by region and season; consult local extension alerts and use integrated pest management.",
  harvest: "Harvest timing is cultivar- and market-specific; follow local maturity indicators and extension guidance.",
  reference: generalReference,
  sourceNote: "Only broad season, water-demand and soil-class tags are provided here. Numeric agronomic requirements are intentionally unavailable until verified against a crop-specific regional source.",
});

const completedExistingCropGuide = (crop: CropGuide): CropGuide => ({
  ...crop,
  ...establishedMetadata[crop.name],
  nitrogen: null,
  phosphorus: null,
  potassium: null,
  humidityRange: null,
  rainfallRange: null,
  sourceNote: "Broad planning ranges are not region-specific. NPK values are intentionally omitted; follow local soil-test-based recommendations.",
});

export const cropGuides: CropGuide[] = [
  ...establishedCropGuides.map(completedExistingCropGuide),
  ...additionalCrops.map(additionalCropGuide),
];

export interface CropScoringInput {
  season?: CropSeason | "";
  irrigation?: "unknown" | "rainfed" | "limited" | "reliable";
  soilType?: string;
  ph?: number;
  temperature?: number;
  rainfall?: number;
}

export interface RankedCrop {
  crop: CropGuide;
  score: number | null;
  evidenceCoverage: number;
  provisional: boolean;
  reasons: Array<{ key: string; values?: Record<string, string | number> }>;
}

const rangeScore = (value: number, range: [number, number], margin: number) => {
  if (value >= range[0] && value <= range[1]) return 100;
  const distance = value < range[0] ? range[0] - value : value - range[1];
  return Math.max(0, Math.round(100 * (1 - distance / margin)));
};

export function rankCatalogCrops(input: CropScoringInput): RankedCrop[] {
  const waterFactor = input.irrigation && input.irrigation !== "unknown"
    ? {
        weight: 1,
        score: (demand: WaterDemand | null | undefined) => {
          if (!demand) return null;
          if (input.irrigation === "reliable") return demand === "high" ? 100 : demand === "moderate" ? 90 : 75;
          if (input.irrigation === "limited") return demand === "low" ? 100 : demand === "moderate" ? 45 : 15;
          return demand === "low" ? 100 : demand === "moderate" ? 75 : 35;
        },
      }
    : null;
  const soilInput = input.soilType?.trim().toLowerCase() || "";

  const ranked = cropGuides.map((crop) => {
    const factors: Array<{ name: string; weight: number; score: number }> = [];
    const reasons: RankedCrop["reasons"] = [];
    if (input.season && crop.seasonCodes?.length) {
      const match = crop.seasonCodes.includes(input.season) || crop.seasonCodes.includes("year-round");
      factors.push({ name: "season", weight: 1, score: match ? 100 : 20 });
      if (match) reasons.push({ key: "landAnalysis.reasonSeason", values: { season: input.season } });
    }
    if (waterFactor) {
      const score = waterFactor.score(crop.waterDemand);
      if (score !== null) {
        factors.push({ name: "water", weight: 1, score });
        if (input.irrigation === "limited" && crop.waterDemand === "low") {
          reasons.push({ key: "landAnalysis.reasonLimitedWater" });
        } else if (input.irrigation === "reliable" && crop.waterDemand === "high") {
          reasons.push({ key: "landAnalysis.reasonReliableWater" });
        }
      }
    }
    if (soilInput && crop.soilClasses?.length) {
      const soilTags = crop.soilClasses.map((term) => term.toLowerCase());
      const matchingTags = soilTags.filter((term) => soilInput.includes(term) || term.includes(soilInput));
      const score = matchingTags.length > 0 ? 100 : 25;
      factors.push({ name: "soil", weight: 1, score });
      if (matchingTags.length > 0) reasons.push({ key: "landAnalysis.reasonSoilType" });
    }
    if (input.ph !== undefined && crop.ph) {
      const score = rangeScore(input.ph, crop.ph, 2);
      factors.push({ name: "pH", weight: 1.25, score });
      if (score >= 75) reasons.push({ key: "landAnalysis.reasonPh" });
    }
    if (input.temperature !== undefined && crop.temperature) {
      const score = rangeScore(input.temperature, crop.temperature, 12);
      factors.push({ name: "temperature", weight: 1, score });
      if (score >= 75) reasons.push({ key: "landAnalysis.reasonTemperature" });
    }
    if (input.rainfall !== undefined && crop.rainfallRange) {
      const score = rangeScore(input.rainfall, crop.rainfallRange, 100);
      factors.push({ name: "rainfall", weight: 1, score });
      if (score >= 75) reasons.push({ key: "landAnalysis.reasonRainfall" });
    }
    const coverage = factors.length / 6;
    const score = coverage >= 0.6
      ? Math.round(factors.reduce((sum, factor) => sum + factor.score * factor.weight, 0)
        / factors.reduce((sum, factor) => sum + factor.weight, 0))
      : null;
    return {
      crop,
      score,
      evidenceCoverage: Math.round(coverage * 100),
      provisional: coverage < 0.6,
      reasons,
    };
  });

  return ranked
    .sort((a, b) => {
      if (a.score === null && b.score !== null) return 1;
      if (a.score !== null && b.score === null) return -1;
      return (b.score ?? 0) - (a.score ?? 0) || a.crop.name.localeCompare(b.crop.name);
    })
    .slice(0, 5)
    .map((item) => ({
      ...item,
      reasons: item.reasons.length > 0
        ? item.reasons
        : [{ key: item.score === null
          ? "landAnalysis.reasonNeedInputs"
          : "landAnalysis.reasonNoStrongMatch" }],
    }));
}
