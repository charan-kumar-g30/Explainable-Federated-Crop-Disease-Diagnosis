export interface FarmerAdvisory {
  crop: string;
  cropEmoji: string;
  diseaseName: string;
  scientificName?: string;
  severity: "healthy" | "low" | "medium" | "high";
  severityLabel: string;
  simpleSummary: string;
  fieldSymptoms: string[];
  immediateSteps: string[];
  organicRemedy: string[];
  chemicalCure: string[];
  preventionAdvice: string[];
  wateringAdvice: string;
}

export const CROP_DISEASES_DB: Record<string, FarmerAdvisory> = {
  // Tomato
  Tomato_Early_blight: {
    crop: "Tomato",
    cropEmoji: "🍅",
    diseaseName: "Early Blight (Target Spot Fungus)",
    scientificName: "Alternaria solani",
    severity: "medium",
    severityLabel: "Moderate Risk — Treat in 2-3 Days",
    simpleSummary: "Fungal infection causing circular brown spots with yellow rings on older leaves. Spreads quickly during warm, humid or rainy weather.",
    fieldSymptoms: [
      "Dark brown circular spots with concentric rings (target pattern)",
      "Yellow halo surrounding the dead spots",
      "Older leaves at the bottom of the plant dry up and fall off first"
    ],
    immediateSteps: [
      "Prune and destroy infected bottom leaves immediately (burn or bury, do not compost)",
      "Disinfect pruning shears with spirit or soap water after cutting",
      "Avoid touching healthy plants after handling infected leaves"
    ],
    organicRemedy: [
      "Neem Oil spray: Mix 5ml pure neem oil + 2ml liquid soap in 1 liter warm water. Spray every 5 days.",
      "Baking soda solution: 1 tablespoon baking soda + 1 tsp vegetable oil in 4 liters water.",
      "Trichoderma viride bio-fungicide: 5g per liter water applied to soil and foliage."
    ],
    chemicalCure: [
      "Mancozeb 75% WP: Dissolve 2 to 2.5 grams per liter of water. Spray foliage evenly.",
      "Chlorothalonil 75% WP: 2 grams per liter water every 7 to 10 days.",
      "Copper Oxychloride (COC 50% WP): 3 grams per liter water for heavy infections."
    ],
    preventionAdvice: [
      "Keep 2 feet spacing between plants for good airflow so leaves dry fast",
      "Spread clean straw or plastic mulch around the plant base to stop soil splash",
      "Rotate with non-solanaceous crops (maize, beans, okra) for 2 seasons"
    ],
    wateringAdvice: "Water only at the root base early in the morning. NEVER sprinkle water on the foliage."
  },

  Tomato_Late_blight: {
    crop: "Tomato",
    cropEmoji: "🍅",
    diseaseName: "Late Blight (Leaf & Fruit Rot)",
    scientificName: "Phytophthora infestans",
    severity: "high",
    severityLabel: "High Danger — Urgent Spray Needed Today",
    simpleSummary: "Highly destructive water-mold disease that turns leaves, stems, and green fruits dark, soggy, and rotten within 48 hours in cool, damp weather.",
    fieldSymptoms: [
      "Large, irregular water-soaked pale green or dark brown patches on leaves",
      "White fuzzy mold underneath leaves during wet or misty mornings",
      "Brown firm rot spreading across green and ripe tomato fruits"
    ],
    immediateSteps: [
      "Act immediately! Cut down heavily rotted plants and seal in bags to protect the rest of your field",
      "Do not water the field until morning sun is up",
      "Alert neighboring farmers as spores travel fast on the wind"
    ],
    organicRemedy: [
      "Bordeaux Mixture (1%): Dissolve 100g Copper Sulphate + 100g Lime in 10 liters water.",
      "Garlic + Chili extract spray: Boil crushed garlic and green chili in water as a natural anti-fungal barrier."
    ],
    chemicalCure: [
      "Metalaxyl 8% + Mancozeb 64% WP (e.g. Ridomil Gold): 2.5g per liter water. Spray entire canopy.",
      "Dimethomorph 50% WP: 1g to 1.5g per liter water.",
      "Cymoxanil + Mancozeb: 2g per liter water as an emergency curative spray."
    ],
    preventionAdvice: [
      "Plant certified disease-resistant seeds",
      "Stake tomato vines upright to keep leaves completely off the damp soil",
      "Destroy potato volunteer plants nearby as they carry the same pathogen"
    ],
    wateringAdvice: "Switch to drip irrigation. Do not allow water to stand in furrows."
  },

  Tomato_healthy: {
    crop: "Tomato",
    cropEmoji: "🍅",
    diseaseName: "Healthy Tomato Leaf",
    severity: "healthy",
    severityLabel: "Clean & Healthy — No Disease Found",
    simpleSummary: "Your tomato plant shows strong green coloration, healthy leaf veins, and zero fungal or bacterial damage.",
    fieldSymptoms: [
      "Uniform vibrant green color across the leaf blade",
      "Intact leaf margins with no browning or water-soaked spots",
      "Clean leaf underside without mold, fuzz, or insect webs"
    ],
    immediateSteps: [
      "No chemical spray needed! Save your money and protect soil ecology",
      "Continue regular staking and weeding"
    ],
    organicRemedy: [
      "Preventive seaweed extract or cow urine spray (10:1 dilution) once every 14 days to boost plant immunity"
    ],
    chemicalCure: [
      "No chemical sprays required"
    ],
    preventionAdvice: [
      "Maintain regular watering schedule",
      "Inspect leaf undersides weekly for early aphid or whitefly presence"
    ],
    wateringAdvice: "Provide 1 to 1.5 inches of water per week at the plant base."
  },

  Tomato_Bacterial_spot: {
    crop: "Tomato",
    cropEmoji: "🍅",
    diseaseName: "Bacterial Spot",
    scientificName: "Xanthomonas campestris",
    severity: "high",
    severityLabel: "High Risk — Bacterial Infection",
    simpleSummary: "Bacterial attack causing small, dark, greasy spots that turn into scabby holes. Easily spread by raindrops and sprinkler watering.",
    fieldSymptoms: [
      "Tiny dark brown to black circular spots (1-3mm) with translucent edges",
      "Leaf tissue tears easily or falls out leaving 'shot-hole' appearance",
      "Rough raised scabs on green tomatoes"
    ],
    immediateSteps: [
      "Never work in the field when plants are wet — moisture spreads bacteria on clothes and tools",
      "Remove severely spotted branches with sanitized shears"
    ],
    organicRemedy: [
      "Pseudomonas fluorescens bio-agent: 5ml or 10g per liter water sprayed on leaves",
      "Copper hydroxide + plant-based bactericide spray"
    ],
    chemicalCure: [
      "Streptocycline (Streptomycin sulphate): 1g mixed with 20g Copper Oxychloride in 10 liters water",
      "Kasugamycin 3% SL: 2ml per liter water"
    ],
    preventionAdvice: [
      "Treat seeds with hot water (50°C for 25 mins) before nursery planting",
      "Apply copper sprays before rainy spells as a protective shield"
    ],
    wateringAdvice: "Drip irrigation only. Strict ban on overhead sprinklers."
  },

  Tomato_Septoria_leaf_spot: {
    crop: "Tomato",
    cropEmoji: "🍅",
    diseaseName: "Septoria Leaf Spot",
    scientificName: "Septoria lycopersici",
    severity: "medium",
    severityLabel: "Moderate Risk — Needs Prompt Spraying",
    simpleSummary: "Fungal disease creating dozens of tiny circular spots with grey centers and dark margins on lower foliage.",
    fieldSymptoms: [
      "Numerous small circular spots (2-4mm) with distinct ash-grey centers",
      "Tiny black specks (fruiting bodies) visible inside the grey center with a magnifying glass",
      "Leaves turn completely yellow and drop off rapidly from bottom up"
    ],
    immediateSteps: [
      "Strip off the lowest 12 inches of leaves from the soil level",
      "Apply thick organic straw mulch to stop spore splash from the soil"
    ],
    organicRemedy: [
      "Neem seed kernel extract (NSKE 5%): 50g per liter water",
      "Bordeaux mixture 1% spray"
    ],
    chemicalCure: [
      "Azoxystrobin 23% SC: 1ml per liter water",
      "Mancozeb 75% WP: 2.5g per liter water"
    ],
    preventionAdvice: [
      "Increase plant row spacing to 3 feet for maximum sun exposure",
      "Clean crop debris completely at harvest"
    ],
    wateringAdvice: "Morning drip irrigation. Keep the soil evenly damp, not waterlogged."
  },

  // Potato
  Potato___Early_blight: {
    crop: "Potato",
    cropEmoji: "🥔",
    diseaseName: "Potato Early Blight",
    scientificName: "Alternaria solani",
    severity: "medium",
    severityLabel: "Moderate Damage — Protect Tuber Yield",
    simpleSummary: "Fungal leaf spot disease that weakens the potato canopy and stunts tuber growth in warm, fluctuating dry and damp weather.",
    fieldSymptoms: [
      "Brown to black angular spots restricted by leaf veins",
      "Concentric rings inside larger spots giving a target appearance",
      "Leaves turn yellow and roll upward before drying into brown parchment"
    ],
    immediateSteps: [
      "Harvest promptly when tubers mature to prevent fungus entering storage tubers",
      "Remove dying foliage 10 days before digging up potatoes"
    ],
    organicRemedy: [
      "Cow urine + fermented curd spray: 1 liter in 10 liters water",
      "Trichoderma viride foliar spray: 5g/L"
    ],
    chemicalCure: [
      "Mancozeb 75% WP: 2.5g per liter water every 10 days",
      "Propineb 70% WP: 2g per liter water"
    ],
    preventionAdvice: [
      "Plant certified disease-free seed tubers",
      "Ensure balanced soil potassium and nitrogen; avoid nitrogen stress"
    ],
    wateringAdvice: "Irrigate in morning hours. Ensure good field drainage."
  },

  Potato___Late_blight: {
    crop: "Potato",
    cropEmoji: "🥔",
    diseaseName: "Potato Late Blight (Tuber Blight)",
    scientificName: "Phytophthora infestans",
    severity: "high",
    severityLabel: "Emergency — Rapid Field Destruction Risk",
    simpleSummary: "The most dangerous potato disease. Causes sudden black water-soaked rotting of leaves and stems. Can wipe out entire potato fields in 5-7 days.",
    fieldSymptoms: [
      "Water-soaked dark lesions that look like scalded leaves",
      "White cottony growth on the underside of leaves during damp foggy mornings",
      "Rot spreads into potato tubers turning them brown, corky, and smelly"
    ],
    immediateSteps: [
      "Spray immediately across the entire potato field upon first symptom detection",
      "Hill up soil around potato stems to create a 4-inch soil blanket protecting tubers below from spore wash"
    ],
    organicRemedy: [
      "Copper hydroxide spray: 2g per liter water as an early preventative shield"
    ],
    chemicalCure: [
      "Cymoxanil 8% + Mancozeb 64% WP: 2.5g to 3g per liter water",
      "Fenamidone 10% + Mancozeb 50% WG: 2.5g per liter water",
      "Mandipropamid 23.4% SC: 1ml per liter water"
    ],
    preventionAdvice: [
      "Avoid planting during peak fog/mist seasons if resistant varieties are unavailable",
      "Do not leave culled rotten potatoes near the field border"
    ],
    wateringAdvice: "Stop furrow irrigation during humid overcast weeks."
  },

  Potato___healthy: {
    crop: "Potato",
    cropEmoji: "🥔",
    diseaseName: "Healthy Potato Foliage",
    severity: "healthy",
    severityLabel: "Vigorous & Clean — Optimum Growth",
    simpleSummary: "Lush green potato leaves with zero blight lesions. Tubers are forming actively beneath.",
    fieldSymptoms: [
      "Deep green, broad, undamaged potato leaflets",
      "Strong erect stems with healthy flowering or stolon formation"
    ],
    immediateSteps: [
      "Keep hilling soil around stems to prevent tubers from turning green in the sun",
      "Inspect fields twice weekly during cloudy or misty weather"
    ],
    organicRemedy: [
      "Foliar spray of Panchagavya (3%) or Seaweed extract once a month"
    ],
    chemicalCure: [
      "No chemical sprays needed"
    ],
    preventionAdvice: [
      "Apply protective copper or Mancozeb spray only if persistent rainy cold weather is forecast"
    ],
    wateringAdvice: "Keep soil moisture consistent. Stop watering 10 days before final harvest."
  },

  // Bell Pepper
  Pepper__bell___Bacterial_spot: {
    crop: "Bell Pepper / Capsicum",
    cropEmoji: "🫑",
    diseaseName: "Bacterial Leaf Spot",
    scientificName: "Xanthomonas euvesicatoria",
    severity: "high",
    severityLabel: "High Danger — Premature Defoliation",
    simpleSummary: "Bacterial disease causing pepper leaves to develop small dark pimples, turn yellow, and drop off, exposing peppers to sunscald.",
    fieldSymptoms: [
      "Small water-soaked green blisters turning into dark brown circular spots",
      "Leaves turn bright yellow around spots and drop to the ground rapidly",
      "Cracked raised brown blisters on pepper fruits"
    ],
    immediateSteps: [
      "Collect and burn all fallen leaves under the pepper bushes",
      "Disinfect hands and staking poles with bleaching powder or soap water"
    ],
    organicRemedy: [
      "Copper soap spray: 3ml per liter water",
      "Bacillus subtilis biological spray (2g/L)"
    ],
    chemicalCure: [
      "Copper Hydroxide 53.8% DF: 2g per liter + Streptocycline 1g in 15L water",
      "Copper Oxychloride: 2.5g per liter water"
    ],
    preventionAdvice: [
      "Soak seeds in 10% trisodium phosphate or hot water before sowing",
      "Use shade netting during heavy monsoon downpours"
    ],
    wateringAdvice: "Direct water strictly to furrow beds or drip pipes. Avoid water splashes."
  },

  Pepper__bell___healthy: {
    crop: "Bell Pepper / Capsicum",
    cropEmoji: "🫑",
    diseaseName: "Healthy Bell Pepper Leaf",
    severity: "healthy",
    severityLabel: "Healthy & Green — Ready to Flower",
    simpleSummary: "Clean, glossy pepper foliage without bacterial spots, insect curl, or fungal mildew.",
    fieldSymptoms: [
      "Glossy green leaves with smooth edges",
      "Firm stems and vigorous branch nodes"
    ],
    immediateSteps: [
      "Maintain balanced feeding with compost and micronutrients (Zinc & Boron for flower setting)"
    ],
    organicRemedy: [
      "Neem oil preventive spray (2ml/L) once in 15 days against whitefly and thrips"
    ],
    chemicalCure: [
      "None required"
    ],
    preventionAdvice: [
      "Install yellow sticky traps (10 per acre) to monitor for sucking pests"
    ],
    wateringAdvice: "Water when the top 1 inch of soil feels dry. Peppers hate waterlogging."
  },

  // Guava (farmer search support!)
  Guava_Anthracnose_or_Spot: {
    crop: "Guava",
    cropEmoji: "🍈",
    diseaseName: "Guava Anthracnose & Leaf Spot",
    scientificName: "Colletotrichum gloeosporioides",
    severity: "medium",
    severityLabel: "Moderate Risk — Common in Orchard Trees",
    simpleSummary: "Fungal disease causing brown dead patches on guava leaf tips and small sunken brown circular spots on developing guava fruit.",
    fieldSymptoms: [
      "Dark brown circular or irregular dead areas on leaf tips and margins",
      "Young shoots turn black from the tip downwards (dieback)",
      "Sunken round spots on green or ripening guava fruits with pinkish spores"
    ],
    immediateSteps: [
      "Prune dead and blackened twigs 2 inches below the infected mark and paint cut ends with copper paste",
      "Collect fallen guava leaves and fruits from under the tree canopy"
    ],
    organicRemedy: [
      "Bordeaux Mixture 1% spray onto tree canopy before and after monsoon",
      "Neem seed oil spray (5ml/L) + Trichoderma viride ground spray"
    ],
    chemicalCure: [
      "Copper Oxychloride 50% WP: 3g per liter of water. Spray thoroughly over branches and leaves.",
      "Carbendazim 50% WP: 1g per liter water during flowering stage.",
      "Difenoconazole 25% EC: 0.5ml per liter water."
    ],
    preventionAdvice: [
      "Prune the tree canopy center annually to let sunlight reach interior branches",
      "Avoid planting guava in poorly drained or waterlogged soils",
      "Apply lime and well-rotted farmyard manure around the root drip line"
    ],
    wateringAdvice: "Basin irrigation around tree drip zone; avoid wetting the tree trunk or canopy."
  },

  // Apple
  Apple___Apple_scab: {
    crop: "Apple",
    cropEmoji: "🍎",
    diseaseName: "Apple Scab Fungus",
    scientificName: "Venturia inaequalis",
    severity: "high",
    severityLabel: "High Threat — Ruins Fruit Quality",
    simpleSummary: "Velvety olive-brown fungal spots on leaves and fruit. Leaves turn yellow and drop; fruits become deformed, cracked, and unsellable.",
    fieldSymptoms: [
      "Velvety olive-green spots with blurred margins on upper leaf surfaces",
      "Spots darken to dull brown or black and become thickened/puckered",
      "Dark scabby rough patches on apple skin causing the fruit to crack"
    ],
    immediateSteps: [
      "Rake and shred fallen apple leaves in the orchard to eliminate overwintering spores",
      "Prune dense apple branches to maximize air movement through the tree"
    ],
    organicRemedy: [
      "Sulfur spray: 3g wettable sulfur per liter water (do not apply in hot weather >30°C)",
      "Liquid Copper soap fungicide"
    ],
    chemicalCure: [
      "Difenoconazole 25% EC: 0.5ml per liter water",
      "Mancozeb 75% WP: 2.5g per liter water as protective cover spray",
      "Captan 50% WP: 2.5g per liter water"
    ],
    preventionAdvice: [
      "Spray urea (5%) onto fallen orchard leaves in autumn to speed up decomposition",
      "Plant scab-resistant apple rootstocks and varieties"
    ],
    wateringAdvice: "Use under-tree drip or micro-sprinklers; avoid wetting tree leaves."
  },

  Apple___Black_rot: {
    crop: "Apple",
    cropEmoji: "🍎",
    diseaseName: "Apple Black Rot (Frogeye Leaf Spot)",
    scientificName: "Botryosphaeria obtusa",
    severity: "high",
    severityLabel: "High Threat — Bark & Fruit Infection",
    simpleSummary: "Fungal disease causing purple-rimmed 'frogeye' spots on leaves, sunken cankers on tree branches, and black mummified rotting apples.",
    fieldSymptoms: [
      "Small purple specks expanding into circular spots with light tan centers ('frog-eye' look)",
      "Sunken dark cankers on branches and tree bark",
      "Rotting fruit with dark brown concentric rings, eventually drying into black shriveled 'mummies'"
    ],
    immediateSteps: [
      "Prune cankered wood and branches during dry weather, cutting 6 inches into healthy wood",
      "Remove all dried mummified apples hanging on the tree or lying on the ground"
    ],
    organicRemedy: [
      "Copper-based spray before bud break in early spring"
    ],
    chemicalCure: [
      "Captan 50% WP: 2.5g per liter water",
      "Thiophanate-Methyl 70% WP: 1g per liter water"
    ],
    preventionAdvice: [
      "Protect trees from winter frost injury, insect borers, and mechanical weed whacker damage",
      "Burn all pruned wood immediately"
    ],
    wateringAdvice: "Deep, infrequent watering during dry summer periods."
  },

  Apple___healthy: {
    crop: "Apple",
    cropEmoji: "🍎",
    diseaseName: "Healthy Apple Leaf",
    severity: "healthy",
    severityLabel: "Clean & Vigorous",
    simpleSummary: "Crisp green apple leaves with clean serrated margins and no fungal lesions.",
    fieldSymptoms: [
      "Dark green, firm, clean apple leaves",
      "Healthy fruit clusters without skin blemishes"
    ],
    immediateSteps: [
      "Maintain regular tree nutrition and thinning of excess fruit clusters"
    ],
    organicRemedy: [
      "Foliar spray with compost tea or kelp meal extract once a month"
    ],
    chemicalCure: [
      "No chemical sprays needed"
    ],
    preventionAdvice: [
      "Monitor orchard weekly for codling moth and spider mites"
    ],
    wateringAdvice: "Maintain even moisture in the top 18 inches of orchard soil."
  },

  // Corn / Maize
  Corn___Common_rust: {
    crop: "Corn / Maize",
    cropEmoji: "🌽",
    diseaseName: "Corn Common Rust",
    scientificName: "Puccinia sorghi",
    severity: "medium",
    severityLabel: "Moderate Risk — Rust Spores Present",
    simpleSummary: "Airborne fungus causing reddish-orange powdery blisters on both sides of corn leaves that rub off on fingers like rust dust.",
    fieldSymptoms: [
      "Golden-brown to cinnamon-red raised pustules scattered across both upper and lower leaf surfaces",
      "Pustules rupture powdery spores that smear onto your fingers",
      "Severely rusted leaves turn yellow, scorch, and die early"
    ],
    immediateSteps: [
      "Check if rust appears before tasseling (silking stage) — early onset requires immediate treatment",
      "Avoid applying high nitrogen fertilizers which encourage lush, vulnerable growth"
    ],
    organicRemedy: [
      "Sulfur dusting: 25 kg/hectare during early morning dew",
      "Neem seed oil spray (4ml/L)"
    ],
    chemicalCure: [
      "Azoxystrobin + Difenoconazole: 1ml per liter water",
      "Propiconazole 25% EC: 1ml per liter water",
      "Mancozeb 75% WP: 2.5g per liter water"
    ],
    preventionAdvice: [
      "Plant rust-resistant hybrid corn varieties",
      "Plant early in the season to mature before rust spores arrive on seasonal winds"
    ],
    wateringAdvice: "Do not use overhead sprinkler guns during rust outbreaks."
  },

  // Grape
  Grape___Black_rot: {
    crop: "Grape",
    cropEmoji: "🍇",
    diseaseName: "Grape Black Rot",
    scientificName: "Guignardia bidwellii",
    severity: "high",
    severityLabel: "Severe — Destroys Grape Bunches",
    simpleSummary: "Fungal disease that causes reddish-brown circular spots on grape leaves and turns plump grapes into hard, black, wrinkled raisins.",
    fieldSymptoms: [
      "Small circular reddish-brown leaf spots with dark margins and tiny black specks inside",
      "Young green grapes turn brown, then shrivel into hard, black, wrinkled mummies within a few days",
      "Black lesions on young vine canes"
    ],
    immediateSteps: [
      "Prune out all dried mummified grape clusters from the trellis wires",
      "Keep grape clusters open to sunlight by thinning excess leaves around the fruit zone"
    ],
    organicRemedy: [
      "Copper hydroxide spray: 2g per liter water before flowering",
      "Sulfur dusting"
    ],
    chemicalCure: [
      "Myclobutanil 10% WP: 1g per liter water",
      "Mancozeb 75% WP: 2.5g per liter water (apply up to 66 days before harvest)",
      "Kresoxim-methyl 44.3% SC: 0.6ml per liter water"
    ],
    preventionAdvice: [
      "Train grapevines on high trellises for good wind movement and sun drying",
      "Destroy wild grapevines within 500 meters of the vineyard"
    ],
    wateringAdvice: "Drip irrigation along vine lines. Keep canopy dry."
  },

  Grape___healthy: {
    crop: "Grape",
    cropEmoji: "🍇",
    diseaseName: "Healthy Grape Vine Leaf",
    severity: "healthy",
    severityLabel: "Flourishing & Disease-Free",
    simpleSummary: "Vibrant, broad green grape leaves with clean veins and strong cluster development.",
    fieldSymptoms: [
      "Broad, healthy green leaves without fungal spots, downy mildew, or scorch",
      "Clean berry clusters forming smoothly"
    ],
    immediateSteps: [
      "Continue regular canopy management, shoot positioning, and leaf tucking"
    ],
    organicRemedy: [
      "Preventive sulfur dusting (2-3g/L) to prevent powdery mildew"
    ],
    chemicalCure: [
      "None needed"
    ],
    preventionAdvice: [
      "Ensure proper vineyard drainage and trellis air circulation"
    ],
    wateringAdvice: "Drip irrigate at regular intervals, tapering off slightly near berry ripening for better sugar content."
  }
};

