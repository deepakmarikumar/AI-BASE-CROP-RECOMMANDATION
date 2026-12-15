/* ===================================================
   Smart AgriAI - Core Application Logic
   AI Crop Recommendation + Smart Water System
   =================================================== */

'use strict';

// ===== STATE =====
const state = {
  soilData: null,
  recommendations: [],
  waterLogs: JSON.parse(localStorage.getItem('agri_water_logs') || '[]'),
  currentCrop: '',
};

// ===== CROP DATABASE — 55+ Indian Seeds & Crops =====
const CROPS = [
  // ── CEREALS ──
  { name: 'Rice', emoji: '🌾', category: 'Cereal', N: [80, 200], P: [40, 90], K: [40, 100], pH: [5.5, 7.0], temp: [22, 35], humidity: [70, 100], soils: ['clay', 'loamy', 'alluvial', 'silty'], water: 10000, desc: 'Thrives in waterlogged conditions; ideal for flood-prone areas.' },
  { name: 'Wheat', emoji: '🌾', category: 'Cereal', N: [60, 150], P: [30, 80], K: [50, 120], pH: [6.0, 7.5], temp: [10, 25], humidity: [40, 70], soils: ['loamy', 'clay', 'alluvial', 'black'], water: 4500, desc: 'Best grown in cool, dry climate; well-drained loamy soils.' },
  { name: 'Maize (Corn)', emoji: '🌽', category: 'Cereal', N: [80, 180], P: [40, 90], K: [60, 130], pH: [5.8, 7.5], temp: [18, 35], humidity: [50, 80], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 5500, desc: 'Versatile crop for warm climates; needs well-drained fertile soil.' },
  { name: 'Barley', emoji: '🌾', category: 'Cereal', N: [40, 100], P: [20, 60], K: [40, 90], pH: [6.0, 8.0], temp: [8, 22], humidity: [30, 60], soils: ['loamy', 'sandy', 'chalky', 'alluvial'], water: 3000, desc: 'Hardy cereal; tolerates alkaline soils and moderate drought.' },
  { name: 'Sorghum (Jowar)', emoji: '🌾', category: 'Millet', N: [50, 120], P: [25, 60], K: [40, 90], pH: [6.0, 7.5], temp: [25, 38], humidity: [30, 70], soils: ['black', 'loamy', 'sandy', 'red'], water: 3500, desc: 'Drought-tolerant cereal; staple in dryland farming across Deccan.' },
  { name: 'Pearl Millet (Bajra)', emoji: '🌾', category: 'Millet', N: [40, 100], P: [20, 50], K: [30, 80], pH: [6.0, 8.0], temp: [25, 40], humidity: [25, 65], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 2800, desc: 'Extremely heat and drought tolerant; ideal for arid Rajasthan & Gujarat.' },
  { name: 'Finger Millet (Ragi)', emoji: '🌾', category: 'Millet', N: [40, 90], P: [20, 50], K: [40, 80], pH: [5.5, 7.5], temp: [18, 30], humidity: [40, 75], soils: ['red', 'loamy', 'sandy', 'alluvial'], water: 3000, desc: 'Nutritious millet; grows well in hilly and red-soil regions.' },
  { name: 'Foxtail Millet (Kangni)', emoji: '🌾', category: 'Millet', N: [30, 80], P: [15, 45], K: [30, 70], pH: [6.0, 7.5], temp: [22, 33], humidity: [35, 70], soils: ['sandy', 'loamy', 'red'], water: 2500, desc: 'Short-duration millet; highly adaptable to dry conditions.' },
  { name: 'Little Millet (Kutki)', emoji: '🌾', category: 'Millet', N: [25, 70], P: [15, 40], K: [25, 65], pH: [5.5, 7.0], temp: [20, 32], humidity: [40, 75], soils: ['red', 'sandy', 'loamy'], water: 2200, desc: 'Hardy tribal crop; works in poor soils of central and eastern India.' },
  { name: 'Oats', emoji: '🌾', category: 'Cereal', N: [40, 90], P: [20, 55], K: [40, 90], pH: [5.5, 7.0], temp: [8, 20], humidity: [40, 70], soils: ['loamy', 'clay', 'alluvial'], water: 3500, desc: 'Cool-season cereal; increasingly popular as fodder and health food.' },

  // ── PULSES ──
  { name: 'Chickpea (Chana)', emoji: '🫘', category: 'Pulse', N: [20, 60], P: [30, 80], K: [40, 100], pH: [6.0, 8.0], temp: [10, 25], humidity: [30, 65], soils: ['loamy', 'clay', 'black', 'sandy'], water: 2500, desc: 'Drought-tolerant legume for cool, dry conditions.' },
  { name: 'Pigeon Pea (Arhar/Tur)', emoji: '🫘', category: 'Pulse', N: [20, 50], P: [30, 70], K: [40, 90], pH: [6.0, 7.5], temp: [25, 35], humidity: [50, 80], soils: ['alluvial', 'loamy', 'black', 'red'], water: 3500, desc: 'Long-duration pulse; very drought-tolerant once established.' },
  { name: 'Green Gram (Moong)', emoji: '🫛', category: 'Pulse', N: [20, 60], P: [30, 70], K: [30, 80], pH: [6.0, 7.5], temp: [25, 38], humidity: [50, 80], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 3000, desc: 'Short-duration legume; excellent in mixed cropping systems.' },
  { name: 'Black Gram (Urad)', emoji: '🫘', category: 'Pulse', N: [20, 50], P: [25, 65], K: [30, 80], pH: [6.0, 7.5], temp: [25, 35], humidity: [60, 85], soils: ['loamy', 'clay', 'alluvial', 'black'], water: 3200, desc: 'High-protein pulse; suited to heavier soils with moderate moisture.' },
  { name: 'Lentil (Masoor)', emoji: '🫘', category: 'Pulse', N: [20, 55], P: [30, 70], K: [30, 75], pH: [6.0, 8.0], temp: [10, 25], humidity: [35, 65], soils: ['loamy', 'sandy', 'clay', 'alluvial'], water: 2800, desc: 'Cool-season pulse; widely grown in Indo-Gangetic plains.' },
  { name: 'Field Pea (Matar)', emoji: '🫛', category: 'Pulse', N: [20, 50], P: [30, 70], K: [40, 90], pH: [6.0, 7.5], temp: [8, 22], humidity: [50, 75], soils: ['loamy', 'sandy', 'alluvial', 'clay'], water: 3000, desc: 'Cool-season legume; nitrogen-fixing and good soil improver.' },
  { name: 'Cowpea (Lobia)', emoji: '🫘', category: 'Pulse', N: [20, 55], P: [25, 65], K: [30, 80], pH: [5.5, 7.5], temp: [25, 38], humidity: [50, 85], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 3200, desc: 'Drought-tolerant warm-season pulse; multipurpose crop.' },
  { name: 'Horse Gram (Kulthi)', emoji: '🫘', category: 'Pulse', N: [15, 45], P: [20, 55], K: [25, 65], pH: [6.0, 7.5], temp: [22, 35], humidity: [40, 75], soils: ['red', 'sandy', 'loamy'], water: 2000, desc: 'Extremely drought-hardy pulse for hilly and dryland areas.' },
  { name: 'Moth Bean (Matki)', emoji: '🫘', category: 'Pulse', N: [15, 45], P: [20, 50], K: [25, 60], pH: [7.0, 8.5], temp: [28, 40], humidity: [20, 55], soils: ['sandy', 'loamy', 'alluvial'], water: 1800, desc: 'Extremely heat and drought tolerant; ideal for arid Rajasthan.' },

  // ── OILSEEDS ──
  { name: 'Groundnut (Peanut)', emoji: '🥜', category: 'Oilseed', N: [20, 60], P: [40, 80], K: [50, 100], pH: [6.0, 7.0], temp: [25, 35], humidity: [50, 75], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 4000, desc: 'Nitrogen-fixing oilseed; suited to light sandy-loam soils.' },
  { name: 'Mustard (Sarson)', emoji: '🌼', category: 'Oilseed', N: [60, 120], P: [30, 70], K: [40, 100], pH: [6.0, 7.5], temp: [10, 25], humidity: [40, 70], soils: ['loamy', 'sandy', 'alluvial', 'clay'], water: 3000, desc: 'Cool-season oilseed; leading rabi oilseed crop of India.' },
  { name: 'Sunflower', emoji: '🌻', category: 'Oilseed', N: [60, 130], P: [40, 80], K: [60, 120], pH: [6.0, 7.5], temp: [20, 35], humidity: [40, 70], soils: ['loamy', 'sandy', 'red', 'alluvial'], water: 4500, desc: 'Drought-tolerant oilseed; grows in a wide range of soils.' },
  { name: 'Sesame (Til)', emoji: '🌱', category: 'Oilseed', N: [30, 80], P: [20, 55], K: [30, 70], pH: [5.5, 7.5], temp: [25, 38], humidity: [40, 75], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 2500, desc: 'Drought-tolerant oilseed; shortest duration crop, 80–90 days.' },
  { name: 'Castor Bean (Arandi)', emoji: '🌿', category: 'Oilseed', N: [50, 110], P: [30, 70], K: [50, 110], pH: [6.0, 7.5], temp: [25, 38], humidity: [40, 75], soils: ['loamy', 'sandy', 'red', 'alluvial'], water: 3500, desc: 'Industrial oilseed; deep root system, highly drought-tolerant.' },
  { name: 'Linseed (Alsi)', emoji: '🌼', category: 'Oilseed', N: [40, 90], P: [20, 55], K: [30, 70], pH: [6.0, 7.5], temp: [8, 25], humidity: [35, 65], soils: ['loamy', 'clay', 'alluvial'], water: 2700, desc: 'Cool-season oilseed; also used for fibre; tolerates waterlogging.' },
  { name: 'Safflower (Kardai)', emoji: '🌸', category: 'Oilseed', N: [40, 100], P: [30, 70], K: [40, 90], pH: [6.0, 8.0], temp: [20, 35], humidity: [25, 60], soils: ['black', 'loamy', 'clay', 'red'], water: 3000, desc: 'Drought and cold tolerant; ideal for Deccan and central India.' },
  { name: 'Soybean', emoji: '🌱', category: 'Oilseed', N: [20, 70], P: [40, 90], K: [60, 120], pH: [6.0, 7.0], temp: [20, 32], humidity: [60, 85], soils: ['loamy', 'clay', 'alluvial', 'black'], water: 4500, desc: 'High-protein oilseed; fixes nitrogen and improves soil health.' },

  // ── CASH CROPS ──
  { name: 'Sugarcane', emoji: '🎋', category: 'Cash Crop', N: [100, 250], P: [50, 100], K: [80, 150], pH: [6.0, 7.5], temp: [25, 38], humidity: [75, 95], soils: ['loamy', 'alluvial', 'black', 'red'], water: 15000, desc: 'High water-demanding tropical crop; needs rich, well-irrigated soil.' },
  { name: 'Cotton (Kapas)', emoji: '🌿', category: 'Cash Crop', N: [60, 140], P: [30, 70], K: [60, 120], pH: [6.0, 8.0], temp: [25, 40], humidity: [50, 80], soils: ['black', 'alluvial', 'loamy', 'red'], water: 6000, desc: 'Drought-tolerant fibre crop; thrives in black cotton soil.' },
  { name: 'Jute', emoji: '🌿', category: 'Fibre', N: [50, 120], P: [30, 70], K: [40, 90], pH: [6.0, 7.5], temp: [25, 38], humidity: [75, 95], soils: ['alluvial', 'loamy', 'clay'], water: 8000, desc: 'Warm and humid climate fibre crop; needs fertile alluvial soils.' },
  { name: 'Tobacco', emoji: '🌿', category: 'Cash Crop', N: [60, 130], P: [30, 70], K: [100, 180], pH: [5.5, 7.5], temp: [20, 35], humidity: [50, 80], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 4500, desc: 'High K-demand commercial crop; grown in Andhra Pradesh and Karnataka.' },

  // ── VEGETABLES ──
  { name: 'Tomato', emoji: '🍅', category: 'Vegetable', N: [80, 160], P: [50, 100], K: [100, 200], pH: [6.0, 7.0], temp: [18, 30], humidity: [60, 80], soils: ['loamy', 'sandy', 'red', 'alluvial'], water: 4000, desc: 'High-value vegetable; high potassium demand for fruit set.' },
  { name: 'Potato', emoji: '🥔', category: 'Vegetable', N: [80, 160], P: [60, 120], K: [120, 250], pH: [5.5, 6.5], temp: [15, 25], humidity: [60, 85], soils: ['loamy', 'sandy', 'silty', 'alluvial'], water: 5000, desc: 'Cool-season tuber; high K demand and sensitive to waterlogging.' },
  { name: 'Onion', emoji: '🧅', category: 'Vegetable', N: [50, 120], P: [30, 80], K: [80, 150], pH: [6.0, 7.0], temp: [13, 28], humidity: [50, 75], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 3500, desc: 'Moderate water needs; prefers loose, well-drained soils.' },
  { name: 'Garlic (Lahsun)', emoji: '🧄', category: 'Vegetable', N: [50, 110], P: [30, 70], K: [80, 140], pH: [6.0, 7.5], temp: [12, 25], humidity: [50, 70], soils: ['loamy', 'sandy', 'alluvial'], water: 3200, desc: 'Cool-season bulb crop; prefers light, friable soils for bulb expansion.' },
  { name: 'Cauliflower', emoji: '🥦', category: 'Vegetable', N: [80, 160], P: [50, 100], K: [80, 150], pH: [6.0, 7.0], temp: [12, 25], humidity: [60, 80], soils: ['loamy', 'alluvial', 'clay'], water: 4500, desc: 'Cool-season brassica; high moisture and fertility demand.' },
  { name: 'Cabbage', emoji: '🥬', category: 'Vegetable', N: [70, 150], P: [40, 90], K: [80, 160], pH: [6.0, 7.0], temp: [13, 25], humidity: [60, 80], soils: ['loamy', 'clay', 'alluvial'], water: 4000, desc: 'Heavy feeder; prefers cool, moist climate and fertile soils.' },
  { name: 'Brinjal (Eggplant)', emoji: '🍆', category: 'Vegetable', N: [80, 160], P: [40, 90], K: [80, 160], pH: [5.5, 7.0], temp: [22, 35], humidity: [60, 80], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 4000, desc: 'Warm-season vegetable; grows well in deep, well-drained soil.' },
  { name: 'Okra (Bhindi)', emoji: '🌿', category: 'Vegetable', N: [60, 130], P: [30, 70], K: [60, 120], pH: [6.0, 7.0], temp: [25, 38], humidity: [55, 85], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 3500, desc: 'Warm-season vegetable; heat-tolerant and relatively drought-resistant.' },
  { name: 'Bitter Gourd (Karela)', emoji: '🥒', category: 'Vegetable', N: [60, 130], P: [30, 70], K: [60, 120], pH: [6.0, 7.0], temp: [24, 35], humidity: [60, 85], soils: ['loamy', 'sandy', 'alluvial'], water: 4000, desc: 'Tropical vine; prefers warm humid conditions.' },
  { name: 'Pumpkin', emoji: '🎃', category: 'Vegetable', N: [60, 130], P: [40, 80], K: [70, 130], pH: [6.0, 7.5], temp: [22, 35], humidity: [60, 85], soils: ['loamy', 'sandy', 'alluvial'], water: 4500, desc: 'Fast-growing cucurbit; broad tolerance of soil types.' },
  { name: 'Chilli (Mirchi)', emoji: '🌶️', category: 'Vegetable', N: [60, 140], P: [40, 80], K: [80, 150], pH: [6.0, 7.5], temp: [20, 35], humidity: [60, 80], soils: ['loamy', 'sandy', 'red', 'alluvial'], water: 4000, desc: 'Major spice-vegetable; grown widely in Andhra, Rajasthan, and MP.' },
  { name: 'Spinach (Palak)', emoji: '🥬', category: 'Vegetable', N: [60, 130], P: [30, 70], K: [60, 120], pH: [6.0, 7.5], temp: [10, 25], humidity: [55, 80], soils: ['loamy', 'alluvial', 'clay'], water: 3000, desc: 'Cool-season leafy green; heavy nitrogen consumer.' },

  // ── FRUITS ──
  { name: 'Mango (Aam)', emoji: '🥭', category: 'Fruit', N: [50, 120], P: [30, 70], K: [60, 150], pH: [5.5, 7.5], temp: [24, 38], humidity: [60, 90], soils: ['alluvial', 'loamy', 'red', 'sandy'], water: 6000, desc: 'King of fruits; drought-tolerant once established.' },
  { name: 'Banana (Kela)', emoji: '🍌', category: 'Fruit', N: [100, 200], P: [50, 100], K: [150, 300], pH: [5.5, 7.0], temp: [25, 38], humidity: [75, 100], soils: ['alluvial', 'loamy', 'clay', 'silty'], water: 12000, desc: 'High-yield tropical fruit; very high K and water demand.' },
  { name: 'Papaya (Papita)', emoji: '🍈', category: 'Fruit', N: [50, 120], P: [30, 70], K: [80, 150], pH: [6.0, 7.5], temp: [22, 35], humidity: [60, 85], soils: ['alluvial', 'loamy', 'sandy', 'red'], water: 5000, desc: 'Fast-growing tropical fruit; sensitive to waterlogging.' },
  { name: 'Guava (Amrood)', emoji: '🍐', category: 'Fruit', N: [40, 100], P: [25, 65], K: [60, 130], pH: [5.0, 7.5], temp: [20, 35], humidity: [50, 85], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 4000, desc: 'Hardy tropical fruit; tolerates wide range of soils and conditions.' },
  { name: 'Pomegranate (Anar)', emoji: '🍎', category: 'Fruit', N: [40, 100], P: [25, 60], K: [60, 130], pH: [6.0, 8.0], temp: [25, 38], humidity: [25, 65], soils: ['sandy', 'loamy', 'alluvial', 'red'], water: 3500, desc: 'Drought-tolerant subtropical fruit; ideal for semi-arid regions.' },
  { name: 'Grapes (Angoor)', emoji: '🍇', category: 'Fruit', N: [50, 120], P: [30, 70], K: [80, 160], pH: [6.5, 8.0], temp: [25, 38], humidity: [40, 75], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 5000, desc: 'Commercial fruit; grown extensively in Maharashtra and Karnataka.' },
  { name: 'Coconut (Nariyal)', emoji: '🥥', category: 'Fruit', N: [50, 120], P: [30, 70], K: [100, 200], pH: [5.5, 7.5], temp: [25, 38], humidity: [80, 100], soils: ['sandy', 'loamy', 'alluvial', 'clay'], water: 8000, desc: 'Coastal tropical palm; very high K demand, loves humidity.' },
  { name: 'Watermelon (Tarbooz)', emoji: '🍉', category: 'Fruit', N: [50, 110], P: [30, 70], K: [70, 140], pH: [6.0, 7.5], temp: [25, 38], humidity: [50, 80], soils: ['sandy', 'loamy', 'alluvial'], water: 5500, desc: 'Warm-season cucurbit; thrives in sandy loam with good drainage.' },

  // ── SPICES & CONDIMENTS ──
  { name: 'Turmeric (Haldi)', emoji: '🟡', category: 'Spice', N: [60, 150], P: [40, 80], K: [80, 180], pH: [5.5, 7.0], temp: [20, 35], humidity: [70, 100], soils: ['loamy', 'clay', 'alluvial', 'red'], water: 7000, desc: 'High-value rhizome spice; prefers shade and high humidity.' },
  { name: 'Ginger (Adrak)', emoji: '🫚', category: 'Spice', N: [60, 130], P: [40, 80], K: [80, 160], pH: [5.5, 6.5], temp: [20, 30], humidity: [70, 100], soils: ['loamy', 'clay', 'red', 'alluvial'], water: 6000, desc: 'Shade-loving rhizome spice; very sensitive to waterlogging.' },
  { name: 'Cardamom (Elaichi)', emoji: '🫙', category: 'Spice', N: [50, 110], P: [30, 70], K: [70, 150], pH: [5.5, 6.5], temp: [15, 28], humidity: [80, 100], soils: ['loamy', 'clay', 'red'], water: 8000, desc: 'Queen of spices; grown in Kerala and Karnataka hill forests.' },
  { name: 'Black Pepper (Kali Mirch)', emoji: '🌿', category: 'Spice', N: [60, 120], P: [30, 70], K: [80, 160], pH: [5.5, 7.0], temp: [22, 35], humidity: [80, 100], soils: ['loamy', 'clay', 'red', 'alluvial'], water: 7500, desc: 'King of spices; climbing vine requiring humid tropical climate.' },
  { name: 'Coriander (Dhaniya)', emoji: '🌿', category: 'Spice', N: [40, 90], P: [25, 60], K: [40, 90], pH: [6.0, 7.5], temp: [15, 28], humidity: [40, 70], soils: ['loamy', 'sandy', 'alluvial', 'red'], water: 2500, desc: 'Short-duration spice; dual-use crop for leaves and seeds.' },
  { name: 'Cumin (Jeera)', emoji: '🌿', category: 'Spice', N: [30, 70], P: [20, 50], K: [30, 70], pH: [7.0, 8.5], temp: [15, 28], humidity: [25, 55], soils: ['sandy', 'loamy', 'alluvial'], water: 2000, desc: 'Arid-zone spice; major crop of Rajasthan and Gujarat.' },
  { name: 'Fenugreek (Methi)', emoji: '🌿', category: 'Spice', N: [20, 60], P: [20, 55], K: [30, 70], pH: [6.0, 7.5], temp: [10, 28], humidity: [40, 70], soils: ['loamy', 'sandy', 'clay', 'alluvial'], water: 2500, desc: 'Cool-season spice/green; nitrogen-fixing dual-purpose crop.' },

  // ── MEDICINAL & OTHERS ──
  { name: 'Aloe Vera', emoji: '🌵', category: 'Medicinal', N: [10, 40], P: [10, 30], K: [20, 60], pH: [7.0, 8.5], temp: [22, 38], humidity: [20, 55], soils: ['sandy', 'chalky', 'saline', 'red'], water: 800, desc: 'Drought-tolerant medicinal plant; thrives in arid zones.' },
  { name: 'Ashwagandha', emoji: '🌿', category: 'Medicinal', N: [20, 60], P: [15, 45], K: [25, 70], pH: [7.5, 8.5], temp: [25, 38], humidity: [25, 60], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 1500, desc: 'Adaptogenic medicinal herb; prefers warm, dry climate.' },
  { name: 'Stevia', emoji: '🌱', category: 'Medicinal', N: [40, 100], P: [25, 65], K: [50, 110], pH: [6.0, 7.2], temp: [15, 30], humidity: [60, 85], soils: ['loamy', 'sandy', 'red', 'alluvial'], water: 3000, desc: 'Natural sweetener plant; high-value and water-efficient.' },
  { name: 'Jatropha', emoji: '🌿', category: 'Bioenergy', N: [30, 80], P: [20, 55], K: [30, 80], pH: [6.0, 8.0], temp: [25, 38], humidity: [25, 70], soils: ['sandy', 'loamy', 'red', 'alluvial'], water: 2500, desc: 'Biofuel crop; extremely drought-tolerant, grows in marginal soils.' },
];

