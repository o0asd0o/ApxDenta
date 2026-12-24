import type {
  PeripheralCategory,
  PeripheralUnitLifecycleStatus,
} from '../prisma/out/enums';

export type PeripheralSetFixture = {
  name: string;
  description: string;
};

export type PeripheralUnitFixture = {
  identifier: string;
  serialNumber: string;
  barcode: string;
  lifecycleStatus: PeripheralUnitLifecycleStatus;
  assignedSetName: string | null;
};

export type PeripheralFixture = {
  name: string;
  category: PeripheralCategory;
  sku: string;
  barcode: string;
  series: string;
  description: string;
  tags: string;
  weight: number;
  price: number;
  vendorShortName: string;
  purchasedMonthsAgo: number;
  invoicePrefix: string;
  units: PeripheralUnitFixture[];
};

export const PERIPHERAL_SET_FIXTURES: PeripheralSetFixture[] = [
  {
    name: 'Operatory 1 — General & Restorative',
    description:
      'Primary restorative treatment suite outfitted with A-dec delivery unit, ultrasonic scaling, LED curing, and chairside digital radiography.',
  },
  {
    name: 'Operatory 2 — Hygiene & Esthetics',
    description:
      'Prophylaxis, teeth whitening, and digital smile design bay featuring 3D intraoral scanning and ergonomic patient chair.',
  },
  {
    name: 'Operatory 3 — Endodontics & Prosthodontics',
    description:
      'Dedicated root canal and crown/bridge suite equipped with rotary endo motor, apex localization, and digital RVG sensor.',
  },
  {
    name: 'Surgical Suite A — Oral Surgery & Implants',
    description:
      'Aseptic surgical suite for impacted third molar odontectomy and titanium implant placement with surgical motor, suction, and vital monitoring.',
  },
];