/**
 * Helper to match any label (even raw or unrecognized) to a comprehensive farmer advisory.
 */
export function getFarmerAdvisory(rawLabel: string): FarmerAdvisory {
  // Direct match
  if (CROP_DISEASES_DB[rawLabel]) {
    return CROP_DISEASES_DB[rawLabel];
  }

  // Fuzzy match
  const clean = rawLabel.toLowerCase();

  // Guava match
  if (clean.includes("guava")) {
    return CROP_DISEASES_DB.Guava_Anthracnose_or_Spot;
  }

  // Tomato matches
  if (clean.includes("tomato") && clean.includes("early")) {
    return CROP_DISEASES_DB.Tomato_Early_blight;
  }
  if (clean.includes("tomato") && clean.includes("late")) {
    return CROP_DISEASES_DB.Tomato_Late_blight;
  }
  if (clean.includes("tomato") && clean.includes("bacterial")) {
    return CROP_DISEASES_DB.Tomato_Bacterial_spot;
  }
  if (clean.includes("tomato") && clean.includes("septoria")) {
    return CROP_DISEASES_DB.Tomato_Septoria_leaf_spot;
  }
  if (clean.includes("tomato") && clean.includes("healthy")) {
    return CROP_DISEASES_DB.Tomato_healthy;
  }

  // Potato matches
  if (clean.includes("potato") && clean.includes("early")) {
    return CROP_DISEASES_DB.Potato___Early_blight;
  }
  if (clean.includes("potato") && clean.includes("late")) {
    return CROP_DISEASES_DB.Potato___Late_blight;
  }
  if (clean.includes("potato") && clean.includes("healthy")) {
    return CROP_DISEASES_DB.Potato___healthy;
  }

  // Pepper matches
  if (clean.includes("pepper") && (clean.includes("spot") || clean.includes("bacterial"))) {
    return CROP_DISEASES_DB.Pepper__bell___Bacterial_spot;
  }
  if (clean.includes("pepper") && clean.includes("healthy")) {
    return CROP_DISEASES_DB.Pepper__bell___healthy;
  }

  // Apple matches
  if (clean.includes("apple") && clean.includes("scab")) {
    return CROP_DISEASES_DB.Apple___Apple_scab;
  }
  if (clean.includes("apple") && clean.includes("rot")) {
    return CROP_DISEASES_DB.Apple___Black_rot;
  }
  if (clean.includes("apple") && clean.includes("healthy")) {
    return CROP_DISEASES_DB.Apple___healthy;
  }

  // Grape matches
  if (clean.includes("grape") && clean.includes("rot")) {
    return CROP_DISEASES_DB.Grape___Black_rot;
  }
  if (clean.includes("grape") && clean.includes("healthy")) {
    return CROP_DISEASES_DB.Grape___healthy;
  }

  // Generic fallback if user uploads any leaf
  const isHealthy = clean.includes("healthy");
  const formattedTitle = rawLabel.replace(/___/g, " — ").replace(/__/g, " ").replace(/_/g, " ");

  return {
    crop: "Crop Leaf",
    cropEmoji: "🌿",
    diseaseName: formattedTitle,
    severity: isHealthy ? "healthy" : "medium",
    severityLabel: isHealthy ? "Clean & Healthy" : "Leaf Infection Detected",
    simpleSummary: isHealthy
      ? "This leaf sample displays healthy green tissue with no signs of severe fungal or bacterial lesions."
      : `Disease symptoms matching ${formattedTitle} were detected on this leaf sample. Follow recommended farmer steps below to protect your crop.`,
    fieldSymptoms: [
      "Abnormal discoloration, dark spotting, or yellowing on leaf blade",
      "Weakening of leaf tissue or wilting of leaf margins"
    ],
    immediateSteps: [
      "Prune heavily spotted or dried leaves to prevent spread to neighboring plants",
      "Keep hands and farm equipment clean when moving between rows"
    ],
    organicRemedy: [
      "Spray 5ml Neem oil + 2ml liquid soap in 1 liter warm water every 5-7 days",
      "Bio-fungicide spray: Trichoderma viride (5g/L) on soil and foliage"
    ],
    chemicalCure: [
      "Broad-spectrum protective fungicide: Mancozeb 75% WP (2.5g per liter water)",
      "Or Copper Oxychloride 50% WP (3g per liter water)"
    ],
    preventionAdvice: [
      "Maintain adequate plant spacing for fast morning leaf drying",
      "Avoid excess nitrogen fertilizer which softens leaf tissue"
    ],
    wateringAdvice: "Water roots directly. Keep water off the leaves."
  };
}