// Assign seedRate, pricePerKg (₹) and yieldPerHa (kg/ha) by category
CROPS.forEach(c => {
  if (!c.seedRate) {
    if (c.category === 'Cereal') c.seedRate = 100;
    else if (c.category === 'Millet') c.seedRate = 12;
    else if (c.category === 'Pulse') c.seedRate = 25;
    else if (c.category === 'Oilseed') c.seedRate = 5;
    else if (c.category === 'Cash Crop') c.seedRate = 50;
    else if (c.category === 'Vegetable') c.seedRate = 5;
    else if (c.category === 'Spice') c.seedRate = 10;
    else c.seedRate = 15;
  }
  // Market price ₹/kg and expected yield kg/ha (avg Indian figures)
  if (!c.pricePerKg) {
    if (c.category === 'Cereal') { c.pricePerKg = 22; c.yieldPerHa = 3500; }
    else if (c.category === 'Millet') { c.pricePerKg = 25; c.yieldPerHa = 2000; }
    else if (c.category === 'Pulse') { c.pricePerKg = 80; c.yieldPerHa = 1200; }
    else if (c.category === 'Oilseed') { c.pricePerKg = 55; c.yieldPerHa = 1500; }
    else if (c.category === 'Cash Crop') { c.pricePerKg = 35; c.yieldPerHa = 60000; }
    else if (c.category === 'Fibre') { c.pricePerKg = 45; c.yieldPerHa = 2500; }
    else if (c.category === 'Vegetable') { c.pricePerKg = 30; c.yieldPerHa = 20000; }
    else if (c.category === 'Fruit') { c.pricePerKg = 40; c.yieldPerHa = 15000; }
    else if (c.category === 'Spice') { c.pricePerKg = 150; c.yieldPerHa = 1800; }
    else if (c.category === 'Medicinal') { c.pricePerKg = 200; c.yieldPerHa = 1200; }
    else if (c.category === 'Bioenergy') { c.pricePerKg = 18; c.yieldPerHa = 2000; }
    else { c.pricePerKg = 30; c.yieldPerHa = 2000; }
  }
});