export const PERIPHERAL_FIXTURES: PeripheralFixture[] = [
  {
    name: 'A-dec 300 Dental Delivery Chair Unit',
    category: 'MAIN_EQUIPMENT',
    sku: 'EQP-ADEC-300',
    barcode: '880910030001',
    series: 'A-dec 300 Series',
    description:
      'Ergonomic hydraulic dental patient chair with continental delivery system, LED operatory light, and integrated cuspidor.',
    tags: 'chair,operatory,delivery-unit,a-dec',
    weight: 145,
    price: 485000,
    vendorShortName: 'ALPHADENT',
    purchasedMonthsAgo: 18,
    invoicePrefix: 'AD-EQP',
    units: [
      {
        identifier: 'ADEC300-OP1',
        serialNumber: 'SN-AD300-24011',
        barcode: '8809100300011',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 1 — General & Restorative',
      },
      {
        identifier: 'ADEC300-OP2',
        serialNumber: 'SN-AD300-24012',
        barcode: '8809100300012',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 2 — Hygiene & Esthetics',
      },
      {
        identifier: 'ADEC300-OP3',
        serialNumber: 'SN-AD300-24013',
        barcode: '8809100300013',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 3 — Endodontics & Prosthodontics',
      },
    ],
  },
  {
    name: 'Planmeca Compact i3 Surgical Dental Chair',
    category: 'MAIN_EQUIPMENT',
    sku: 'EQP-PLAN-I3',
    barcode: '880910030002',
    series: 'Compact i3',
    description:
      'Compact ambidextrous surgical dental unit with smooth-surface infection control upholstery and brushless micromotor support.',
    tags: 'chair,surgical,implant,planmeca',
    weight: 158,
    price: 890000,
    vendorShortName: 'ALPHADENT',
    purchasedMonthsAgo: 14,
    invoicePrefix: 'AD-SURG',
    units: [
      {
        identifier: 'PLANI3-SURGA',
        serialNumber: 'SN-PI3-25004',
        barcode: '8809100300021',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Surgical Suite A — Oral Surgery & Implants',
      },
    ],
  },
  {
    name: 'NSK Ti-Max Z95L Fiber-Optic High-Speed Handpiece',
    category: 'MAIN_EQUIPMENT',
    sku: 'EQP-NSK-Z95L',
    barcode: '880910030003',
    series: 'Ti-Max Z Series',
    description:
      'Titanium-body 1:5 increasing contra-angle optic handpiece with microfilter, cellular glass optics, and anti-retraction valve.',
    tags: 'handpiece,high-speed,optic,nsk',
    weight: 0.09,
    price: 38500,
    vendorShortName: 'RESMILE',
    purchasedMonthsAgo: 9,
    invoicePrefix: 'RS-HP',
    units: [
      {
        identifier: 'NSKZ95L-01',
        serialNumber: 'SN-Z95L-88101',
        barcode: '8809100300031',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 1 — General & Restorative',
      },
      {
        identifier: 'NSKZ95L-02',
        serialNumber: 'SN-Z95L-88102',
        barcode: '8809100300032',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 2 — Hygiene & Esthetics',
      },
      {
        identifier: 'NSKZ95L-03',
        serialNumber: 'SN-Z95L-88103',
        barcode: '8809100300033',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 3 — Endodontics & Prosthodontics',
      },
      {
        identifier: 'NSKZ95L-04',
        serialNumber: 'SN-Z95L-88104',
        barcode: '8809100300034',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Surgical Suite A — Oral Surgery & Implants',
      },
      {
        identifier: 'NSKZ95L-SPARE',
        serialNumber: 'SN-Z95L-88105',
        barcode: '8809100300035',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: null,
      },
    ],
  },
  {
    name: 'Woodpecker UDS-N2 LED Built-In Ultrasonic Scaler',
    category: 'MAIN_EQUIPMENT',
    sku: 'EQP-WP-UDSN2',
    barcode: '880910030004',
    series: 'UDS Piezo Series',
    description:
      'Detachable autoclavable LED piezoelectric ultrasonic scaler supporting scaling, periodontal, and endodontic modes.',
    tags: 'scaler,ultrasonic,hygiene,woodpecker',
    weight: 0.65,
    price: 16500,
    vendorShortName: 'RESMILE',
    purchasedMonthsAgo: 11,
    invoicePrefix: 'RS-SCAL',
    units: [
      {
        identifier: 'UDSN2-OP1',
        serialNumber: 'SN-UDSN2-4011',
        barcode: '8809100300041',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 1 — General & Restorative',
      },
      {
        identifier: 'UDSN2-OP2',
        serialNumber: 'SN-UDSN2-4012',
        barcode: '8809100300042',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 2 — Hygiene & Esthetics',
      },
      {
        identifier: 'UDSN2-OP3',
        serialNumber: 'SN-UDSN2-4013',
        barcode: '8809100300043',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 3 — Endodontics & Prosthodontics',
      },
    ],
  },
  {
    name: 'Woodpecker Endo Radar Plus Motor w/ Apex Locator',
    category: 'MAIN_EQUIPMENT',
    sku: 'EQP-WP-ENDOPLUS',
    barcode: '880910030005',
    series: 'Endo Radar Plus',
    description:
      '2-in-1 cordless brushless endodontic motor with integrated apex locator, reciprocating mode, and 16:1 mini contra-angle.',
    tags: 'endodontics,rotary,apex-locator,woodpecker',
    weight: 0.48,
    price: 32000,
    vendorShortName: 'RESMILE',
    purchasedMonthsAgo: 7,
    invoicePrefix: 'RS-ENDO',
    units: [
      {
        identifier: 'ENDOPLUS-OP3',
        serialNumber: 'SN-ERP-9021',
        barcode: '8809100300051',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 3 — Endodontics & Prosthodontics',
      },
      {
        identifier: 'ENDOPLUS-SPARE',
        serialNumber: 'SN-ERP-9022',
        barcode: '8809100300052',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: null,
      },
    ],
  },
  {
    name: 'W&H Implantmed Plus Surgical Motor System',
    category: 'MAIN_EQUIPMENT',
    sku: 'EQP-WH-IMPPLUS',
    barcode: '880910030006',
    series: 'Implantmed Plus',
    description:
      'High-torque implantology and oral surgery motor with sterile saline irrigation pump, wireless foot control, and torque monitoring.',
    tags: 'implant,surgery,motor,wh',
    weight: 3.5,
    price: 185000,
    vendorShortName: 'ALPHADENT',
    purchasedMonthsAgo: 12,
    invoicePrefix: 'AD-IMP',
    units: [
      {
        identifier: 'IMPPLUS-SURGA',
        serialNumber: 'SN-WHIMP-3301',
        barcode: '8809100300061',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Surgical Suite A — Oral Surgery & Implants',
      },
    ],
  },
  {
    name: '3M Elipar DeepCure-L Wireless LED Curing Light',
    category: 'SUPPORT_EQUIPMENT',
    sku: 'EQP-3M-ELIPAR',
    barcode: '880910030007',
    series: 'Elipar DeepCure',
    description:
      'Cordless 1,470 mW/cm2 broad-beam LED polymerization unit delivering uniform deep cure for posterior composites.',
    tags: 'curing-light,led,restorative,3m',
    weight: 0.25,
    price: 34000,
    vendorShortName: 'RESMILE',
    purchasedMonthsAgo: 10,
    invoicePrefix: 'RS-LED',
    units: [
      {
        identifier: 'ELIPAR-OP1',
        serialNumber: 'SN-ELP-6101',
        barcode: '8809100300071',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 1 — General & Restorative',
      },
      {
        identifier: 'ELIPAR-OP2',
        serialNumber: 'SN-ELP-6102',
        barcode: '8809100300072',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 2 — Hygiene & Esthetics',
      },
      {
        identifier: 'ELIPAR-OP3',
        serialNumber: 'SN-ELP-6103',
        barcode: '8809100300073',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 3 — Endodontics & Prosthodontics',
      },
      {
        identifier: 'ELIPAR-SPARE',
        serialNumber: 'SN-ELP-6104',
        barcode: '8809100300074',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: null,
      },
    ],
  },
  {
    name: 'Tuttnauer Elara 11D Class B Vacuum Autoclave (28L)',
    category: 'SUPPORT_EQUIPMENT',
    sku: 'EQP-TUTT-11D',
    barcode: '880910030008',
    series: 'Elara Class B',
    description:
      'Hospital-grade 28-liter fractionated pre-vacuum Class B steam sterilizer for wrapped handpieces and surgical cassettes.',
    tags: 'sterilization,autoclave,class-b,tuttnauer',
    weight: 56,
    price: 285000,
    vendorShortName: 'STERILCARE',
    purchasedMonthsAgo: 16,
    invoicePrefix: 'SC-AUTO',
    units: [
      {
        identifier: 'ELARA11D-STERIL1',
        serialNumber: 'SN-EL11D-7721',
        barcode: '8809100300081',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: null,
      },
    ],
  },
  {
    name: 'Cattani Turbo-Smart A Dental Vacuum Suction System',
    category: 'SUPPORT_EQUIPMENT',
    sku: 'EQP-CAT-TSMARTA',
    barcode: '880910030009',
    series: 'Turbo-Smart',
    description:
      'Inverter-driven hydro-cyclone high-volume dental suction system with automatic amalgam separation and low-noise housing.',
    tags: 'suction,vacuum,surgical,cattani',
    weight: 38,
    price: 145000,
    vendorShortName: 'STERILCARE',
    purchasedMonthsAgo: 14,
    invoicePrefix: 'SC-VAC',
    units: [
      {
        identifier: 'TSMARTA-SURGA',
        serialNumber: 'SN-CAT-5109',
        barcode: '8809100300091',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Surgical Suite A — Oral Surgery & Implants',
      },
    ],
  },
  {
    name: 'Durr Dental Tornado 2 Oil-Free Air Compressor (20L)',
    category: 'SUPPORT_EQUIPMENT',
    sku: 'EQP-DURR-TORN2',
    barcode: '880910030010',
    series: 'Tornado Oil-Free',
    description:
      'Hygienic oil-free, dry dental air compressor with membrane drying unit and antibacterial internal tank coating.',
    tags: 'compressor,oil-free,utility,durr',
    weight: 34,
    price: 98000,
    vendorShortName: 'ALPHADENT',
    purchasedMonthsAgo: 18,
    invoicePrefix: 'AD-COMP',
    units: [
      {
        identifier: 'TORN2-UTIL1',
        serialNumber: 'SN-DURR-2041',
        barcode: '8809100300101',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: null,
      },
    ],
  },
  {
    name: 'Woodpecker AiRay Portable Intraoral X-Ray Unit',
    category: 'DIAGNOSTIC_EQUIPMENT',
    sku: 'EQP-WP-AIRAY',
    barcode: '880910030011',
    series: 'AiRay Portable',
    description:
      'High-frequency 70kV portable intraoral X-ray generator with 0.4mm focal spot and double-lead scatter shielding.',
    tags: 'xray,radiography,portable,diagnostic',
    weight: 2.4,
    price: 115000,
    vendorShortName: 'MDDS',
    purchasedMonthsAgo: 8,
    invoicePrefix: 'MD-XRAY',
    units: [
      {
        identifier: 'AIRAY-OP1',
        serialNumber: 'SN-AIR-3091',
        barcode: '8809100300111',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 1 — General & Restorative',
      },
      {
        identifier: 'AIRAY-SURGA',
        serialNumber: 'SN-AIR-3092',
        barcode: '8809100300112',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Surgical Suite A — Oral Surgery & Implants',
      },
    ],
  },
  {
    name: 'Carestream RVG 5200 Digital Intraoral Sensor (Size 2)',
    category: 'DIAGNOSTIC_EQUIPMENT',
    sku: 'EQP-CS-RVG5200',
    barcode: '880910030012',
    series: 'RVG 5200',
    description:
      'High-resolution CMOS digital intraoral radiography sensor (16 lp/mm) with IP68 waterproof casing and direct USB imaging.',
    tags: 'rvg,sensor,digital-xray,carestream',
    weight: 0.22,
    price: 92000,
    vendorShortName: 'MDDS',
    purchasedMonthsAgo: 8,
    invoicePrefix: 'MD-RVG',
    units: [
      {
        identifier: 'RVG5200-OP1',
        serialNumber: 'SN-CS52-1801',
        barcode: '8809100300121',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 1 — General & Restorative',
      },
      {
        identifier: 'RVG5200-OP3',
        serialNumber: 'SN-CS52-1802',
        barcode: '8809100300122',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 3 — Endodontics & Prosthodontics',
      },
    ],
  },
  {
    name: 'Medit i700 Wireless 3D Intraoral Scanner',
    category: 'DIAGNOSTIC_EQUIPMENT',
    sku: 'EQP-MEDIT-I700W',
    barcode: '880910030013',
    series: 'Medit i700 Wireless',
    description:
      'High-speed cordless 3D optical intraoral scanner with UV-C LED disinfection for veneers, crowns, and clear aligner workflows.',
    tags: 'scanner,3d,cad-cam,medit',
    weight: 0.33,
    price: 980000,
    vendorShortName: 'MDDS',
    purchasedMonthsAgo: 5,
    invoicePrefix: 'MD-SCAN',
    units: [
      {
        identifier: 'MEDITI700-OP2',
        serialNumber: 'SN-MI7W-5501',
        barcode: '8809100300131',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Operatory 2 — Hygiene & Esthetics',
      },
    ],
  },
  {
    name: 'Mindray ePM 10 Patient Vital Signs Monitor',
    category: 'DIAGNOSTIC_EQUIPMENT',
    sku: 'EQP-MIND-EPM10',
    barcode: '880910030014',
    series: 'ePM Series',
    description:
      '10.1-inch multi-parameter surgical monitor tracking NIBP, SpO2, ECG, and pulse rate during sedated oral surgery.',
    tags: 'monitor,vitals,surgical,mindray',
    weight: 4.2,
    price: 125000,
    vendorShortName: 'ALPHADENT',
    purchasedMonthsAgo: 12,
    invoicePrefix: 'AD-MON',
    units: [
      {
        identifier: 'EPM10-SURGA',
        serialNumber: 'SN-MR10-4421',
        barcode: '8809100300141',
        lifecycleStatus: 'ACTIVE',
        assignedSetName: 'Surgical Suite A — Oral Surgery & Implants',
      },
    ],
  },
  {
    name: 'Woodpecker Dpex V Digital Apex Locator',
    category: 'DIAGNOSTIC_EQUIPMENT',
    sku: 'EQP-WP-DPEXV',
    barcode: '880910030015',
    series: 'Dpex V',
    description:
      'Standalone multi-frequency digital root canal apex locator with anti-interference calibration, staged for Operatory 1 expansion.',
    tags: 'apex-locator,endodontics,diagnostic,woodpecker',
    weight: 0.38,
    price: 14500,
    vendorShortName: 'RESMILE',
    purchasedMonthsAgo: 1,
    invoicePrefix: 'RS-APEX',
    units: [
      {
        identifier: 'DPEXV-STAGING1',
        serialNumber: 'SN-DPXV-1102',
        barcode: '8809100300151',
        lifecycleStatus: 'DRAFT',
        assignedSetName: null,
      },
    ],
  },
];
