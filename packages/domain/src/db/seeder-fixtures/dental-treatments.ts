import type {
  GracePeriodUnit,
  TreatmentCategory,
  TreatmentStatus,
  TreatmentVisitType,
} from '../prisma/out/enums';

export type MedicalComponentFixture = {
  name: string;
  price: number;
};

export type TreatmentComponentLinkFixture = {
  componentName: string;
  quantity: number;
  free: boolean;
  freeUpTo: number | null;
};

export type TreatmentVisitPlanFixture = {
  sequence: number;
  visitTreatmentName: string;
  gracePeriod: number | null;
  gracePeriodUnit: GracePeriodUnit | null;
};

export type TreatmentFixture = {
  name: string;
  category: TreatmentCategory;
  description: string;
  visitType: TreatmentVisitType;
  duration: number;
  pricePerDuration: number;
  status: TreatmentStatus;
  unit: string;
  compatibleSetNames: string[];
  components: TreatmentComponentLinkFixture[];
  visits?: TreatmentVisitPlanFixture[];
};

export const MEDICAL_COMPONENT_FIXTURES: MedicalComponentFixture[] = [
  {
    name: 'Lidocaine HCl 2% w/ Epinephrine 1:100,000 Carpule (1.8mL)',
    price: 45,
  },
  { name: 'Articaine HCl 4% w/ Epinephrine (Septanest) Carpule', price: 85 },
  { name: 'Benzocaine 20% Topical Anesthetic Gel (Dose)', price: 60 },
  { name: '3M Filtek Z250 XT Composite Resin (Per Dose)', price: 350 },
  { name: 'Flowable Composite Resin (Per Syringe Dose)', price: 240 },
  { name: 'Ketac Molar Glass Ionomer Cement (Per Mix)', price: 280 },
  { name: '3M Single Bond Universal Adhesive', price: 220 },
  { name: 'Phosphoric Acid 37% Etchant Gel', price: 80 },
  { name: 'ProTaper Gold Rotary NiTi File Kit', price: 650 },
  { name: 'Gutta-Percha Tapered Obturation Points', price: 180 },
  { name: 'AH Plus Root Canal Sealer Paste', price: 320 },
  { name: 'Sodium Hypochlorite 2.5% Endodontic Irrigant', price: 90 },
  { name: 'EDTA 17% Chelating Solution', price: 120 },
  { name: 'Calcium Hydroxide Intracanal Dressing', price: 240 },
  { name: 'Fluoride Varnish 5% NaF (Single Unit Dose)', price: 250 },
  { name: 'Prophylaxis Polishing Paste & Disposable Cup', price: 120 },
  { name: 'Pit and Fissure Light-Cure Sealant', price: 300 },
  { name: 'Chlorhexidine Gluconate 0.12% Pre-Op Rinse', price: 65 },
  { name: 'Absorbable Vicryl 4-0 Surgical Suture', price: 380 },
  { name: 'Gelatamp Hemostatic Gelatin Sponge', price: 260 },
  { name: 'Sterile Surgical Gauze & Irrigation Pack', price: 140 },
  { name: 'Synthetic Bone Graft Granules (0.5g)', price: 3200 },
  { name: 'Resorbable Collagen Barrier Membrane', price: 2800 },
  { name: 'Polyvinyl Siloxane (PVS) Impression Material', price: 450 },
  { name: '3M RelyX U200 Self-Adhesive Resin Cement', price: 420 },
  { name: 'Opalescence Boost 40% Whitening Gel Kit', price: 2400 },
  { name: 'OpalDam Gingival Barrier Resin', price: 380 },
  { name: 'Stainless Steel Orthodontic Bracket Set', price: 1800 },
  { name: 'Nickel-Titanium (NiTi) Orthodontic Archwire', price: 350 },
  { name: 'Elastomeric Ligature Ties & O-Rings Pack', price: 150 },
];

const GENERAL_SETS = [
  'Operatory 1 — General & Restorative',
  'Operatory 2 — Hygiene & Esthetics',
  'Operatory 3 — Endodontics & Prosthodontics',
];