// ===== WATER NEEDS BY CROP STAGE ===== 
const STAGE_MULTIPLIERS = {
  germination: 0.4,
  seedling: 0.6,
  vegetative: 1.0,
  flowering: 1.3,
  fruiting: 1.2,
  maturation: 0.7,
};

// ===== UTILITY FUNCTIONS =====
function clamp(v, min, max) { return Math.min(Math.max(v, min), max); }

function scoreInRange(val, min, max) {
  if (val >= min && val <= max) return 100;
  const center = (min + max) / 2;
  const range = (max - min) / 2;
  const dist = Math.abs(val - clamp(val, min, max));
  const penalty = (dist / (range + 1)) * 100;
  return Math.max(0, 100 - penalty * 2);
}

function showLoading(text = 'AI is analyzing your soil…') {
  document.getElementById('loaderText').textContent = text;
  document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
  document.getElementById('loadingOverlay').classList.remove('active');
}

function formatNumber(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return Math.round(n).toLocaleString();
}

function today() {
  return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ===== NAV TABS =====
function initTabs() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      const targetTab = btn.dataset.tab;
      document.getElementById('tab-' + targetTab).classList.add('active');

      // Turn off camera if we navigate away from the doctor tab
      if (targetTab !== 'doctor' && typeof stopCamera === 'function') {
        stopCamera();
      }
    });
  });
}

// ===== RANGE SLIDERS =====
function initSliders() {
  const sliders = [
    { id: 'ph', display: 'phDisplay', suffix: '', decimals: 1 },
    { id: 'temperature', display: 'tempDisplay', suffix: '°C', decimals: 0 },
    { id: 'humidity', display: 'humidityDisplay', suffix: '%', decimals: 0 },
  ];

  sliders.forEach(({ id, display, suffix, decimals }) => {
    const el = document.getElementById(id);
    const disp = document.getElementById(display);
    const update = () => {
      disp.textContent = parseFloat(el.value).toFixed(decimals) + suffix;
      // Update gradient
      const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
      el.style.setProperty('--slider-fill', `${pct}%`);
    };
    el.addEventListener('input', update);
    update();
  });
}

// ===== AI CROP RECOMMENDATION ENGINE =====
// Maps user-facing category values to internal CROPS categories
const CATEGORY_MAP = {
  fruit: ['Fruit'],
  vegetable: ['Vegetable'],
  grain: ['Cereal', 'Millet'],
  multigrain: ['Cereal', 'Millet', 'Pulse', 'Oilseed'],
  medicinal: ['Medicinal', 'Spice'],
};

function recommendCrops(data) {
  // Filter by selected crop category if provided
  const allowedCategories = data.cropCategory ? CATEGORY_MAP[data.cropCategory] : null;
  const pool = allowedCategories
    ? CROPS.filter(c => allowedCategories.includes(c.category))
    : CROPS;

  let results = pool.map(crop => {
    let score = 0;
    let maxScore = 0;

    // Nitrogen (weight: 20)
    score += scoreInRange(data.nitrogen, crop.N[0], crop.N[1]) * 0.20;
    maxScore += 100 * 0.20;

    // Phosphorus (weight: 15)
    score += scoreInRange(data.phosphorus, crop.P[0], crop.P[1]) * 0.15;
    maxScore += 100 * 0.15;

    // Potassium (weight: 15)
    score += scoreInRange(data.potassium, crop.K[0], crop.K[1]) * 0.15;
    maxScore += 100 * 0.15;

    // pH (weight: 20)
    score += scoreInRange(data.ph, crop.pH[0], crop.pH[1]) * 0.20;
    maxScore += 100 * 0.20;

    // Temperature (weight: 15)
    score += scoreInRange(data.temperature, crop.temp[0], crop.temp[1]) * 0.15;
    maxScore += 100 * 0.15;

    // Humidity (weight: 10)
    score += scoreInRange(data.humidity, crop.humidity[0], crop.humidity[1]) * 0.10;
    maxScore += 100 * 0.10;

    // Soil type bonus (weight: 5)
    if (crop.soils.includes(data.soilType)) {
      score += 5;
    }
    maxScore += 5;

    const percentage = Math.round((score / maxScore) * 100);
    return { ...crop, matchScore: percentage };
  });

  results.sort((a, b) => b.matchScore - a.matchScore);

  let finalResults = [];
  if (data.preferredCrop) {
    const prefIdx = results.findIndex(c => c.name === data.preferredCrop);
    if (prefIdx !== -1) {
      const pref = { ...results[prefIdx], isPreferred: true };
      finalResults.push(pref);
      results.splice(prefIdx, 1);
    }
  }

  finalResults = finalResults.concat(results.filter(c => c.matchScore > 20));
  return finalResults.slice(0, 6);
}

function getSoilHealthScore(data) {
  // Score based on: pH (ideal 6.0-7.5), NPK balance, humidity
  const phScore = scoreInRange(data.ph, 6.0, 7.5);
  const nScore = scoreInRange(data.nitrogen, 60, 180);
  const pScore = scoreInRange(data.phosphorus, 30, 80);
  const kScore = scoreInRange(data.potassium, 50, 130);
  return Math.round((phScore * 0.3 + nScore * 0.25 + pScore * 0.2 + kScore * 0.25));
}

function getFertilizerAdvice(data) {
  const tips = [];
  if (data.nitrogen < 60) tips.push('⚠️ Low Nitrogen: Apply urea or ammonium sulfate (80–100 kg/ha)');
  else if (data.nitrogen > 200) tips.push('⬆️ High Nitrogen: Reduce N fertilizer; risk of excessive vegetative growth');

  if (data.phosphorus < 30) tips.push('⚠️ Low Phosphorus: Apply SSP or DAP (60–80 kg/ha)');
  else if (data.phosphorus > 100) tips.push('⬆️ High Phosphorus: Skip phosphatic fertilizers this season');

  if (data.potassium < 50) tips.push('⚠️ Low Potassium: Apply MOP (muriate of potash) at 50–80 kg/ha');

  if (data.ph < 5.5) tips.push('🔴 Very Acidic: Apply agricultural lime (2–3 t/ha) to raise pH');
  else if (data.ph < 6.0) tips.push('🟡 Slightly Acidic: Apply dolomitic lime (1–1.5 t/ha)');
  else if (data.ph > 8.0) tips.push('🔴 Very Alkaline: Apply gypsum or sulfur to lower pH');
  else if (data.ph > 7.5) tips.push('🟡 Slightly Alkaline: Organic matter incorporation recommended');

  if (tips.length === 0) tips.push('✅ Nutrient levels are within healthy ranges. Maintain organic matter input.');
  return tips;
}

function getWaterHint(data, topCrop) {
  if (!topCrop) return [];
  const daily = topCrop.water;
  return [
    `💧 ${topCrop.name} needs approx. <strong>${formatNumber(daily)} L/ha/day</strong>`,
    data.humidity > 80
      ? '☔ High humidity detected — reduce irrigation frequency to prevent fungal disease'
      : data.humidity < 40
        ? '🌵 Low humidity — consider mulching to reduce soil moisture evaporation'
        : '✅ Humidity levels are suitable for normal irrigation schedule',
  ];
}

// ===== RENDER RESULTS =====
function renderRecommendations(data, crops) {
  document.getElementById('resultPlaceholder').style.display = 'none';
  document.getElementById('resultContent').style.display = 'block';

  // Soil summary
  const soilNames = {
    clay: 'Clay', sandy: 'Sandy', loamy: 'Loamy', silty: 'Silty',
    peaty: 'Peaty', chalky: 'Chalky', saline: 'Saline', alluvial: 'Alluvial',
    black: 'Black (Regur)', red: 'Red & Laterite',
  };
  const cropCategoryLabels = {
    fruit: '🍎 Fruit', vegetable: '🥦 Vegetable', grain: '🌾 Grain',
    multigrain: '🌿 Multigrain', medicinal: '🌱 Medicinal',
  };
  document.getElementById('soilSummary').innerHTML = `
    <div class="summary-item"><span class="summary-lbl">Location</span><span class="summary-val">${data.location}</span></div>
    <div class="summary-item"><span class="summary-lbl">Soil Type</span><span class="summary-val">${soilNames[data.soilType] || data.soilType}</span></div>
    <div class="summary-item"><span class="summary-lbl">Grow Type</span><span class="summary-val">${cropCategoryLabels[data.cropCategory] || '—'}</span></div>
    <div class="summary-item"><span class="summary-lbl">pH Level</span><span class="summary-val">${data.ph.toFixed(1)}</span></div>
    <div class="summary-item"><span class="summary-lbl">N / P / K</span><span class="summary-val">${data.nitrogen} / ${data.phosphorus} / ${data.potassium}</span></div>
    <div class="summary-item"><span class="summary-lbl">Temperature</span><span class="summary-val">${data.temperature}°C</span></div>
    <div class="summary-item"><span class="summary-lbl">Humidity</span><span class="summary-val">${data.humidity}%</span></div>
    <div class="summary-item"><span class="summary-lbl">Land Area</span><span class="summary-val">${data.landArea} ha</span></div>
  `;

  // Crops grid
  const grid = document.getElementById('cropsGrid');
  grid.innerHTML = crops.map((c, i) => {
    const totalSeed = (c.seedRate * data.landArea).toFixed(1);
    const totalYield = Math.round(c.yieldPerHa * data.landArea);
    const grossRevenue = Math.round(totalYield * c.pricePerKg);
    const seedCostEst = Math.round(totalSeed * c.pricePerKg * 0.6); // seed ≈ 60% of market price
    const profit = grossRevenue - seedCostEst;
    const profitColor = profit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
    const prefBadge = c.isPreferred
      ? `<span style="background:var(--accent-lime);color:#000;padding:2px 6px;border-radius:10px;font-size:0.7rem;margin-left:8px;font-weight:700">TARGET CROP</span>`
      : '';
    return `
    <div class="crop-card ${i === 0 || c.isPreferred ? 'best' : ''}" onclick="selectCropFromAI(${i})">
      <div class="crop-name"><span>${c.emoji}</span><span>${c.name} ${prefBadge}</span><span style="margin-left:auto;font-size:0.78rem;color:var(--text-muted)">${c.category}</span></div>
      <div class="crop-score-bar">
        <div class="crop-score-fill" style="width:0%" data-target="${c.matchScore}%"></div>
      </div>
      <div class="crop-detail">${c.matchScore}% match • ${formatNumber(c.water)} L/ha/day</div>
      <div class="crop-seed-req" style="font-size:0.8rem;font-weight:600;color:var(--accent-lime);margin-top:0.4rem;">
        🌱 Seed: ${totalSeed} kg &nbsp;•&nbsp; ₹${c.pricePerKg}/kg market price
      </div>

      <!-- Future Price Estimate -->
      <div style="margin-top:0.6rem;padding:0.6rem 0.75rem;background:rgba(34,197,94,0.06);border:1px solid rgba(34,197,94,0.15);border-radius:8px;font-size:0.78rem;">
        <div style="font-weight:700;color:var(--accent-teal);margin-bottom:0.35rem;">📈 Future Price Estimate (${data.landArea} ha)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.25rem 0.75rem;color:var(--text-secondary);">
          <span>Expected Yield</span>  <span style="font-weight:600;color:var(--text-primary);">${formatNumber(totalYield)} kg</span>
          <span>Market Price</span>    <span style="font-weight:600;color:var(--text-primary);">₹${c.pricePerKg}/kg</span>
          <span>Gross Revenue</span>   <span style="font-weight:600;color:var(--accent-lime);">₹${formatNumber(grossRevenue)}</span>
          <span>Est. Seed Cost</span>  <span style="font-weight:600;color:var(--accent-amber);">₹${formatNumber(seedCostEst)}</span>
          <span style="border-top:1px solid rgba(255,255,255,0.08);padding-top:0.25rem;">Est. Profit</span>
          <span style="font-weight:700;color:${profitColor};border-top:1px solid rgba(255,255,255,0.08);padding-top:0.25rem;">${profit >= 0 ? '+' : ''}₹${formatNumber(profit)}</span>
        </div>
      </div>

      <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.4rem">${c.desc}</div>
    </div>
  `}).join('');

  // Animate score bars
  setTimeout(() => {
    document.querySelectorAll('.crop-score-fill').forEach(el => {
      el.style.width = el.dataset.target;
    });
  }, 100);

  // Fertilizer
  const fertTips = getFertilizerAdvice(data);
  document.getElementById('fertilizerBox').innerHTML = `
    <h4>🧪 Fertilizer Recommendations</h4>
    <ul style="padding-left:1.2rem;color:var(--text-secondary);font-size:0.83rem;display:flex;flex-direction:column;gap:0.4rem">${fertTips.map(t => `<li>${t}</li>`).join('')}</ul>
  `;

  // Water hint
  const waterTips = getWaterHint(data, crops[0]);
  document.getElementById('waterHintBox').innerHTML = `
    <h4>💧 Water Requirements</h4>
    <ul style="padding-left:1.2rem;color:var(--text-secondary);font-size:0.83rem;display:flex;flex-direction:column;gap:0.4rem">${waterTips.map(t => `<li>${t}</li>`).join('')}</ul>
  `;

  // Update dashboard quick stats
  document.getElementById('qs-crop').textContent = crops[0] ? `${crops[0].emoji} ${crops[0].name}` : '—';
  document.getElementById('qs-ph').textContent = data.ph.toFixed(1);
  document.getElementById('qs-temp').textContent = `${data.temperature}°C`;

  // Update NPK chart
  renderNPKChart(data.nitrogen, data.phosphorus, data.potassium);

  // Update health score
  const score = getSoilHealthScore(data);
  renderHealthGauge(score, data);

  // Alerts
  renderAlerts(data, crops);

  // ── Fruit Seed Picker ──
  const picker = document.getElementById('fruitSeedPicker');
  const seedGrid = document.getElementById('fruitSeedGrid');
  const confirmBanner = document.getElementById('fruitSeedConfirm');
  if (data.cropCategory === 'fruit' && crops.length > 0) {
    picker.style.display = 'block';
    confirmBanner.style.display = 'none';
    seedGrid.innerHTML = crops.map((c, i) => `
      <div class="fruit-seed-card ${i === 0 ? 'top-pick' : ''}" id="fscard-${i}"
           onclick="selectFruitSeed('${c.name}', '${c.emoji}', ${i})">
        <div class="fsc-emoji">${c.emoji}</div>
        <div class="fsc-name">${c.name}</div>
        <div class="fsc-match">${c.matchScore}% match</div>
        ${i === 0 ? '<div class="fsc-badge">🏆 Top Pick</div>' : ''}
        <button class="fsc-select-btn">Select Seed</button>
      </div>
    `).join('');
    // Wire Go to Registry button
    document.getElementById('fruitGoToRegistryBtn').onclick = () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      document.getElementById('nav-trees').classList.add('active');
      document.getElementById('tab-trees').classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  } else {
    picker.style.display = 'none';
  }

  // Show growth chart for the top recommended crop
  if (crops.length > 0) {
    setTimeout(() => renderGrowthChart(crops[0]), 200);
  }
}

