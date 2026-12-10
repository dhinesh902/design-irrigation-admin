// Realistic mock data and bespoke SVG irrigation visual placeholders for Design Irrigation

const svgDataUrl = (bg1, bg2, accent, label, iconType = 'drip') => {
  const iconPaths = {
    drip: `<path d="M60 28 C60 28 38 56 38 72 C38 84 48 94 60 94 C72 94 82 84 82 72 C82 56 60 28 60 28 Z" fill="${accent}" opacity="0.92"/><path d="M52 70 C52 78 56 84 62 86" stroke="#ffffff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
    sprinkler: `<circle cx="60" cy="70" r="10" fill="${accent}"/><path d="M60 56 V32 M44 60 L26 42 M76 60 L94 42 M38 72 H22 M82 72 H98" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/><rect x="55" y="78" width="10" height="18" rx="3" fill="#ffffff" opacity="0.85"/>`,
    valve: `<rect x="28" y="58" width="64" height="18" rx="5" fill="#ffffff" opacity="0.9"/><rect x="52" y="42" width="16" height="18" rx="3" fill="${accent}"/><rect x="38" y="34" width="44" height="10" rx="5" fill="${accent}"/>`,
    filter: `<rect x="44" y="30" width="32" height="58" rx="8" fill="#ffffff" opacity="0.9"/><path d="M30 48 H44 M76 48 H90" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><line x1="52" y1="42" x2="68" y2="42" stroke="${bg1}" stroke-width="3"/><line x1="52" y1="54" x2="68" y2="54" stroke="${bg1}" stroke-width="3"/><line x1="52" y1="66" x2="68" y2="66" stroke="${bg1}" stroke-width="3"/>`,
    controller: `<rect x="34" y="28" width="52" height="66" rx="10" fill="#ffffff" opacity="0.95"/><rect x="42" y="36" width="36" height="22" rx="4" fill="${bg1}"/><circle cx="50" cy="72" r="5" fill="${accent}"/><circle cx="70" cy="72" r="5" fill="${bg2}"/>`,
    landscape: `<path d="M10 88 Q40 62 72 78 T115 68 L115 100 L10 100 Z" fill="${accent}" opacity="0.85"/><path d="M10 92 Q45 78 85 88 T115 84 L115 100 L10 100 Z" fill="#ffffff" opacity="0.25"/><circle cx="88" cy="34" r="11" fill="#fde047" opacity="0.9"/>`,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="18" fill="url(#g)"/>
    <circle cx="98" cy="24" r="24" fill="#ffffff" opacity="0.06"/>
    ${iconPaths[iconType] || iconPaths.drip}
    <text x="60" y="110" text-anchor="middle" font-family="Inter, sans-serif" font-size="9" font-weight="600" fill="#ffffff" opacity="0.85">${label}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const INITIAL_SETTINGS = {
  companyName: 'Design Irrigation Systems Pvt. Ltd.',
  tagline: 'Precision Water Solutions for Sustainable Agriculture & Landscapes',
  logoUrl: svgDataUrl('#14532D', '#0E3A20', '#B5E951', 'DESIGN IRRIGATION', 'drip'),
  email: 'info@designirrigation.com',
  supportEmail: 'support@designirrigation.com',
  phone: '+91 98422 74510',
  alternatePhone: '+91 422 248 9120',
  address: '48, Green Tech Industrial Park, Avinashi Road, Coimbatore, Tamil Nadu 641014',
  workingHours: 'Mon - Sat: 9:00 AM - 6:30 PM IST',
  facebook: 'https://facebook.com/designirrigation',
  instagram: 'https://instagram.com/designirrigation',
  linkedin: 'https://linkedin.com/company/design-irrigation',
  youtube: 'https://youtube.com/@designirrigation',
  seoTitle: 'Design Irrigation | Drip, Sprinkler & Smart Agricultural Irrigation Systems',
  seoDescription:
    'Leading manufacturer and turnkey installer of drip irrigation, micro sprinklers, rain guns, filtration units, and automated fertigation controllers.',
  seoKeywords:
    'drip irrigation, micro sprinklers, rain guns, smart irrigation controller, disc filters, agricultural water management',
};

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-1',
    name: 'Drip Irrigation Systems',
    description: 'High-precision inline & online drippers for orchards, row crops, and greenhouses.',
    image: svgDataUrl('#14532D', '#22A447', '#B5E951', 'DRIP SYSTEMS', 'drip'),
    status: 'Active',
    productCount: 14,
    createdAt: '2026-01-14',
  },
  {
    id: 'cat-2',
    name: 'Sprinkler & Rain Guns',
    description: 'Uniform coverage rotary sprinklers, impact heads, and heavy-duty field rain guns.',
    image: svgDataUrl('#0E3A20', '#166534', '#86EFAC', 'SPRINKLERS', 'sprinkler'),
    status: 'Active',
    productCount: 9,
    createdAt: '2026-02-02',
  },
  {
    id: 'cat-3',
    name: 'Filtration Units',
    description: 'Hydrocyclone sand separators, automatic screen filters, and disc filtration manifolds.',
    image: svgDataUrl('#1E3A2F', '#14532D', '#4ADE80', 'FILTRATION', 'filter'),
    status: 'Active',
    productCount: 8,
    createdAt: '2026-02-19',
  },
  {
    id: 'cat-4',
    name: 'Smart Controllers & Automation',
    description: 'IoT-enabled Wi-Fi & LoRaWAN irrigation timers, soil moisture sensors, and solenoid valves.',
    image: svgDataUrl('#14532D', '#15803D', '#B5E951', 'AUTOMATION', 'controller'),
    status: 'Active',
    productCount: 6,
    createdAt: '2026-03-08',
  },
  {
    id: 'cat-5',
    name: 'Valves & Pipe Fittings',
    description: 'Pressure-regulating valves, air release valves, PP compression fittings, and manifolds.',
    image: svgDataUrl('#0F2D1D', '#22A447', '#A3E635', 'VALVES', 'valve'),
    status: 'Active',
    productCount: 18,
    createdAt: '2026-03-22',
  },
  {
    id: 'cat-6',
    name: 'Landscape & Turf Irrigation',
    description: 'Pop-up gear-drive rotors and subsurface drip kits for golf courses, parks, and villas.',
    image: svgDataUrl('#166534', '#22A447', '#DCFCE7', 'LANDSCAPE', 'landscape'),
    status: 'Inactive',
    productCount: 5,
    createdAt: '2026-04-11',
  },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-101',
    name: 'AquaFlow PC Inline Dripper 16mm',
    categoryId: 'cat-1',
    categoryName: 'Drip Irrigation Systems',
    status: 'Active',
    image: svgDataUrl('#14532D', '#22A447', '#B5E951', 'PC DRIPPER 16MM', 'drip'),
    description:
      'Pressure-compensating cylindrical inline dripper designed for undulating terrains and long lateral runs with clog-resistant turbulent flow labyrinth.',
    specs: [
      { label: 'Pipe Diameter', value: '16 mm OD' },
      { label: 'Flow Rate', value: '2.0 LPH / 4.0 LPH' },
      { label: 'Operating Pressure', value: '0.8 – 3.5 Bar' },
      { label: 'UV Resistance', value: 'Carbon Black Stabilized' },
    ],
    features: [
      'Self-flushing silicone diaphragm',
      'Anti-siphon mechanism prevents soil suction',
      'Dual outlet port per emitter',
    ],
    seoTitle: 'AquaFlow PC Inline Dripper 16mm | Design Irrigation',
    seoDescription: 'Pressure-compensating 16mm drip lateral for uniform crop watering on sloped farmland.',
    createdAt: '2026-11-28',
  },
  {
    id: 'prod-102',
    name: 'TitanPro 40m Impact Rain Gun',
    categoryId: 'cat-2',
    categoryName: 'Sprinkler & Rain Guns',
    status: 'Active',
    image: svgDataUrl('#0E3A20', '#15803D', '#A3E635', 'TITANPRO GUN', 'sprinkler'),
    description:
      'Heavy-duty gear-driven aluminum rain gun engineered for sugarcane, maize, pasturelands, and dust suppression.',
    specs: [
      { label: 'Throw Radius', value: '32 – 44 Meters' },
      { label: 'Inlet Connection', value: '2" BSP Female' },
      { label: 'Discharge', value: '14 – 36 m³/hr' },
      { label: 'Trajectory Angle', value: '24° Adjustable' },
    ],
    features: [
      'Full and part-circle arc adjustment (20° to 360°)',
      'Interchangeable 12mm–20mm nozzles included',
      'Corrosion-resistant anodized body',
    ],
    seoTitle: 'TitanPro 40m Impact Rain Gun | Design Irrigation',
    seoDescription: 'High-throw agricultural rain gun for large field crop irrigation.',
    createdAt: '2026-11-25',
  },
  {
    id: 'prod-103',
    name: 'HydroClean Twin Disc Filter 3"',
    categoryId: 'cat-3',
    categoryName: 'Filtration Units',
    status: 'Active',
    image: svgDataUrl('#14532D', '#1E3A2F', '#4ADE80', 'DISC FILTER 3"', 'filter'),
    description:
      'High-capacity grooved polypropylene disc filter assembly with automatic backwash compatibility for river and borewell water.',
    specs: [
      { label: 'Nominal Flow', value: '50 m³/hr' },
      { label: 'Filtration Grade', value: '130 Micron / 120 Mesh' },
      { label: 'Max Pressure', value: '8.0 Bar' },
      { label: 'Port Size', value: '3" Flanged / Victaulic' },
    ],
    features: [
      'Deep-bed 3D disc trapping removes algae & silt',
      'Tool-free stainless steel clamp opening',
      'Integrated differential pressure gauge ports',
    ],
    seoTitle: 'HydroClean Twin Disc Filter 3 Inch | Design Irrigation',
    seoDescription: 'Industrial-grade disc filtration unit for drip and micro-irrigation systems.',
    createdAt: '2026-11-21',
  },
  {
    id: 'prod-104',
    name: 'SmartGrow 12-Zone WiFi Controller',
    categoryId: 'cat-4',
    categoryName: 'Smart Controllers & Automation',
    status: 'Active',
    image: svgDataUrl('#0E3A20', '#22A447', '#B5E951', 'SMARTGROW 12Z', 'controller'),
    description:
      'Weather-adaptive 12-station smart irrigation controller with mobile app scheduling, rain-skip automation, and master valve pump start relay.',
    specs: [
      { label: 'Stations', value: '12 Independent Zones' },
      { label: 'Connectivity', value: '2.4GHz Wi-Fi + Bluetooth' },
      { label: 'Enclosure', value: 'IP65 Weatherproof' },
      { label: 'Input / Output', value: '230V AC / 24V AC Solenoid' },
    ],
    features: [
      'Local weather forecast rain-delay synchronization',
      'Flow meter anomaly & pipe burst alerts',
      'Fertigation injector pulse scheduling',
    ],
    seoTitle: 'SmartGrow 12-Zone WiFi Irrigation Controller',
    seoDescription: 'Automate farm and landscape watering schedules from your smartphone.',
    createdAt: '2026-11-18',
  },
  {
    id: 'prod-105',
    name: 'DuraSeal Air Release Valve 1"',
    categoryId: 'cat-5',
    categoryName: 'Valves & Pipe Fittings',
    status: 'Active',
    image: svgDataUrl('#14532D', '#166534', '#86EFAC', 'AIR VALVE 1"', 'valve'),
    description:
      'Double-acting kinetic and automatic air release valve protecting HDPE & PVC mainlines from vacuum collapse and air pockets.',
    specs: [
      { label: 'Connection', value: '1" Male BSP' },
      { label: 'Body Material', value: 'Glass-Reinforced Nylon' },
      { label: 'Working Pressure', value: '0.2 – 10 Bar' },
    ],
    features: [
      'Zero-drip sealing at low head pressures',
      'UV-stabilized non-corrosive float',
      'Compact upright installation',
    ],
    seoTitle: 'DuraSeal Air Release Valve 1 Inch | Design Irrigation',
    seoDescription: 'Prevent water hammer and pipeline vacuum damage with DuraSeal air valves.',
    createdAt: '2026-11-12',
  },
  {
    id: 'prod-106',
    name: 'TurfMaster Pop-Up Gear Rotor',
    categoryId: 'cat-6',
    categoryName: 'Landscape & Turf Irrigation',
    status: 'Inactive',
    image: svgDataUrl('#166534', '#22A447', '#D9F99D', 'TURFMASTER 4"', 'landscape'),
    description:
      'Quiet water-lubricated pop-up rotor sprinkler for sports grounds, lawns, and commercial green belts.',
    specs: [
      { label: 'Pop-Up Height', value: '100 mm (4 Inch)' },
      { label: 'Radius', value: '7.5 – 14.5 Meters' },
      { label: 'Arc Range', value: '40° – 360°' },
    ],
    features: [
      'Heavy-duty stainless steel retraction spring',
      'Built-in check valve prevents low-head drainage',
      'Top-adjustable arc with status indicator',
    ],
    seoTitle: 'TurfMaster Pop-Up Gear Rotor | Design Irrigation',
    seoDescription: 'Precision landscape gear-driven pop-up rotor for lawns and parks.',
    createdAt: '2026-10-29',
  },
];

export const INITIAL_GALLERY = [
  {
    id: 'gal-1',
    title: '40-Acre Mango Orchard Drip Installation',
    description: 'Sub-main HDPE header network with dual inline 16mm driplines in Salem district.',
    categoryId: 'cat-1',
    categoryName: 'Drip Irrigation Systems',
    image: svgDataUrl('#14532D', '#22A447', '#B5E951', 'ORCHARD PROJECT', 'drip'),
    uploadedAt: '2026-12-01',
  },
  {
    id: 'gal-2',
    title: 'Sugarcane Rain Gun Coverage Trial',
    description: 'High-pressure TitanPro rain gun operating at 4.5 bar covering 38m radius.',
    categoryId: 'cat-2',
    categoryName: 'Sprinkler & Rain Guns',
    image: svgDataUrl('#0E3A20', '#15803D', '#A3E635', 'FIELD RAIN GUN', 'sprinkler'),
    uploadedAt: '2026-11-26',
  },
  {
    id: 'gal-3',
    title: 'Automated Twin-Disc Filtration Skid',
    description: '3-inch HydroClean manifold with motorized backwash controller at Green Valley Estates.',
    categoryId: 'cat-3',
    categoryName: 'Filtration Units',
    image: svgDataUrl('#1E3A2F', '#14532D', '#4ADE80', 'FILTRATION SKID', 'filter'),
    uploadedAt: '2026-11-20',
  },
  {
    id: 'gal-4',
    title: 'Polyhouse IoT Fertigation Panel',
    description: '12-zone SmartGrow Wi-Fi automation cabinet wired with EC/pH dosing pumps.',
    categoryId: 'cat-4',
    categoryName: 'Smart Controllers & Automation',
    image: svgDataUrl('#0F2D1D', '#22A447', '#B5E951', 'IOT FERTIGATION', 'controller'),
    uploadedAt: '2026-11-14',
  },
  {
    id: 'gal-5',
    title: 'Corporate Campus Turf Pop-Up Layout',
    description: 'Evening test run of TurfMaster gear rotors across 4 acres of landscaped lawn.',
    categoryId: 'cat-6',
    categoryName: 'Landscape & Turf Irrigation',
    image: svgDataUrl('#166534', '#22A447', '#DCFCE7', 'CAMPUS LANDSCAPE', 'landscape'),
    uploadedAt: '2026-11-05',
  },
  {
    id: 'gal-6',
    title: 'Mainline Manifold & Pressure Control',
    description: 'Heavy-duty manifold assembly featuring DuraSeal air release & pressure relief valves.',
    categoryId: 'cat-5',
    categoryName: 'Valves & Pipe Fittings',
    image: svgDataUrl('#14532D', '#0E3A20', '#86EFAC', 'VALVE MANIFOLD', 'valve'),
    uploadedAt: '2026-10-28',
  },
];

export const INITIAL_VIDEOS = [
  {
    id: 'vid-1',
    customerName: 'Rajeshwar Naidu',
    company: 'Managing Director, GreenHorizon Agro Farms',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    thumbnail: svgDataUrl('#14532D', '#22A447', '#B5E951', '42% WATER SAVED', 'drip'),
    description:
      'Switching 65 acres of banana and pomegranate plantation to Design Irrigation PC drip lines reduced our water pumping hours by 42% and boosted uniform fruit sizing.',
    createdAt: '2026-11-29',
  },
  {
    id: 'vid-2',
    customerName: 'Ananya Deshmukh',
    company: 'Chief Horticulturist, Sahyadri Vineyards',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: svgDataUrl('#0E3A20', '#166534', '#86EFAC', 'SMART AUTOMATION', 'controller'),
    description:
      'The SmartGrow 12-Zone Wi-Fi controller lets our agronomists schedule pulse irrigation straight from their phones with automatic rain skip.',
    createdAt: '2026-11-16',
  },
  {
    id: 'vid-3',
    customerName: 'Vikramjit Gill',
    company: 'Operations Head, Punjab Cotton & Cane Co-op',
    videoUrl: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
    thumbnail: svgDataUrl('#1E3A2F', '#22A447', '#A3E635', 'TITANPRO FIELD TEST', 'sprinkler'),
    description:
      'We deployed 18 TitanPro rain guns across our cooperative fields. Even distribution in windy conditions and zero gearbox downtime over two seasons.',
    createdAt: '2026-10-30',
  },
];

export const INITIAL_ENQUIRIES = [
  {
    id: 'enq-501',
    name: 'Karthik Subramanian',
    email: 'karthik.s@kaverifarms.in',
    phone: '+91 98401 22319',
    subject: 'Quotation for 25-Acre Coconut & Banana Drip Layout',
    message:
      'Looking for a complete turnkey BOQ including 16mm inline laterals, twin disc filter 3", and venturi fertigation assembly for our Pollachi farm.',
    status: 'New',
    date: '2026-12-10',
  },
  {
    id: 'enq-502',
    name: 'Meera Krishnan',
    email: 'meera@emeraldlandscapes.co',
    phone: '+91 99002 51840',
    subject: 'Bulk Order — TurfMaster Pop-Up Rotors & Smart Controllers',
    message:
      'We are developing a 12-acre resort property in Coorg and need pricing for 140 pop-up gear rotors and 4 Wi-Fi 12-zone controllers.',
    status: 'In Progress',
    date: '2026-12-09',
  },
  {
    id: 'enq-503',
    name: 'Suresh Patel',
    email: 'spatel@gujaratagro.com',
    phone: '+91 97250 88412',
    subject: 'Dealership Enquiry for Saurashtra Region',
    message:
      'Interested in becoming an authorized distributor for Design Irrigation drip lines and TitanPro rain guns across Rajkot and Jamnagar districts.',
    status: 'New',
    date: '2026-12-08',
  },
  {
    id: 'enq-504',
    name: 'Dr. Arvind Menon',
    email: 'arvind.menon@agrotechuniv.edu',
    phone: '+91 94471 63095',
    subject: 'Automated Polyhouse Micro-Sprinkler Demonstration Unit',
    message:
      'Requesting technical datasheets and academic institutional pricing for a 2,000 sq.m climate-controlled research greenhouse.',
    status: 'Completed',
    date: '2026-12-05',
  },
  {
    id: 'enq-505',
    name: 'Priya Nair',
    email: 'priya@malabarestates.in',
    phone: '+91 98954 11207',
    subject: 'Replacement Discs for HydroClean 3" Filter',
    message:
      'Need 4 sets of 130-micron replacement disc cartridges and O-ring seal kits delivered to Wayanad.',
    status: 'Completed',
    date: '2026-12-02',
  },
  {
    id: 'enq-506',
    name: 'Harish Gowda',
    email: 'harish.g@deccanorchards.com',
    phone: '+91 96118 40922',
    subject: 'Soil Moisture Sensor Compatibility Check',
    message:
      'Can the SmartGrow 12-Zone controller integrate with 4-20mA analog tensiometers already installed at our vineyard?',
    status: 'In Progress',
    date: '2026-11-29',
  },
];

// Monthly performance series for the Dashboard bar chart (matches reference image aesthetic)
export const MONTHLY_PRODUCTION_DATA = [
  { month: 'JAN', current: 42, previous: 28 },
  { month: 'FEB', current: 54, previous: 36 },
  { month: 'MAR', current: 68, previous: 48 },
  { month: 'APR', current: 86, previous: 59 },
  { month: 'MAY', current: 94, previous: 62 },
  { month: 'JUN', current: 76, previous: 51 },
  { month: 'JUL', current: 88, previous: 69 },
  { month: 'AUG', current: 112, previous: 84 },
  { month: 'SEP', current: 82, previous: 54 },
  { month: 'OCT', current: 64, previous: 41 },
  { month: 'NOV', current: 58, previous: 35 },
  { month: 'DEC', current: 78, previous: 52 },
];