const ALL_SETS = [
  ...GENERAL_SETS,
  'Surgical Suite A — Oral Surgery & Implants',
];

const HYGIENE_AND_ESTHETIC_SETS = [
  'Operatory 1 — General & Restorative',
  'Operatory 2 — Hygiene & Esthetics',
];

const ENDO_AND_PROSTHO_SETS = [
  'Operatory 1 — General & Restorative',
  'Operatory 3 — Endodontics & Prosthodontics',
];

const SURGICAL_SETS = ['Surgical Suite A — Oral Surgery & Implants'];

export const TREATMENT_FIXTURES: TreatmentFixture[] = [
  {
    name: 'Comprehensive Oral Examination & Digital Radiograph',
    category: 'MEDICAL_SERVICE',
    description:
      'Complete periodontal charting, caries assessment, bite evaluation, and digital periapical X-ray diagnostics.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 800,
    status: 'FINALIZED',
    unit: 'PER_SESSION',
    compatibleSetNames: ALL_SETS,
    components: [
      {
        componentName: 'Chlorhexidine Gluconate 0.12% Pre-Op Rinse',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
    ],
  },
  {
    name: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
    category: 'MEDICAL_SERVICE',
    description:
      'Routine ultrasonic calculus removal, stain polishing, and interdental flossing to prevent gingivitis.',
    visitType: 'SINGLE_VISIT',
    duration: 1,
    pricePerDuration: 1500,
    status: 'FINALIZED',
    unit: 'PER_SESSION',
    compatibleSetNames: GENERAL_SETS,
    components: [
      {
        componentName: 'Chlorhexidine Gluconate 0.12% Pre-Op Rinse',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
      {
        componentName: 'Prophylaxis Polishing Paste & Disposable Cup',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Topical Fluoride Varnish Application',
    category: 'MEDICAL_SERVICE',
    description:
      'Concentrated 5% sodium fluoride varnish painted onto enamel surfaces to remineralize early decay and reduce sensitivity.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 900,
    status: 'FINALIZED',
    unit: 'PER_ARCH',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Fluoride Varnish 5% NaF (Single Unit Dose)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Pit and Fissure Sealant',
    category: 'MEDICAL_SERVICE',
    description:
      'Protective resin barrier bonded into deep molar grooves to block plaque and prevent occlusal cavities.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 1200,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Phosphoric Acid 37% Etchant Gel',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Pit and Fissure Light-Cure Sealant',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Light-Cure Composite Restoration (Filling)',
    category: 'MEDICAL_SERVICE',
    description:
      'Tooth-colored nanohybrid composite resin restoration for carious lesions or chipped enamel surfaces.',
    visitType: 'SINGLE_VISIT',
    duration: 1,
    pricePerDuration: 1800,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: GENERAL_SETS,
    components: [
      {
        componentName:
          'Lidocaine HCl 2% w/ Epinephrine 1:100,000 Carpule (1.8mL)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Phosphoric Acid 37% Etchant Gel',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M Single Bond Universal Adhesive',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M Filtek Z250 XT Composite Resin (Per Dose)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Glass Ionomer Restoration',
    category: 'MEDICAL_SERVICE',
    description:
      'Fluoride-releasing glass ionomer filling ideal for cervical lesions, primary teeth, and interim restorations.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 1200,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: GENERAL_SETS,
    components: [
      {
        componentName: 'Ketac Molar Glass Ionomer Cement (Per Mix)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Simple Tooth Extraction',
    category: 'MEDICAL_SERVICE',
    description:
      'Atraumatic removal of a non-restorable erupted tooth under local anesthesia with post-operative hemostasis.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 1500,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: ALL_SETS,
    components: [
      {
        componentName: 'Benzocaine 20% Topical Anesthetic Gel (Dose)',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
      {
        componentName:
          'Lidocaine HCl 2% w/ Epinephrine 1:100,000 Carpule (1.8mL)',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Sterile Surgical Gauze & Irrigation Pack',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
    ],
  },
  {
    name: 'Surgical Odontectomy (Impacted Wisdom Tooth)',
    category: 'MEDICAL_SERVICE',
    description:
      'Surgical flap elevation, bone troughing, tooth sectioning, and sutured closure for impacted third molars.',
    visitType: 'SINGLE_VISIT',
    duration: 1.5,
    pricePerDuration: 10500,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: SURGICAL_SETS,
    components: [
      {
        componentName: 'Articaine HCl 4% w/ Epinephrine (Septanest) Carpule',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Gelatamp Hemostatic Gelatin Sponge',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Absorbable Vicryl 4-0 Surgical Suture',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Sterile Surgical Gauze & Irrigation Pack',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Periodontal Scaling & Root Planing (Deep Cleaning)',
    category: 'MEDICAL_SERVICE',
    description:
      'Subgingival debridement and root surface smoothing per quadrant to arrest moderate-to-severe periodontitis.',
    visitType: 'SINGLE_VISIT',
    duration: 1,
    pricePerDuration: 3500,
    status: 'FINALIZED',
    unit: 'PER_QUADRANT',
    compatibleSetNames: ALL_SETS,
    components: [
      {
        componentName:
          'Lidocaine HCl 2% w/ Epinephrine 1:100,000 Carpule (1.8mL)',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Chlorhexidine Gluconate 0.12% Pre-Op Rinse',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Emergency Pulpotomy & Pain Relief',
    category: 'MEDICAL_SERVICE',
    description:
      'Urgent extirpation of inflamed coronal pulp tissue with sedative intracanal medicament to relieve acute toothache.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 2200,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: ENDO_AND_PROSTHO_SETS,
    components: [
      {
        componentName: 'Articaine HCl 4% w/ Epinephrine (Septanest) Carpule',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Calcium Hydroxide Intracanal Dressing',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Orthodontic Monthly Adjustment & Retie',
    category: 'MEDICAL_SERVICE',
    description:
      'Scheduled bracket check, archwire progression, and elastomeric ligature replacement for active orthodontic cases.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 1500,
    status: 'FINALIZED',
    unit: 'PER_SESSION',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Nickel-Titanium (NiTi) Orthodontic Archwire',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Elastomeric Ligature Ties & O-Rings Pack',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
    ],
  },
  {
    name: 'Root Canal Therapy (Anterior / Premolar)',
    category: 'MEDICAL_SERVICE',
    description:
      'Biomechanical canal instrumentation, chemical disinfection, and thermoplastic gutta-percha obturation for 1–2 canal teeth.',
    visitType: 'MULTIPLE_VISIT',
    duration: 1.5,
    pricePerDuration: 9500,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: ENDO_AND_PROSTHO_SETS,
    components: [
      {
        componentName: 'Articaine HCl 4% w/ Epinephrine (Septanest) Carpule',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'ProTaper Gold Rotary NiTi File Kit',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Sodium Hypochlorite 2.5% Endodontic Irrigant',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'EDTA 17% Chelating Solution',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Gutta-Percha Tapered Obturation Points',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'AH Plus Root Canal Sealer Paste',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName: 'Emergency Pulpotomy & Pain Relief',
        gracePeriod: 7,
        gracePeriodUnit: 'DAYS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Light-Cure Composite Restoration (Filling)',
        gracePeriod: 7,
        gracePeriodUnit: 'DAYS',
      },
    ],
  },
  {
    name: 'Root Canal Therapy (Molar)',
    category: 'MEDICAL_SERVICE',
    description:
      'Multi-visit endodontic disinfection and three-dimensional obturation for 3–4 canal posterior molars.',
    visitType: 'MULTIPLE_VISIT',
    duration: 2,
    pricePerDuration: 15000,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: ENDO_AND_PROSTHO_SETS,
    components: [
      {
        componentName: 'Articaine HCl 4% w/ Epinephrine (Septanest) Carpule',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'ProTaper Gold Rotary NiTi File Kit',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Sodium Hypochlorite 2.5% Endodontic Irrigant',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Gutta-Percha Tapered Obturation Points',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'AH Plus Root Canal Sealer Paste',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName:
          'Comprehensive Oral Examination & Digital Radiograph',
        gracePeriod: 7,
        gracePeriodUnit: 'DAYS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Emergency Pulpotomy & Pain Relief',
        gracePeriod: 7,
        gracePeriodUnit: 'DAYS',
      },
      {
        sequence: 3,
        visitTreatmentName: 'Light-Cure Composite Restoration (Filling)',
        gracePeriod: 14,
        gracePeriodUnit: 'DAYS',
      },
    ],
  },
  {
    name: 'Zirconia All-Ceramic Crown',
    category: 'MEDICAL_SERVICE',
    description:
      'CAD/CAM milled monolithic zirconia crown offering high flexural strength and natural tooth translucency.',
    visitType: 'MULTIPLE_VISIT',
    duration: 1.5,
    pricePerDuration: 22000,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: ENDO_AND_PROSTHO_SETS,
    components: [
      {
        componentName:
          'Lidocaine HCl 2% w/ Epinephrine 1:100,000 Carpule (1.8mL)',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Polyvinyl Siloxane (PVS) Impression Material',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M RelyX U200 Self-Adhesive Resin Cement',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName:
          'Comprehensive Oral Examination & Digital Radiograph',
        gracePeriod: 2,
        gracePeriodUnit: 'WEEKS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
        gracePeriod: 2,
        gracePeriodUnit: 'WEEKS',
      },
    ],
  },
  {
    name: 'Single-Tooth Dental Implant Placement',
    category: 'MEDICAL_SERVICE',
    description:
      'Titanium endosseous implant fixture placement with guided bone regeneration and final custom prosthetic abutment.',
    visitType: 'MULTIPLE_VISIT',
    duration: 2,
    pricePerDuration: 65000,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: SURGICAL_SETS,
    components: [
      {
        componentName: 'Articaine HCl 4% w/ Epinephrine (Septanest) Carpule',
        quantity: 3,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Synthetic Bone Graft Granules (0.5g)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Resorbable Collagen Barrier Membrane',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Absorbable Vicryl 4-0 Surgical Suture',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName:
          'Comprehensive Oral Examination & Digital Radiograph',
        gracePeriod: 2,
        gracePeriodUnit: 'WEEKS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
        gracePeriod: 3,
        gracePeriodUnit: 'MONTHS',
      },
    ],
  },
  {
    name: 'Traditional Metal Braces Package',
    category: 'MEDICAL_SERVICE',
    description:
      'Full upper and lower stainless-steel bracket bonding with diagnostic records and sequential orthodontic leveling.',
    visitType: 'MULTIPLE_VISIT',
    duration: 1.5,
    pricePerDuration: 42000,
    status: 'FINALIZED',
    unit: 'PER_JAW',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Stainless Steel Orthodontic Bracket Set',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Nickel-Titanium (NiTi) Orthodontic Archwire',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M Single Bond Universal Adhesive',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
        gracePeriod: 4,
        gracePeriodUnit: 'WEEKS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Orthodontic Monthly Adjustment & Retie',
        gracePeriod: 4,
        gracePeriodUnit: 'WEEKS',
      },
    ],
  },
  {
    name: 'In-Office LED Teeth Whitening (Opalescence Boost)',
    category: 'COSMETIC_SERVICE',
    description:
      'Chairside 40% hydrogen peroxide whitening protocol with gingival barrier protection for 3–6 shades brighter enamel.',
    visitType: 'SINGLE_VISIT',
    duration: 1.5,
    pricePerDuration: 12500,
    status: 'FINALIZED',
    unit: 'PER_SESSION',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'OpalDam Gingival Barrier Resin',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Opalescence Boost 40% Whitening Gel Kit',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Fluoride Varnish 5% NaF (Single Unit Dose)',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
    ],
  },
  {
    name: 'Direct Composite Veneer & Aesthetic Bonding',
    category: 'COSMETIC_SERVICE',
    description:
      'Freehand layered aesthetic composite sculpting to close diastemas, mask intrinsic stains, and harmonize smile lines.',
    visitType: 'SINGLE_VISIT',
    duration: 1,
    pricePerDuration: 4500,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Phosphoric Acid 37% Etchant Gel',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M Single Bond Universal Adhesive',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M Filtek Z250 XT Composite Resin (Per Dose)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Flowable Composite Resin (Per Syringe Dose)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'Enamel Microabrasion & Cosmetic Contouring',
    category: 'COSMETIC_SERVICE',
    description:
      'Conservative enamel polishing and incisal edge recontouring to smooth minor chips and balance tooth symmetry.',
    visitType: 'SINGLE_VISIT',
    duration: 0.5,
    pricePerDuration: 3000,
    status: 'FINALIZED',
    unit: 'PER_ARCH',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Prophylaxis Polishing Paste & Disposable Cup',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Fluoride Varnish 5% NaF (Single Unit Dose)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
  },
  {
    name: 'E-max Porcelain Veneers (Lithium Disilicate)',
    category: 'COSMETIC_SERVICE',
    description:
      'Ultra-thin lab-fabricated lithium disilicate porcelain shells adhesively bonded for durable, lifelike smile design.',
    visitType: 'MULTIPLE_VISIT',
    duration: 1.5,
    pricePerDuration: 20000,
    status: 'FINALIZED',
    unit: 'PER_TOOTH',
    compatibleSetNames: HYGIENE_AND_ESTHETIC_SETS,
    components: [
      {
        componentName: 'Polyvinyl Siloxane (PVS) Impression Material',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M RelyX U200 Self-Adhesive Resin Cement',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName:
          'Comprehensive Oral Examination & Digital Radiograph',
        gracePeriod: 2,
        gracePeriodUnit: 'WEEKS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Enamel Microabrasion & Cosmetic Contouring',
        gracePeriod: 2,
        gracePeriodUnit: 'WEEKS',
      },
    ],
  },
  {
    name: 'Laser Gum Recontouring (Esthetic Gingivectomy)',
    category: 'COSMETIC_SERVICE',
    description:
      'Minimally invasive soft-tissue gingival sculpting to correct gummy smiles and create symmetrical zenith contours.',
    visitType: 'SINGLE_VISIT',
    duration: 1,
    pricePerDuration: 8500,
    status: 'FINALIZED',
    unit: 'PER_ARCH',
    compatibleSetNames: [
      'Operatory 2 — Hygiene & Esthetics',
      'Surgical Suite A — Oral Surgery & Implants',
    ],
    components: [
      {
        componentName:
          'Lidocaine HCl 2% w/ Epinephrine 1:100,000 Carpule (1.8mL)',
        quantity: 2,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: 'Chlorhexidine Gluconate 0.12% Pre-Op Rinse',
        quantity: 1,
        free: true,
        freeUpTo: 1,
      },
    ],
  },
  {
    name: 'Clear Aligner Orthodontic Program',
    category: 'COSMETIC_SERVICE',
    description:
      '3D intraorally scanned series of removable transparent aligner trays engineered for discreet tooth alignment.',
    visitType: 'MULTIPLE_VISIT',
    duration: 1,
    pricePerDuration: 95000,
    status: 'FINALIZED',
    unit: 'PER_JAW',
    compatibleSetNames: ['Operatory 2 — Hygiene & Esthetics'],
    components: [
      {
        componentName: '3M Filtek Z250 XT Composite Resin (Per Dose)',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
      {
        componentName: '3M Single Bond Universal Adhesive',
        quantity: 1,
        free: false,
        freeUpTo: null,
      },
    ],
    visits: [
      {
        sequence: 1,
        visitTreatmentName:
          'Comprehensive Oral Examination & Digital Radiograph',
        gracePeriod: 3,
        gracePeriodUnit: 'WEEKS',
      },
      {
        sequence: 2,
        visitTreatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
        gracePeriod: 6,
        gracePeriodUnit: 'WEEKS',
      },
    ],
  },
];