// ── Crop Selection Handler ──
function selectCropFromAI(idx) {
  if (!state.recommendations || state.recommendations.length <= idx) return;
  
  // Highlight selected card
  document.querySelectorAll('#cropsGrid .crop-card').forEach((el, i) => {
    el.classList.toggle('best', i === idx);
  });
  
  const selectedCrop = state.recommendations[idx];
  state.currentCrop = selectedCrop.name;
  
  // Update water form crop name
  const wCrop = document.getElementById('w-crop');
  if (wCrop) wCrop.value = selectedCrop.name;
  
  // Update dashboard quick stats
  const qsCrop = document.getElementById('qs-crop');
  if (qsCrop) qsCrop.textContent = `${selectedCrop.emoji} ${selectedCrop.name}`;
  
  // Re-render growth chart
  renderGrowthChart(selectedCrop);
}

// ── Fruit Seed Selection handler ──
function selectFruitSeed(name, emoji, idx) {
  // Highlight selected card, deselect others
  document.querySelectorAll('.fruit-seed-card').forEach((el, i) => {
    el.classList.toggle('selected', i === idx);
  });
  // Show confirmation
  const confirm = document.getElementById('fruitSeedConfirm');
  document.getElementById('fruitConfirmIcon').textContent = emoji;
  document.getElementById('fruitConfirmName').textContent = `${emoji}  ${name} selected as your fruit tree seed!`;
  confirm.style.display = 'flex';
  confirm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // Pre-fill Fruit Tree Registry form
  const speciesSelect = document.getElementById('treeSpecies');
  if (speciesSelect) {
    for (const opt of speciesSelect.options) {
      if (opt.value.toLowerCase().startsWith(name.split(' ')[0].toLowerCase())) {
        speciesSelect.value = opt.value;
        break;
      }
    }
  }
  // Pre-fill planting date to today
  const plantedDate = document.getElementById('treePlantedDate');
  if (plantedDate && !plantedDate.value) {
    const t = new Date();
    plantedDate.value = t.toISOString().split('T')[0];
  }
}

function renderNPKChart(n, p, k) {
  const max = Math.max(n, p, k, 100);
  const h = (val) => Math.round((val / max) * 140);
  document.getElementById('npkChart').innerHTML = `
    <div class="npk-bar-wrap">
      <div class="npk-bar bar-N" style="height:${h(n)}px" data-val="N: ${n} mg/kg"></div>
      <div class="npk-bar-lbl" style="color:var(--accent-green)">N</div>
      <div style="font-size:0.7rem;color:var(--text-muted)">${n}</div>
    </div>
    <div class="npk-bar-wrap">
      <div class="npk-bar bar-P" style="height:${h(p)}px" data-val="P: ${p} mg/kg"></div>
      <div class="npk-bar-lbl" style="color:var(--accent-amber)">P</div>
      <div style="font-size:0.7rem;color:var(--text-muted)">${p}</div>
    </div>
    <div class="npk-bar-wrap">
      <div class="npk-bar bar-K" style="height:${h(k)}px" data-val="K: ${k} mg/kg"></div>
      <div class="npk-bar-lbl" style="color:var(--accent-blue)">K</div>
      <div style="font-size:0.7rem;color:var(--text-muted)">${k}</div>
    </div>
  `;
}

function renderHealthGauge(score, data) {
  const deg = Math.round((score / 100) * 360);
  const color = score >= 75 ? 'var(--accent-green)' : score >= 50 ? 'var(--accent-amber)' : 'var(--accent-red)';
  const ring = document.getElementById('gaugeRing');
  ring.style.background = `conic-gradient(${color} ${deg}deg, var(--border) ${deg}deg)`;
  document.getElementById('gaugeVal').textContent = score;
  document.getElementById('gaugeVal').style.color = color;

  // Health bars
  const bars = [
    { label: 'Nitrogen', val: clamp((data.nitrogen / 200) * 100, 0, 100), color: 'var(--accent-green)' },
    { label: 'Phosphorus', val: clamp((data.phosphorus / 100) * 100, 0, 100), color: 'var(--accent-amber)' },
    { label: 'Potassium', val: clamp((data.potassium / 200) * 100, 0, 100), color: 'var(--accent-blue)' },
    { label: 'pH Balance', val: clamp(100 - Math.abs(data.ph - 6.75) * 20, 0, 100), color: 'var(--accent-teal)' },
  ];

  document.getElementById('healthBars').innerHTML = bars.map(b => `
    <div class="health-bar-row">
      <div class="health-bar-info">
        <span style="font-size:0.8rem;color:var(--text-secondary)">${b.label}</span>
        <span style="font-size:0.8rem;font-weight:600;color:${b.color}">${Math.round(b.val)}%</span>
      </div>
      <div class="health-bar-track">
        <div class="health-bar-fill" style="width:${b.val}%;background:${b.color}"></div>
      </div>
    </div>
  `).join('');
}

function renderAlerts(data, crops) {
  const alerts = [];

  if (data.ph < 5.5) alerts.push({ type: 'danger', icon: '🔴', msg: 'Soil is highly acidic (pH ' + data.ph.toFixed(1) + '). Apply lime before planting.' });
  else if (data.ph > 8.0) alerts.push({ type: 'danger', icon: '🔴', msg: 'Soil is highly alkaline (pH ' + data.ph.toFixed(1) + '). Add sulfur to lower pH.' });

  if (data.nitrogen < 40) alerts.push({ type: 'warning', icon: '⚠️', msg: 'Critical nitrogen deficiency! Crops will show yellowing (chlorosis).' });
  if (data.phosphorus < 20) alerts.push({ type: 'warning', icon: '⚠️', msg: 'Very low phosphorus. Root development will be severely limited.' });
  if (data.humidity > 90) alerts.push({ type: 'warning', icon: '🍄', msg: 'Very high humidity — high risk of fungal disease. Ensure good drainage.' });
  if (data.temperature > 40) alerts.push({ type: 'warning', icon: '🌡️', msg: 'Extreme heat (>40°C) — consider shade nets and increase irrigation frequency.' });

  if (crops.length > 0) {
    alerts.push({ type: 'success', icon: '✅', msg: `Top recommendation: ${crops[0].emoji} ${crops[0].name} with ${crops[0].matchScore}% soil match.` });
    alerts.push({ type: 'info', icon: '💧', msg: `${crops[0].name} needs approx. ${formatNumber(crops[0].water)} L/ha/day. Set up smart water system.` });
  }

  if (alerts.length === 0) alerts.push({ type: 'success', icon: '✅', msg: 'Soil conditions are excellent. All parameters within optimal range!' });

  document.getElementById('alertsList').innerHTML = alerts.map(a => `
    <div class="alert-item ${a.type}">
      <span class="alert-icon">${a.icon}</span>
      <span>${a.msg}</span>
    </div>
  `).join('');
}

// ===== SOIL FORM SUBMIT =====
function initSoilForm() {
  const prefSelect = document.getElementById('preferredCrop');
  if (prefSelect) {
    const sortedCrops = [...CROPS].sort((a, b) => a.name.localeCompare(b.name));
    sortedCrops.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.name;
      opt.textContent = `${c.emoji} ${c.name} (${c.category})`;
      prefSelect.appendChild(opt);
    });
  }

  const form = document.getElementById('soilForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading('AI is analyzing your soil parameters…');

    const data = {
      location: document.getElementById('location').value.trim(),
      soilType: document.getElementById('soilType').value,
      cropCategory: document.getElementById('cropCategory').value,
      nitrogen: parseFloat(document.getElementById('nitrogen').value),
      phosphorus: parseFloat(document.getElementById('phosphorus').value),
      potassium: parseFloat(document.getElementById('potassium').value),
      ph: parseFloat(document.getElementById('ph').value),
      temperature: parseFloat(document.getElementById('temperature').value),
      humidity: parseFloat(document.getElementById('humidity').value),
      landArea: parseFloat(document.getElementById('landArea').value) || 1.0,
      preferredCrop: (document.querySelector('input[name="seedPreference"]:checked')?.value === 'own' && prefSelect)
        ? prefSelect.value
        : ''
    };

    // Simulate AI processing delay
    await new Promise(r => setTimeout(r, 1800));
    hideLoading();

    const crops = recommendCrops(data);
    state.soilData = data;
    state.recommendations = crops;
    state.currentCrop = crops.length > 0 ? crops[0].name : '';

    if (crops.length > 0) {
      document.getElementById('w-crop').value = crops[0].name;
    }

    renderRecommendations(data, crops);
  });

  // Setup Water Btn
  document.getElementById('setupWaterBtn').addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById('nav-water').classList.add('active');
    document.getElementById('tab-water').classList.add('active');
    if (state.soilData) {
      document.getElementById('w-temp').value = state.soilData.temperature;
      document.getElementById('w-humid').value = state.soilData.humidity;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== WATER CALCULATION ENGINE =====
function calcWaterNeeds(cropName, areaHa, stage, temp, humidity, rainfall) {
  const crop = CROPS.find(c => c.name.toLowerCase() === cropName.toLowerCase())
    || { water: 5000, name: cropName, emoji: '🌿' };

  const stageMulti = STAGE_MULTIPLIERS[stage] || 1.0;

  // Evapotranspiration adjustment based on temp and humidity
  let etFactor = 1.0;
  if (temp > 35) etFactor += 0.2;
  else if (temp < 15) etFactor -= 0.1;
  if (humidity > 80) etFactor -= 0.15;
  else if (humidity < 40) etFactor += 0.2;

  const baseWater = crop.water * areaHa * stageMulti * etFactor;
  const afterRain = Math.max(0, baseWater - (rainfall * 1000 * areaHa)); // 1mm = 1L/m² = 10000L/ha
  const sessions = afterRain > 0 ? 2 : 0;
  const perSession = sessions > 0 ? Math.round(afterRain / sessions) : 0;
  const efficiency = rainfall > 0 ? Math.round((rainfall * 10000 * areaHa / baseWater) * 100) : 0;
  const status = afterRain <= 0 ? 'ok' : afterRain < baseWater * 0.5 ? 'ok' : afterRain < baseWater * 0.8 ? 'warn' : 'low';

  return {
    crop, areaHa, stage, temp, humidity, rainfall,
    baseWater: Math.round(baseWater),
    afterRain: Math.round(afterRain),
    perSession,
    sessions,
    efficiency: clamp(efficiency, 0, 100),
    status,
    etFactor: Math.round(etFactor * 100),
    stageMulti,
  };
}

function renderWaterReport(w) {
  document.getElementById('qs-water').textContent = formatNumber(w.afterRain) + ' L';

  const statusLabel = { ok: '✅ Sufficient', warn: '⚠️ Monitor', low: '🔴 Needs Water' };
  const statusClass = { ok: 'status-ok', warn: 'status-warn', low: 'status-low' };

  document.getElementById('waterReport').innerHTML = `
    <div class="water-metrics">
      <div class="metric-box">
        <span class="metric-val green">${formatNumber(w.baseWater)}</span>
        <span class="metric-lbl">Base Need (L)</span>
      </div>
      <div class="metric-box">
        <span class="metric-val blue">${formatNumber(w.afterRain)}</span>
        <span class="metric-lbl">After Rainfall (L)</span>
      </div>
      <div class="metric-box">
        <span class="metric-val amber">${w.sessions}x ${formatNumber(w.perSession)} L</span>
        <span class="metric-lbl">Irrigation Sessions</span>
      </div>
      <div class="metric-box">
        <span class="metric-val teal">${w.efficiency}%</span>
        <span class="metric-lbl">Rain Coverage</span>
      </div>
    </div>

    <div class="irrigation-plan">
      <h4>📋 Today's Irrigation Schedule</h4>
      ${w.afterRain <= 0 ? `
        <div class="plan-step">
          <div class="plan-step-icon step-morn2">✅</div>
          <div><strong>No irrigation needed today</strong> — rainfall is sufficient coverage</div>
        </div>
      ` : `
        <div class="plan-step">
          <div class="plan-step-icon step-morning">🌅</div>
          <div><strong>Morning (6:00–7:00 AM)</strong> — Apply <strong>${formatNumber(w.perSession)} L</strong> via drip/sprinkler
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.2rem">Avoid direct sunlight watering; reduce evaporation loss</div>
          </div>
        </div>
        <div class="plan-step">
          <div class="plan-step-icon step-eve">🌆</div>
          <div><strong>Evening (5:30–6:30 PM)</strong> — Apply <strong>${formatNumber(w.perSession)} L</strong> via drip/sprinkler
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.2rem">Monitor soil moisture; adjust if rain expected overnight</div>
          </div>
        </div>
      `}
      <div class="plan-step">
        <div class="plan-step-icon" style="background:rgba(20,184,166,0.2)">📊</div>
        <div><strong>Growth Stage:</strong> ${w.stage.charAt(0).toUpperCase() + w.stage.slice(1)} 
          (<strong>${Math.round(w.stageMulti * 100)}%</strong> of base demand)
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.2rem">ET factor: ${w.etFactor}% | Temp: ${w.temp}°C | Humidity: ${w.humidity}%</div>
        </div>
      </div>
    </div>

    <div style="margin-top:1rem;padding:0.8rem;background:var(--bg-input);border-radius:var(--radius-sm);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:0.5rem;font-size:0.85rem">
        <span>Status:</span>
        <span class="log-status ${statusClass[w.status]}">${statusLabel[w.status]}</span>
      </div>
      <div style="font-size:0.8rem;color:var(--text-muted)">Area: ${w.areaHa} ha | Crop: ${w.crop.emoji} ${w.crop.name}</div>
    </div>
  `;

  // Save to log
  saveWaterLog(w);
}

// ===== WATER LOG =====
function saveWaterLog(w) {
  const entry = {
    id: Date.now(),
    date: today(),
    crop: `${w.crop.emoji} ${w.crop.name}`,
    area: w.areaHa,
    waterNeeded: w.afterRain,
    status: w.status,
  };
  state.waterLogs.unshift(entry);
  if (state.waterLogs.length > 30) state.waterLogs.pop(); // keep last 30
  localStorage.setItem('agri_water_logs', JSON.stringify(state.waterLogs));
  renderWaterLog();
  renderWeeklyChart();
}

function renderWaterLog() {
  const log = document.getElementById('waterLog');
  if (state.waterLogs.length === 0) {
    log.innerHTML = '<div class="log-empty">No logs yet. Calculate water needs to start tracking.</div>';
    return;
  }
  const statusClass = { ok: 'status-ok', warn: 'status-warn', low: 'status-low' };
  const statusLabel = { ok: '✅ OK', warn: '⚠️ Monitor', low: '🔴 Low' };
  log.innerHTML = state.waterLogs.map(e => `
    <div class="log-entry" id="log-${e.id}">
      <span class="log-date">📅 ${e.date}</span>
      <span class="log-crop">${e.crop}</span>
      <span class="log-water">💧 ${formatNumber(e.waterNeeded)} L</span>
      <span class="log-status ${statusClass[e.status]}">${statusLabel[e.status]}</span>
      <button class="log-delete" onclick="deleteLog(${e.id})" title="Delete entry">🗑️</button>
    </div>
  `).join('');
}

function deleteLog(id) {
  state.waterLogs = state.waterLogs.filter(e => e.id !== id);
  localStorage.setItem('agri_water_logs', JSON.stringify(state.waterLogs));
  renderWaterLog();
  renderWeeklyChart();
}

function renderWeeklyChart() {
  const container = document.getElementById('barChartContainer');
  if (state.waterLogs.length === 0) {
    container.innerHTML = '<div class="chart-placeholder">No water data yet</div>';
    return;
  }

  // Group by day (last 7 unique dates)
  const byDate = {};
  state.waterLogs.forEach(e => {
    if (!byDate[e.date]) byDate[e.date] = 0;
    byDate[e.date] += e.waterNeeded;
  });
  const dates = Object.keys(byDate).slice(0, 7).reverse();
  const maxVal = Math.max(...dates.map(d => byDate[d]));

  container.innerHTML = dates.map(d => {
    const val = byDate[d];
    const h = Math.round((val / maxVal) * 150);
    return `
      <div class="bar-col">
        <div class="bar-col-val">${formatNumber(val)}L</div>
        <div class="bar-block" style="height:${h}px"></div>
        <div class="bar-col-lbl">${d.split(' ').slice(0, 2).join(' ')}</div>
      </div>
    `;
  }).join('');
}

// ===== GROWTH ENGINE =====

// Growth profiles per crop category
// stages: [{key, label, emoji, startDay, endDay, heightPct, color, tip}]
const GROWTH_PROFILES = {
  default: {
    totalDays: 120,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 7, heightPct: 5, color: '#f59e0b', tip: 'Keep soil moist (not waterlogged). Temperature critical for germination. No fertiliser yet.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 7, endDay: 25, heightPct: 15, color: '#22c55e', tip: 'Thin seedlings. Apply DAP for root development. Protect from pests with neem spray.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌿', startDay: 25, endDay: 70, heightPct: 65, color: '#14b8a6', tip: 'Peak nitrogen phase. Irrigate regularly. Watch for leaf diseases and apply fungicide if needed.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 70, endDay: 90, heightPct: 85, color: '#a855f7', tip: 'Avoid excess nitrogen. Ensure good pollination. Spray boron for better fruit set.' },
      { key: 'fruiting', label: 'Fruiting', emoji: '🍑', startDay: 90, endDay: 110, heightPct: 95, color: '#f97316', tip: 'Increase potassium. Reduce irrigation slightly. Monitor for fruit borer pests.' },
      { key: 'maturation', label: 'Harvest', emoji: '🌾', startDay: 110, endDay: 120, heightPct: 100, color: '#eab308', tip: 'Stop irrigation 10–14 days before harvest. Check grain/fruit moisture content before cutting.' },
    ],
  },
  Cereal: {
    totalDays: 120,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 7, heightPct: 5, color: '#f59e0b', tip: 'Soil temperature 18–25°C ideal. Ensure 3–5 cm seed depth. Pre-soak seeds for 6h.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 7, endDay: 21, heightPct: 12, color: '#22c55e', tip: 'First irrigation at crown root stage. Apply basal dose of fertiliser.' },
      { key: 'vegetative', label: 'Tillering', emoji: '🌿', startDay: 21, endDay: 60, heightPct: 55, color: '#14b8a6', tip: 'Critical irrigation stage. Top dress with urea. Weed control essential.' },
      { key: 'flowering', label: 'Booting/Heading', emoji: '🌸', startDay: 60, endDay: 90, heightPct: 85, color: '#a855f7', tip: 'Highest water demand stage. Prevent waterlogging. Protect from stem borer.' },
      { key: 'fruiting', label: 'Grain Filling', emoji: '🌾', startDay: 90, endDay: 110, heightPct: 95, color: '#f97316', tip: 'Reduce irrigation. Apply potash foliar spray for grain weight.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 110, endDay: 120, heightPct: 100, color: '#eab308', tip: 'Harvest when grain moisture is 14–16%. Use combine if possible.' },
    ],
  },
  Millet: {
    totalDays: 90,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 5, heightPct: 5, color: '#f59e0b', tip: 'Minimal water needed. Drought-tolerant from emergence.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 5, endDay: 18, heightPct: 15, color: '#22c55e', tip: 'Thin to 1 plant/hill. Light irrigation every 7–10 days.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌿', startDay: 18, endDay: 50, heightPct: 60, color: '#14b8a6', tip: 'Drought tolerant. Irrigate only if leaves roll. Side-dress nitrogen.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 50, endDay: 65, heightPct: 85, color: '#a855f7', tip: 'Ensure one irrigation at flowering. Avoid water stress now.' },
      { key: 'fruiting', label: 'Grain Fill', emoji: '🌾', startDay: 65, endDay: 82, heightPct: 95, color: '#f97316', tip: 'Reduce water. Watch for smut and downy mildew diseases.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 82, endDay: 90, heightPct: 100, color: '#eab308', tip: 'Harvest when 80% grains are hard. Thresh immediately to avoid bird damage.' },
    ],
  },
  Pulse: {
    totalDays: 100,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 8, heightPct: 5, color: '#f59e0b', tip: 'Rhizobium seed treatment critical for N-fixation. 4 cm sowing depth.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 8, endDay: 22, heightPct: 18, color: '#22c55e', tip: 'Avoid excess nitrogen. Let root nodules develop. Light irrigation.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌿', startDay: 22, endDay: 55, heightPct: 60, color: '#14b8a6', tip: 'Irrigate at branching stage. Spray phosphorus foliar at pod initiation.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 55, endDay: 72, heightPct: 82, color: '#a855f7', tip: 'Critical water stage. Spray boron to improve pod set. Protect from pod borer.' },
      { key: 'fruiting', label: 'Pod Filling', emoji: '🫘', startDay: 72, endDay: 90, heightPct: 95, color: '#f97316', tip: 'Reduce irrigation. Watch for aphids and spray as needed.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 90, endDay: 100, heightPct: 100, color: '#eab308', tip: 'Harvest when 70–80% pods turn brown. Thresh within 2–3 days.' },
    ],
  },
  Oilseed: {
    totalDays: 110,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 6, heightPct: 5, color: '#f59e0b', tip: 'Fine seedbed needed for small oilseeds. Shallow sowing 2–3 cm depth.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 6, endDay: 20, heightPct: 12, color: '#22c55e', tip: 'Thin to optimal spacing. Apply sulphur for oilseeds — critical micronutrient.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌿', startDay: 20, endDay: 60, heightPct: 58, color: '#14b8a6', tip: 'Nitrogen top-dress. Weed control at 25–30 DAS. Protect from aphids.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌼', startDay: 60, endDay: 80, heightPct: 84, color: '#a855f7', tip: 'Crucial irrigation stage. Pollinator-friendly. Avoid pesticide spray at flowering.' },
      { key: 'fruiting', label: 'Silique/Pod', emoji: '🌸', startDay: 80, endDay: 100, heightPct: 95, color: '#f97316', tip: 'Frost protection if needed. Spray potassium for better yield.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 100, endDay: 110, heightPct: 100, color: '#eab308', tip: 'Early morning harvest to avoid pod shattering. Dry to 8% moisture.' },
    ],
  },
  Vegetable: {
    totalDays: 90,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 7, heightPct: 4, color: '#f59e0b', tip: 'Use plug trays for transplants. Maintain 22–28°C germination temp.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 7, endDay: 20, heightPct: 15, color: '#22c55e', tip: 'Transplant at 2-leaf stage. Shade net for first 3 days. Daily irrigation.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🥬', startDay: 20, endDay: 50, heightPct: 60, color: '#14b8a6', tip: 'Stake/trellis if needed. Apply calcium spray to prevent blossom end rot.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 50, endDay: 65, heightPct: 80, color: '#a855f7', tip: 'Avoid water stress. Pollinate manually if needed. Spray boron.' },
      { key: 'fruiting', label: 'Fruit Set', emoji: '🍅', startDay: 65, endDay: 80, heightPct: 95, color: '#f97316', tip: 'Maximum potassium phase. Harvest first fruits to encourage more set.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 80, endDay: 90, heightPct: 100, color: '#eab308', tip: 'Harvest at optimal maturity for best quality and market price.' },
    ],
  },
  Fruit: {
    totalDays: 365,
    stages: [
      { key: 'germination', label: 'Planting', emoji: '🌱', startDay: 0, endDay: 30, heightPct: 5, color: '#f59e0b', tip: 'Plant in pits 60×60×60 cm filled with FYM. Water immediately after planting.' },
      { key: 'seedling', label: 'Establishment', emoji: '🌿', startDay: 30, endDay: 90, heightPct: 20, color: '#22c55e', tip: 'Provide shade for first month. Earthing up around stem. Drip irrigation ideal.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌳', startDay: 90, endDay: 200, heightPct: 60, color: '#14b8a6', tip: 'Pruning for structure. Fertilise quarterly. Train to desired shape.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 200, endDay: 250, heightPct: 80, color: '#a855f7', tip: 'Ensure good pollination. Protect flowers from frost. Spray micronutrients.' },
      { key: 'fruiting', label: 'Fruit Set', emoji: '🍎', startDay: 250, endDay: 320, heightPct: 95, color: '#f97316', tip: 'Thinning fruits for bigger size. Potassium spray for colour and sweetness.' },
      { key: 'maturation', label: 'Harvest', emoji: '🧺', startDay: 320, endDay: 365, heightPct: 100, color: '#eab308', tip: 'Harvest at right maturity index. Cool storage extends shelf life.' },
    ],
  },
  Spice: {
    totalDays: 270,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 20, heightPct: 4, color: '#f59e0b', tip: 'Pre-soak rhizomes/seeds. Shade beds with 50% shade net.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 20, endDay: 50, heightPct: 12, color: '#22c55e', tip: 'Maintain high humidity. Mulching essential. Avoid direct sun.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌿', startDay: 50, endDay: 150, heightPct: 60, color: '#14b8a6', tip: 'Apply organic manure. Earthing up at 60 DAS. Intercrop to use land efficiently.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 150, endDay: 200, heightPct: 82, color: '#a855f7', tip: 'Reduce irrigation. Protect from rhizome rot with Trichoderma treatment.' },
      { key: 'fruiting', label: 'Bulking', emoji: '🫚', startDay: 200, endDay: 245, heightPct: 95, color: '#f97316', tip: 'High potassium phase. Leaf yellowing is normal at this stage.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 245, endDay: 270, heightPct: 100, color: '#eab308', tip: 'Harvest when 50–70% leaves yellow. Wash, shade-dry rhizomes before storage.' },
    ],
  },
  Medicinal: {
    totalDays: 180,
    stages: [
      { key: 'germination', label: 'Germination', emoji: '🌰', startDay: 0, endDay: 14, heightPct: 4, color: '#f59e0b', tip: 'Pre-treat seeds. Maintain 25–30°C. Do not overwater — drought-adapted species.' },
      { key: 'seedling', label: 'Seedling', emoji: '🌱', startDay: 14, endDay: 35, heightPct: 15, color: '#22c55e', tip: 'Transplant carefully. Minimal irrigation. Allow partial dry-down between waterings.' },
      { key: 'vegetative', label: 'Vegetative', emoji: '🌿', startDay: 35, endDay: 110, heightPct: 65, color: '#14b8a6', tip: 'Organic fertiliser only. Avoid synthetic chemicals. Harvest leaves periodically.' },
      { key: 'flowering', label: 'Flowering', emoji: '🌸', startDay: 110, endDay: 140, heightPct: 85, color: '#a855f7', tip: 'Collect flowers if needed for essential oils. Reduce water.' },
      { key: 'fruiting', label: 'Seed Set', emoji: '🌰', startDay: 140, endDay: 165, heightPct: 95, color: '#f97316', tip: 'Collect seeds for next season. Dry plant material reduces slightly.' },
      { key: 'maturation', label: 'Harvest', emoji: '✂️', startDay: 165, endDay: 180, heightPct: 100, color: '#eab308', tip: 'Harvest roots/berries at peak active compound concentration. Sun-dry or shade-dry.' },
    ],
  },
};

function getGrowthProfile(crop) {
  return GROWTH_PROFILES[crop.category] || GROWTH_PROFILES.default;
}

function renderGrowthChart(crop) {
  const section = document.getElementById('growthSection');
  section.style.display = 'block';
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const profile = getGrowthProfile(crop);
  document.getElementById('growthCropLabel').textContent =
    `${crop.emoji} ${crop.name} — ${profile.totalDays}-day growth cycle`;

  // Default sowing date = today
  const sowingInput = document.getElementById('sowingDate');
  if (!sowingInput.value) {
    sowingInput.value = new Date().toISOString().split('T')[0];
  }

  buildTimeline(profile, sowingInput.value);
  drawGrowthCanvas(profile);
  renderCareTips(profile);

  // Re-render timeline + progress when sowing date changes
  sowingInput.onchange = () => {
    buildTimeline(profile, sowingInput.value);
  };
}

function buildTimeline(profile, sowingDateStr) {
  const sowing = new Date(sowingDateStr);
  const today = new Date();
  const daysSinceSowing = Math.floor((today - sowing) / 86400000);

  const timeline = document.getElementById('stageTimeline');
  timeline.innerHTML = profile.stages.map(s => {
    let cls = 'future';
    if (daysSinceSowing >= s.endDay) cls = 'done';
    else if (daysSinceSowing >= s.startDay) cls = 'current';
    return `
      <div class="stage-step ${cls}">
        <div class="stage-dot">${s.emoji}</div>
        <div class="stage-lbl">${s.label}</div>
        <div class="stage-days">Day ${s.startDay}–${s.endDay}</div>
      </div>`;
  }).join('');

  // Progress bar
  const wrap = document.getElementById('growthProgressWrap');
  if (daysSinceSowing >= 0 && daysSinceSowing <= profile.totalDays) {
    const pct = Math.round((daysSinceSowing / profile.totalDays) * 100);
    document.getElementById('progressLabel').textContent =
      `Day ${Math.max(0, daysSinceSowing)} of ${profile.totalDays}`;
    document.getElementById('progressPct').textContent = `${pct}%`;
    document.getElementById('growthProgressFill').style.width = pct + '%';

    const currentStage = profile.stages.find(
      s => daysSinceSowing >= s.startDay && daysSinceSowing < s.endDay
    );
    document.getElementById('growthCurrentStage').textContent = currentStage
      ? `📍 Currently in: ${currentStage.label} stage — ${currentStage.tip.split('.')[0]}.`
      : daysSinceSowing >= profile.totalDays
        ? '✅ Crop cycle complete — ready for harvest!'
        : '⏳ Sowing date is in the future.';
    wrap.style.display = 'block';
  } else {
    wrap.style.display = 'none';
  }
}

function drawGrowthCanvas(profile) {
  const canvas = document.getElementById('growthCanvas');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  const W = rect.width - 32; // subtract padding
  const H = 200;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const pad = { t: 20, r: 20, b: 40, l: 50 };
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;
  const total = profile.totalDays;

  // Background
  ctx.fillStyle = 'transparent';
  ctx.fillRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + ch - (ch * i / 4);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + cw, y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText((i * 25) + '%', pad.l - 4, y + 4);
  }

  // Stage phase backgrounds
  profile.stages.forEach(s => {
    const x1 = pad.l + (s.startDay / total) * cw;
    const x2 = pad.l + (s.endDay / total) * cw;
    const hex = s.color;
    ctx.fillStyle = hex + '18';
    ctx.fillRect(x1, pad.t, x2 - x1, ch);
    // Stage label at bottom
    ctx.fillStyle = hex + 'cc';
    ctx.font = 'bold 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.emoji, (x1 + x2) / 2, pad.t + ch + 14);
  });

  // Build smooth growth curve points
  const points = profile.stages.flatMap(s => [
    { day: s.startDay, pct: s.startDay === 0 ? 0 : profile.stages[profile.stages.indexOf(s) - 1]?.heightPct || 0 },
    { day: s.endDay, pct: s.heightPct },
  ]);

  const toXY = (day, pct) => ({
    x: pad.l + (day / total) * cw,
    y: pad.t + ch - (pct / 100) * ch,
  });

  // Draw filled area under curve
  const grad = ctx.createLinearGradient(pad.l, pad.t, pad.l, pad.t + ch);
  grad.addColorStop(0, 'rgba(34,197,94,0.35)');
  grad.addColorStop(1, 'rgba(34,197,94,0.02)');
  ctx.beginPath();
  ctx.moveTo(toXY(0, 0).x, toXY(0, 0).y);
  for (let i = 1; i < points.length; i++) {
    const p0 = toXY(points[i - 1].day, points[i - 1].pct);
    const p1 = toXY(points[i].day, points[i].pct);
    const cx1 = p0.x + (p1.x - p0.x) * 0.5;
    ctx.bezierCurveTo(cx1, p0.y, cx1, p1.y, p1.x, p1.y);
  }
  ctx.lineTo(pad.l + cw, pad.t + ch);
  ctx.lineTo(pad.l, pad.t + ch);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Draw the curve line
  ctx.beginPath();
  ctx.moveTo(toXY(points[0].day, points[0].pct).x, toXY(points[0].day, points[0].pct).y);
  for (let i = 1; i < points.length; i++) {
    const p0 = toXY(points[i - 1].day, points[i - 1].pct);
    const p1 = toXY(points[i].day, points[i].pct);
    const cx1 = p0.x + (p1.x - p0.x) * 0.5;
    ctx.bezierCurveTo(cx1, p0.y, cx1, p1.y, p1.x, p1.y);
  }
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Data point dots
  points.forEach(p => {
    const { x, y } = toXY(p.day, p.pct);
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#22c55e'; ctx.fill();
    ctx.strokeStyle = '#0a0f0a'; ctx.lineWidth = 1.5; ctx.stroke();
  });

  // X-axis day labels
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '10px Inter, sans-serif';
  ctx.textAlign = 'center';
  profile.stages.forEach(s => {
    const x = pad.l + (s.endDay / total) * cw;
    ctx.fillText('D' + s.endDay, x, pad.t + ch + 28);
  });
}

function renderCareTips(profile) {
  const stageColors = { done: 'var(--accent-green)', current: 'var(--accent-amber)', future: 'var(--text-muted)' };
  document.getElementById('careTips').innerHTML = profile.stages.map(s => `
    <div class="care-tip-card">
      <div class="care-tip-stage" style="color:${s.color}">
        ${s.emoji} ${s.label} <span style="font-weight:400;color:var(--text-muted)">(Day ${s.startDay}–${s.endDay})</span>
      </div>
      <div class="care-tip-text">${s.tip}</div>
    </div>
  `).join('');
}


// ===== WATER FORM =====

function initWaterForm() {
  const form = document.getElementById('waterForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading('Smart Water AI is computing irrigation schedule…');

    const crop = document.getElementById('w-crop').value.trim() || 'Wheat';
    const area = parseFloat(document.getElementById('w-area').value) || 1;
    const stage = document.getElementById('w-stage').value;
    const temp = parseFloat(document.getElementById('w-temp').value) || 28;
    const humid = parseFloat(document.getElementById('w-humid').value) || 60;
    const rain = parseFloat(document.getElementById('w-rain').value) || 0;

    await new Promise(r => setTimeout(r, 1200));
    hideLoading();

    const result = calcWaterNeeds(crop, area, stage, temp, humid, rain);
    renderWaterReport(result);
  });

  document.getElementById('clearLogBtn').addEventListener('click', () => {
    if (state.waterLogs.length === 0) return;
    state.waterLogs = [];
    localStorage.removeItem('agri_water_logs');
    renderWaterLog();
    renderWeeklyChart();
  });
}

// ===== PLANT DOCTOR (DISEASE DETECTION) =====
const PLANT_DISEASES = [
  { name: 'Late Blight', crops: 'Tomato, Potato', symptoms: 'Dark, water-soaked patches on leaves that enlarge rapidly, turning brown/black. White fungal growth on undersides in wet weather.', organic: 'Remove and destroy infected plants immediately. Apply copper-based organic fungicides. Ensure good air circulation.', chemical: 'Mancozeb, Chlorothalonil, or Metalaxyl based fungicides. Start preventative sprays before disease appears.' },
  { name: 'Powdery Mildew', crops: 'Cucumber, Grapes, Mango, Pulses', symptoms: 'White to gray powdery spots or patches on the upper surface of foliage, stems, and sometimes fruit. Leaves may twist or turn yellow.', organic: 'Spray neem oil or a baking soda solution (1 tbsp baking soda + 1 tsp dish soap per gallon water). Potassium bicarbonate sprays.', chemical: 'Sulfur-based fungicides, Hexaconazole, or Dinocap. Ensure thorough coverage of both leaf surfaces.' },
  { name: 'Leaf Curl Virus', crops: 'Chilli, Tomato, Papaya', symptoms: 'Leaves curl upwards into a cup shape. Plants are severely stunted, and leaf veins may become thickened or swollen.', organic: 'The virus is transmitted by whiteflies. Use yellow sticky traps. Spray neem oil to deter vectors. Uproot infected plants.', chemical: 'No cure for the virus. Control whitefly vectors using systemic insecticides like Imidacloprid or Thiamethoxam.' },
  { name: 'Rust', crops: 'Wheat, Soybean, Coffee', symptoms: 'Yellow, orange, red, or brown pustules (blisters) mostly on the undersides of leaves. Severe infection causes early leaf drop.', organic: 'Plant resistant varieties. Remove infected debris. Spray wettable sulfur or Bacillus subtilis bio-fungicides.', chemical: 'Propiconazole, Tebuconazole, or Mancozeb sprays at early appearance of pustules.' },
  { name: 'Fall Armyworm Damage', crops: 'Maize, Sorghum, Millets', symptoms: 'Ragged holes in leaves, often with sawdust-like frass (droppings) near the whorl. Larvae hide deep inside the plant whorl.', organic: 'Apply Bacillus thuringiensis (Bt) or Neem Seed Kernel Extract (NSKE) into the whorl. Release Trichogramma wasps.', chemical: 'Emamectin benzoate, Spinetoram, or Chlorantraniliprole applied directly into the whorl during evening hours.' },
  { name: 'Bacterial Blight', crops: 'Pomegranate, Cotton, Rice', symptoms: 'Water-soaked angular leaf spots, stem cankers, and splitting of fruits. Oozing of bacterial fluid in wet morning conditions.', organic: 'Prune out infected twigs and burn them. Spray copper oxychloride mixed with Streptocycline. Avoid overhead watering.', chemical: 'Streptomycin sulfate combined with Copper Oxychloride or Bordeaux mixture.' },
  { name: 'Aphid Infestation', crops: 'Mustard, Pulses, Vegetables', symptoms: 'Clusters of small green, black, or yellow insects on new shoots and undersides of leaves. Sticky honeydew leading to sooty mold.', organic: 'Spray strong water jets to dislodge them. Apply Neem oil (1500 ppm) or insecticidal soap. Introduce ladybugs.', chemical: 'Dimethoate, Imidacloprid, or Thiamethoxam. Rotate chemicals to prevent resistance.' },
  { name: 'Panama Wilt', crops: 'Banana', symptoms: 'Yellowing of older leaves progressing upwards. Skirting of dead leaves. Internal pseudostem shows distinct brown/black streaks.', organic: 'Strict quarantine. Apply Trichoderma viride enriched farm yard manure to the soil. Cannot be cured once infected.', chemical: 'Soil drenching with Carbendazim. Eradicate infected mats by injecting glyphosate.' },
  { name: 'Downy Mildew', crops: 'Grapes, Cucurbits, Onion', symptoms: 'Yellow to white patches on upper leaf surfaces, corresponding to a dense, grayish-white to purplish fungal growth on the underside.', organic: 'Improve air circulation. Apply Trichoderma harzianum. Copper-based organic sprays in early stages.', chemical: 'Mancozeb, Metalaxyl, or Azoxystrobin. Apply preventatively before wet weather.' },
  { name: 'Yellow Vein Mosaic', crops: 'Okra (Bhindi)', symptoms: 'Distinct yellowing of the intricately branched leaf veins; overall leaf appears a bright network of yellow. Severe stunting.', organic: 'Vector (Whitefly) control is essential. Use yellow sticky traps. Spray neem extract. Uproot heavily infected plants.', chemical: 'Apply Acetamiprid or Diafenthiuron to control the whitefly vector population.' },
  { name: 'Root Knot Nematode', crops: 'Tomato, Brinjal, Carrot', symptoms: 'Plants show poor growth, wilting during midday despite adequate soil moisture. Roots have distinct galls/knots or swellings.', organic: 'Crop rotation with marigolds. Solarization of soil. Apply neem cake and Paecilomyces lilacinus to the soil.', chemical: 'Apply nematicides like Carbofuran or Fluensulfone granulers to the soil before transplanting.' },
  { name: 'Anthracnose', crops: 'Mango, Chillies, Beans', symptoms: 'Dark, sunken lesions on leaves, stems, flowers, or fruit. In humid conditions, lesions may show pinkish spore masses.', organic: 'Prune trees for canopy airflow. Plant resistant varieties. Apply weak Bordeaux mixture or Neem oil.', chemical: 'Copper Oxychloride, Carbendazim, or Azoxystrobin sprays during flowering and fruit development.' },
  { name: 'Shoot & Fruit Borer', crops: 'Brinjal, Okra', symptoms: 'Drooping/withering of terminal shoots. Holes in fruits patched with excreta. Larva feeds inside, making fruit unmarketable.', organic: 'Regularly clip and destroy wilted shoots. Use pheromone traps (Leucinodes spp.). Release Trichogramma chilonis wasps.', chemical: 'Emamectin benzoate, Chlorantraniliprole, or Spinosad. Timely application before larvae enter the fruit is critical.' },
  { name: 'Red Rot', crops: 'Sugarcane', symptoms: 'Yellowing and drying of leaves from margin to midrib. Split canes show red tissues with distinct white cross bands and sour smell.', organic: 'Use healthy seed setts. Hot water treatment of setts (50°C for 2h). Apply Trichoderma to soil. Practice crop rotation.', chemical: 'Sett treatment with Carbendazim or Thiophanate-methyl before planting. No effective spray once field is infected.' }
];

let cameraStream = null;

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  document.getElementById('cameraVideo').classList.remove('active');
  document.getElementById('scannerViewport').classList.remove('active', 'loading');
  document.getElementById('scannerPrompt').style.display = 'block';
  document.getElementById('camStartBtn').style.display = 'block';
  document.getElementById('camStopBtn').style.display = 'none';
  document.getElementById('camCaptureBtn').disabled = true;
  document.getElementById('camStatus').style.display = 'none';
}

function initPlantDoctor() {
  const video = document.getElementById('cameraVideo');
  const canvas = document.getElementById('cameraCanvas');
  const startBtn = document.getElementById('camStartBtn');
  const stopBtn = document.getElementById('camStopBtn');
  const captureBtn = document.getElementById('camCaptureBtn');
  const viewport = document.getElementById('scannerViewport');
  const status = document.getElementById('camStatus');
  const loading = document.getElementById('scannerLoading');

  const resetBtn = document.getElementById('resetScannerBtn');
  const resultCard = document.getElementById('doctorReport');
  const placeholder = document.getElementById('doctorPlaceholder');

  startBtn.addEventListener('click', async () => {
    try {
      status.style.display = 'none';
      startBtn.textContent = 'Requesting Camera…';
      startBtn.disabled = true;

      // Prefer rear camera
      const constraints = { video: { facingMode: 'environment' } };
      cameraStream = await navigator.mediaDevices.getUserMedia(constraints);

      video.srcObject = cameraStream;
      viewport.classList.add('active');

      startBtn.style.display = 'none';
      startBtn.textContent = 'Start Camera';
      startBtn.disabled = false;
      stopBtn.style.display = 'block';
      captureBtn.disabled = false;

    } catch (err) {
      status.style.display = 'block';
      status.className = 'location-status err';
      status.textContent = '❌ Camera access denied or unavailable.';
      startBtn.textContent = 'Start Camera';
      startBtn.disabled = false;
    }
  });

  stopBtn.addEventListener('click', stopCamera);

  captureBtn.addEventListener('click', () => {
    if (!cameraStream) return;

    // 1. Capture frame to canvas
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // 2. Hide video stream, show captured frame
    video.style.display = 'none';
    canvas.style.display = 'block';

    // 3. UI Loading state
    viewport.classList.add('loading');
    loading.style.display = 'block';
    captureBtn.disabled = true;
    stopBtn.disabled = true;

    // 4. Simulate AI processing delay (2.5s)
    setTimeout(() => {
      viewport.classList.remove('loading');
      loading.style.display = 'none';

      // Stop the hardware camera entirely to save battery
      stopCamera();

      // Keep canvas visible as the frozen "scanned" image
      viewport.classList.add('active');
      document.getElementById('scannerPrompt').style.display = 'none';
      canvas.style.display = 'block';

      showDiagnosticResult();
    }, 2500);
  });

  resetBtn.addEventListener('click', () => {
    canvas.style.display = 'none';
    resultCard.style.display = 'none';
    placeholder.style.display = 'flex';
    viewport.classList.remove('active');
    document.getElementById('scannerPrompt').style.display = 'block';

    // Optionally auto-restart camera
    startBtn.click();
  });
}

function showDiagnosticResult() {
  document.getElementById('doctorPlaceholder').style.display = 'none';
  const report = document.getElementById('doctorReport');
  report.style.display = 'block';

  // 15% chance of being perfectly healthy
  const isHealthy = Math.random() < 0.15;

  const nameEl = document.getElementById('diagDiseaseName');
  const confEl = document.getElementById('diagConfidence');
  const cropEl = document.getElementById('diagCrop');
  const sympEl = document.getElementById('diagSymptoms');
  const orgEl = document.getElementById('diagOrganic');
  const chemEl = document.getElementById('diagChemical');

  const confidence = Math.floor(Math.random() * 12) + 85; // 85 - 96%
  confEl.textContent = confidence + '% Match';

  if (isHealthy) {
    nameEl.textContent = '✅ Healthy Plant';
    nameEl.style.color = 'var(--accent-green)';
    confEl.style.color = 'var(--accent-green)';
    confEl.style.border = '1px solid var(--accent-green-dark)';

    cropEl.textContent = state.currentCrop || 'Unknown Crop';
    sympEl.textContent = 'No visible symptoms of disease or pest damage detected.';
    orgEl.innerHTML = '<strong>Maintain current regimen.</strong> Keep soil adequately hydrated and ensure good sunlight.';
    chemEl.innerHTML = '<strong>No chemical intervention required.</strong>';
  } else {
    // Pick random disease
    const disease = PLANT_DISEASES[Math.floor(Math.random() * PLANT_DISEASES.length)];

    nameEl.textContent = '⚠️ ' + disease.name;
    nameEl.style.color = 'var(--accent-amber)';
    confEl.style.color = 'var(--accent-amber)';
    confEl.style.border = '1px solid var(--accent-amber)';

    cropEl.textContent = disease.crops;
    sympEl.textContent = disease.symptoms;
    orgEl.innerHTML = disease.organic;
    chemEl.innerHTML = disease.chemical;
  }

  report.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}


// ===== GEOLOCATION =====
function initGeolocation() {
  const btn = document.getElementById('detectLocationBtn');
  const input = document.getElementById('location');
  const status = document.getElementById('locationStatus');

  if (!navigator.geolocation) {
    btn.disabled = true;
    btn.title = 'Geolocation not supported by this browser';
    return;
  }

  btn.addEventListener('click', () => {
    btn.disabled = true;
    document.getElementById('detectIcon').textContent = '⏳';
    document.getElementById('detectLabel').textContent = 'Locating…';
    status.className = 'location-status loading';
    status.textContent = '📡 Detecting your location…';
    status.style.display = 'block';

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          // Reverse geocode using OpenStreetMap Nominatim (free, no key needed)
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const addr = data.address || {};
          // Build readable location: district/county + state + country
          const parts = [
            addr.county || addr.city_district || addr.suburb || addr.town || addr.village || addr.city,
            addr.state,
            addr.country,
          ].filter(Boolean);
          const locationStr = parts.join(', ');
          input.value = locationStr;
          status.className = 'location-status ok';
          status.textContent = `✅ Detected: ${locationStr} (${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E)`;
          // 2. Fetch Weather Data using Open-Meteo (Free, No API Key)
          try {
            const weatherRes = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m&timezone=auto`
            );
            const weatherData = await weatherRes.json();

            if (weatherData && weatherData.current) {
              const temp = weatherData.current.temperature_2m;
              const hum = weatherData.current.relative_humidity_2m;
              const rain = weatherData.current.rain || 0;
              const wind = weatherData.current.wind_speed_10m || 0;

              // Auto-fill Soil Form sliders
              const tempSlider = document.getElementById('temperature');
              const humSlider = document.getElementById('humidity');

              if (tempSlider && !isNaN(temp)) {
                tempSlider.value = temp;
                tempSlider.dispatchEvent(new Event('input')); // trigger UI update
              }
              if (humSlider && !isNaN(hum)) {
                humSlider.value = hum;
                humSlider.dispatchEvent(new Event('input')); // trigger UI update
              }

              // Auto-fill Water System fields
              const wTemp = document.getElementById('w-temp');
              const wHumid = document.getElementById('w-humid');
              const wRain = document.getElementById('w-rain');
              if (wTemp) wTemp.value = temp;
              if (wHumid) wHumid.value = hum;
              if (wRain) wRain.value = rain;

              // Populate styling weather widget
              const widget = document.getElementById('weatherReportWidget');
              if (widget) {
                document.getElementById('weatherTemp').textContent = `${temp}°C`;
                document.getElementById('weatherHumid').textContent = `${hum}%`;
                document.getElementById('weatherRain').textContent = `${rain} mm`;
                document.getElementById('weatherWind').textContent = `${wind} km/h`;
                
                const weatherIcon = document.querySelector('.weather-icon');
                if (weatherIcon) {
                   weatherIcon.textContent = rain > 0 ? '🌧️' : '⛅';
                }
                
                widget.style.display = 'flex';
                status.style.display = 'none'; // hide the old single line status
              } else {
                status.textContent += ` | 🌡️ ${temp}°C 💧 ${hum}%`;
              }
            }
          } catch (weatherErr) {
            console.error("Failed to fetch weather data:", weatherErr);
            // Optionally append a warning to the status
            status.textContent += ` (Failed to load real-time weather)`;
          }

        } catch (err) {
          console.error("Geocoding error:", err);
          // Fallback: just show coordinates
          input.value = `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
          status.className = 'location-status ok';
          status.textContent = `✅ Coordinates: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
        }
        document.getElementById('detectIcon').textContent = '📍';
        document.getElementById('detectLabel').textContent = 'Detect';
        btn.disabled = false;
      },
      (err) => {
        status.className = 'location-status err';
        const msgs = {
          1: '❌ Permission denied. Please allow location access in your browser.',
          2: '❌ Location unavailable. Try entering it manually.',
          3: '❌ Location request timed out. Try again.',
        };
        status.textContent = msgs[err.code] || '❌ Could not detect location.';
        document.getElementById('detectIcon').textContent = '📍';
        document.getElementById('detectLabel').textContent = 'Detect';
        btn.disabled = false;
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
}

// ===== LAND MAPPING (LEAFLET GIS) =====
let landMapInstance = null;
let landPolygon = null;
let landPoints = [];        // last successfully drawn polygon points
let divisionLayers = [];   // rectangle layers for zones
let divisionMarkers = [];  // numbered markers

// ── Geometry helpers ──────────────────────────────────────────

/** Haversine area of a lat/lng polygon in m² */
function polygonAreaM2(pts) {
  const R = 6371000;
  let area = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [lat1, lng1] = pts[i];
    const [lat2, lng2] = pts[(i + 1) % n];
    const toRad = d => d * Math.PI / 180;
    area += toRad(lng2 - lng1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }
  return Math.abs(area * R * R / 2);
}

/** Ray-casting point-in-polygon check */
function pointInPolygon(lat, lng, poly) {
  let inside = false;
  const n = poly.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [yi, xi] = poly[i];
    const [yj, xj] = poly[j];
    if ((xi > lng) !== (xj > lng) &&
      lat < ((yj - yi) * (lng - xi)) / (xj - xi) + yi) {
      inside = !inside;
    }
  }
  return inside;
}

/** Given total zones N, return [rows, cols] */
function gridDimensions(n) {
  const map = { 2: [1, 2], 4: [2, 2], 6: [2, 3], 9: [3, 3], 12: [3, 4], 16: [4, 4] };
  return map[n] || [Math.ceil(Math.sqrt(n)), Math.ceil(n / Math.ceil(Math.sqrt(n)))];
}

// ── Division logic ─────────────────────────────────────────────

function clearDivisions() {
  if (landMapInstance) {
    divisionLayers.forEach(l => landMapInstance.removeLayer(l));
    divisionMarkers.forEach(m => landMapInstance.removeLayer(m));
  }
  divisionLayers = [];
  divisionMarkers = [];
  const di = document.getElementById('divisionInfo');
  const ex = document.getElementById('exportCSVBtn');
  if (di) di.style.display = 'none';
  if (ex) ex.style.display = 'none';
}

function divideLandArea() {
  if (!landMapInstance || landPoints.length < 3) return;

  clearDivisions();

  const numZones = parseInt(document.getElementById('zoneCount').value, 10);
  const [rows, cols] = gridDimensions(numZones);

  // Bounding box of polygon
  const lats = landPoints.map(p => p[0]);
  const lngs = landPoints.map(p => p[1]);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const dLat = (maxLat - minLat) / rows;
  const dLng = (maxLng - minLng) / cols;

  // Zone colors — cycle through a palette
  const COLORS = ['#22c55e', '#14b8a6', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444',
    '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#8b5cf6', '#10b981'];

  let zoneNum = 0;
  const samplePoints = []; // for CSV

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const swLat = minLat + r * dLat;
      const swLng = minLng + c * dLng;
      const neLat = swLat + dLat;
      const neLng = swLng + dLng;

      // Centre of this cell
      const cLat = (swLat + neLat) / 2;
      const cLng = (swLng + neLng) / 2;

      // Only keep cells whose centre is inside the polygon
      if (!pointInPolygon(cLat, cLng, landPoints)) continue;

      zoneNum++;
      const color = COLORS[(zoneNum - 1) % COLORS.length];

      // Draw rectangle
      const rect = L.rectangle(
        [[swLat, swLng], [neLat, neLng]],
        { color, fillColor: color, fillOpacity: 0.22, weight: 2, dashArray: '5,4' }
      ).addTo(landMapInstance);
      divisionLayers.push(rect);

      // Numbered DivIcon marker at cell centre
      const icon = L.divIcon({
        className: '',
        html: `<div class="zone-marker-icon">${zoneNum}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([cLat, cLng], { icon })
        .addTo(landMapInstance)
        .bindPopup(`
          <strong style="color:#22c55e;font-size:0.9rem">📍 Zone ${zoneNum}</strong><br>
          <span style="color:#9ab89a">Lat:</span> <strong>${cLat.toFixed(6)}</strong><br>
          <span style="color:#9ab89a">Lng:</span> <strong>${cLng.toFixed(6)}</strong><br>
          <hr style="border-color:#1e3a1e;margin:6px 0">
          <span style="color:#14b8a6;font-weight:600">🧪 Collect soil sample here</span>
        `);
      divisionMarkers.push(marker);

      samplePoints.push({ zone: zoneNum, lat: cLat, lng: cLng });
    }
  }

  if (zoneNum === 0) {
    alert('No valid zones found inside the polygon. Try a different number of zones.');
    return;
  }

  // Update info badge
  const totalAreaM2 = polygonAreaM2(landPoints);
  const perZoneM2 = Math.round(totalAreaM2 / zoneNum);
  const infoEl = document.getElementById('divisionInfo');
  infoEl.style.display = 'block';
  document.getElementById('divInfoText').textContent =
    `${zoneNum} zones · ~${perZoneM2.toLocaleString()} m² each · ${(totalAreaM2 / 10000).toFixed(3)} ha total`;

  // Store for CSV export
  const exportBtn = document.getElementById('exportCSVBtn');
  exportBtn.style.display = 'block';
  exportBtn.onclick = () => exportZoneCSV(samplePoints);
}

function exportZoneCSV(points) {
  const rows = ['Zone,Latitude,Longitude', ...points.map(p => `${p.zone},${p.lat.toFixed(6)},${p.lng.toFixed(6)}`)];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sample_points.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// ── Main init ──────────────────────────────────────────────────

function initLandMapping() {
  const form = document.getElementById('mappingForm');
  const demoBtn = document.getElementById('demoMappingBtn');

  // Helper to fill demo coordinates (a roughly rectangular field)
  if (demoBtn) {
    demoBtn.addEventListener('click', () => {
      document.getElementById('lat1').value = '28.6139';
      document.getElementById('lng1').value = '77.2090';
      document.getElementById('lat2').value = '28.6139';
      document.getElementById('lng2').value = '77.2110';
      document.getElementById('lat3').value = '28.6120';
      document.getElementById('lng3').value = '77.2110';
      document.getElementById('lat4').value = '28.6110';
      document.getElementById('lng4').value = '77.2100';
      document.getElementById('lat5').value = '28.6110';
      document.getElementById('lng5').value = '77.2090';
      document.getElementById('lat6').value = '28.6125';
      document.getElementById('lng6').value = '77.2085';
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Gather points
      const points = [];
      for (let i = 1; i <= 6; i++) {
        const lat = parseFloat(document.getElementById(`lat${i}`).value);
        const lng = parseFloat(document.getElementById(`lng${i}`).value);
        if (!isNaN(lat) && !isNaN(lng)) {
          points.push([lat, lng]);
        }
      }

      if (points.length < 3) {
        alert('Please enter valid coordinates for at least 3 points to draw a shape.');
        return;
      }

      const mapContainer = document.getElementById('landMap');

      // Initialize map once
      if (!landMapInstance) {
        // Clear placeholder text
        mapContainer.innerHTML = '';

        landMapInstance = L.map('landMap').setView(points[0], 15);

        // Add OpenStreetMap tiles
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(landMapInstance);
      }

      // Remove existing polygon and divisions
      if (landPolygon) landMapInstance.removeLayer(landPolygon);
      clearDivisions();

      // Store points globally for division engine
      landPoints = points;

      // Draw new polygon
      landPolygon = L.polygon(points, {
        color: '#22c55e',
        fillColor: '#84cc16',
        fillOpacity: 0.4,
        weight: 3
      }).addTo(landMapInstance);

      // Add markers for all points
      points.forEach((pt, index) => {
        L.marker(pt).addTo(landMapInstance).bindPopup(`Point ${index + 1}`);
      });

      // Fit map to polygon bounds
      landMapInstance.fitBounds(landPolygon.getBounds(), { padding: [20, 20] });

      // Calculate area immediately
      const totalAreaM2 = polygonAreaM2(points);
      const mappedAreaDisplay = document.getElementById('mappedAreaDisplay');
      if (mappedAreaDisplay) {
        const areaHa = (totalAreaM2 / 10000).toFixed(3);
        const areaAcres = (totalAreaM2 * 0.000247105).toFixed(3);
        mappedAreaDisplay.textContent = `Total Area: ${areaHa} ha / ${areaAcres} acres`;
        mappedAreaDisplay.style.display = 'block';
      }

      // Reveal the division controls panel
      document.getElementById('divisionControls').style.display = 'block';
    });
  }

  // Wire up division buttons
  const divideBtn = document.getElementById('divideAreaBtn');
  if (divideBtn) divideBtn.addEventListener('click', divideLandArea);

  const clearBtn = document.getElementById('clearDivisionsBtn');
  if (clearBtn) clearBtn.addEventListener('click', clearDivisions);
}



// ===== BOOT =====
function init() {
  initTabs();
  initSliders();
  initSoilForm();
  initWaterForm();
  initPlantDoctor();
  initGeolocation();
  initLandMapping();
  renderWaterLog();
  renderWeeklyChart();
  console.log(`🌱 Smart AgriAI loaded — ${CROPS.length} crops available`);
}

document.addEventListener('DOMContentLoaded', init);

