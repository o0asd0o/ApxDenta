import type { ReservationStatus } from '../prisma/out/enums';

export type ReservationBillingPlan =
  | {
      kind: 'NONE';
    }
  | {
      kind: 'PAID_FULL';
      paymentMethod: 'CASH' | 'BDO' | 'BPI' | 'CARD';
      bookingFee: number;
      directCostRatio: number;
      comment?: string;
    }
  | {
      kind: 'PARTIAL_UNPAID_TREATMENT';
      paymentMethod: 'CASH' | 'BDO' | 'BPI';
      bookingFee: number;
      directCostRatio: number;
    }
  | {
      kind: 'UNPAID_BOOKING_FEE';
      bookingFee: number;
    };

export type ReservationCheckupPlan = {
  bloodPressureMm: number;
  bloodPressureHg: number;
  particularSickness: string[];
  allergies: string[];
  toothNumber: number;
  toothConditionCode: string;
  clinicalNote: string;
};

export type ReservationSeedPlan = {
  dayOffset: number;
  hour: number;
  minute: number;
  status: ReservationStatus;
  doctorKey: string;
  patientKey: string;
  treatmentName: string;
  peripheralSetName: string;
  note: string;
  billing: ReservationBillingPlan;
  checkup?: ReservationCheckupPlan;
};

export const RESERVATION_PLANS: ReservationSeedPlan[] = [
  {
    dayOffset: -34,
    hour: 9,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-alvarez',
    treatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
    peripheralSetName: 'Operatory 1 — General & Restorative',
    note: 'Routine 6-month recall scaling and polishing.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'CASH',
      bookingFee: 500,
      directCostRatio: 0.18,
      comment: 'Settled in full at reception after prophylaxis.',
    },
    checkup: {
      bloodPressureMm: 118,
      bloodPressureHg: 76,
      particularSickness: [],
      allergies: [],
      toothNumber: 16,
      toothConditionCode: 'res',
      clinicalNote:
        'Mild supragingival calculus on lower linguals; gums healthy.',
    },
  },
  {
    dayOffset: -31,
    hour: 10,
    minute: 30,
    status: 'DONE',
    doctorKey: 'dr-santos',
    patientKey: 'pat-tan',
    treatmentName: 'Root Canal Therapy (Anterior / Premolar)',
    peripheralSetName: 'Operatory 3 — Endodontics & Prosthodontics',
    note: 'Completed biomechanical prep and obturation on tooth #14.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'BDO',
      bookingFee: 1000,
      directCostRatio: 0.24,
      comment: 'InstaPay transfer verified against BDO corporate statement.',
    },
    checkup: {
      bloodPressureMm: 122,
      bloodPressureHg: 80,
      particularSickness: [],
      allergies: [],
      toothNumber: 14,
      toothConditionCode: 'nvi',
      clinicalNote:
        'Non-vital upper first premolar treated with ProTaper Gold & AH Plus.',
    },
  },
  {
    dayOffset: -27,
    hour: 14,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-reyes',
    patientKey: 'pat-velasco',
    treatmentName: 'In-Office LED Teeth Whitening (Opalescence Boost)',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Two 20-minute whitening cycles with OpalDam gingival protection.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'BPI',
      bookingFee: 1000,
      directCostRatio: 0.25,
    },
  },
  {
    dayOffset: -23,
    hour: 9,
    minute: 30,
    status: 'DONE',
    doctorKey: 'dr-cruz',
    patientKey: 'pat-magsaysay',
    treatmentName: 'Surgical Odontectomy (Impacted Wisdom Tooth)',
    peripheralSetName: 'Surgical Suite A — Oral Surgery & Implants',
    note: 'Mesioangular impacted #48 removed cleanly with 4-0 Vicryl sutures.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'CARD',
      bookingFee: 1500,
      directCostRatio: 0.22,
      comment: 'Paid via clinic card terminal; post-op analgesics dispensed.',
    },
    checkup: {
      bloodPressureMm: 126,
      bloodPressureHg: 82,
      particularSickness: ['Hypertension (controlled)'],
      allergies: ['Penicillin'],
      toothNumber: 48,
      toothConditionCode: 'imp',
      clinicalNote:
        'Impacted mandibular right third molar surgically extracted; prescribed Clindamycin.',
    },
  },
  {
    dayOffset: -19,
    hour: 11,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-ocampo',
    treatmentName: 'Light-Cure Composite Restoration (Filling)',
    peripheralSetName: 'Operatory 1 — General & Restorative',
    note: 'Class II composite filling on #26 using 3M Filtek Z250 XT shade A2.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'CASH',
      bookingFee: 500,
      directCostRatio: 0.26,
    },
    checkup: {
      bloodPressureMm: 116,
      bloodPressureHg: 74,
      particularSickness: [],
      allergies: [],
      toothNumber: 26,
      toothConditionCode: 'car',
      clinicalNote:
        'Occlusomesial caries excavated and restored with nanohybrid composite.',
    },
  },
  {
    dayOffset: -16,
    hour: 13,
    minute: 30,
    status: 'DONE',
    doctorKey: 'dr-santos',
    patientKey: 'pat-mercado',
    treatmentName: 'Zirconia All-Ceramic Crown',
    peripheralSetName: 'Operatory 3 — Endodontics & Prosthodontics',
    note: 'Final cementation of monolithic zirconia crown on #36.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'BDO',
      bookingFee: 2000,
      directCostRatio: 0.34,
    },
    checkup: {
      bloodPressureMm: 124,
      bloodPressureHg: 78,
      particularSickness: [],
      allergies: [],
      toothNumber: 36,
      toothConditionCode: 'fra',
      clinicalNote:
        'Cuspal fracture restored with CAD/CAM monolithic zirconia crown.',
    },
  },
  {
    dayOffset: -14,
    hour: 15,
    minute: 0,
    status: 'CANCELLED',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-santiago',
    treatmentName: 'Simple Tooth Extraction',
    peripheralSetName: 'Operatory 1 — General & Restorative',
    note: 'Patient rescheduled due to work travel.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: -11,
    hour: 10,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-reyes',
    patientKey: 'pat-tolentino',
    treatmentName: 'Clear Aligner Orthodontic Program',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Medit i700 3D scan captured and initial aligner attachments bonded.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'BDO',
      bookingFee: 5000,
      directCostRatio: 0.38,
    },
  },
  {
    dayOffset: -9,
    hour: 14,
    minute: 0,
    status: 'NO_SHOW',
    doctorKey: 'dr-santos',
    patientKey: 'pat-morales',
    treatmentName: 'Emergency Pulpotomy & Pain Relief',
    peripheralSetName: 'Operatory 3 — Endodontics & Prosthodontics',
    note: 'No response to SMS confirmation 2 hours prior.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: -7,
    hour: 9,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-cruz',
    patientKey: 'pat-villar',
    treatmentName: 'Periodontal Scaling & Root Planing (Deep Cleaning)',
    peripheralSetName: 'Surgical Suite A — Oral Surgery & Implants',
    note: 'Lower right and left quadrant subgingival curettage completed.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'BPI',
      bookingFee: 500,
      directCostRatio: 0.2,
    },
    checkup: {
      bloodPressureMm: 128,
      bloodPressureHg: 84,
      particularSickness: ['Type 2 Diabetes (controlled)'],
      allergies: [],
      toothNumber: 46,
      toothConditionCode: 'mob',
      clinicalNote:
        'Grade 1 mobility on #46; prescribed 0.12% Chlorhexidine rinse.',
    },
  },
  {
    dayOffset: -5,
    hour: 11,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-castillo',
    treatmentName: 'Direct Composite Veneer & Aesthetic Bonding',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Diastema closure on #11 and #21 with layered composite.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'CASH',
      bookingFee: 500,
      directCostRatio: 0.21,
    },
  },
  {
    dayOffset: -3,
    hour: 10,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-santos',
    patientKey: 'pat-pascual',
    treatmentName: 'Root Canal Therapy (Molar)',
    peripheralSetName: 'Operatory 3 — Endodontics & Prosthodontics',
    note: 'Three-canal instrumentation completed on #46; interim seal placed.',
    billing: {
      kind: 'PARTIAL_UNPAID_TREATMENT',
      paymentMethod: 'BDO',
      bookingFee: 1500,
      directCostRatio: 0.26,
    },
    checkup: {
      bloodPressureMm: 120,
      bloodPressureHg: 78,
      particularSickness: [],
      allergies: [],
      toothNumber: 46,
      toothConditionCode: 'car',
      clinicalNote:
        'Deep carious exposure into pulp chamber; initiated molar RCT.',
    },
  },
  {
    dayOffset: -2,
    hour: 14,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-sy',
    treatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
    peripheralSetName: 'Operatory 1 — General & Restorative',
    note: 'Full-mouth ultrasonic prophylaxis and fluoride desensitizing polish.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'CASH',
      bookingFee: 500,
      directCostRatio: 0.18,
    },
  },
  {
    dayOffset: -1,
    hour: 13,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-reyes',
    patientKey: 'pat-fernandez',
    treatmentName: 'E-max Porcelain Veneers (Lithium Disilicate)',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Digital shade selection and mock-up try-in approved by patient.',
    billing: {
      kind: 'PARTIAL_UNPAID_TREATMENT',
      paymentMethod: 'BPI',
      bookingFee: 2000,
      directCostRatio: 0.35,
    },
  },
  {
    dayOffset: 0,
    hour: 9,
    minute: 0,
    status: 'DONE',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-alvarez',
    treatmentName: 'Topical Fluoride Varnish Application',
    peripheralSetName: 'Operatory 1 — General & Restorative',
    note: 'Post-cleaning remineralizing fluoride varnish session.',
    billing: {
      kind: 'PAID_FULL',
      paymentMethod: 'CASH',
      bookingFee: 300,
      directCostRatio: 0.22,
    },
  },
  {
    dayOffset: 0,
    hour: 10,
    minute: 30,
    status: 'ENCOUNTER',
    doctorKey: 'dr-santos',
    patientKey: 'pat-dela-rosa',
    treatmentName: 'Light-Cure Composite Restoration (Filling)',
    peripheralSetName: 'Operatory 3 — Endodontics & Prosthodontics',
    note: 'Patient currently in operatory for occlusal composite filling on #37.',
    billing: {
      kind: 'UNPAID_BOOKING_FEE',
      bookingFee: 500,
    },
  },
  {
    dayOffset: 0,
    hour: 13,
    minute: 30,
    status: 'PENDING',
    doctorKey: 'dr-reyes',
    patientKey: 'pat-gomez',
    treatmentName: 'Orthodontic Monthly Adjustment & Retie',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Scheduled archwire upgrade and power chain placement.',
    billing: {
      kind: 'UNPAID_BOOKING_FEE',
      bookingFee: 500,
    },
  },
  {
    dayOffset: 0,
    hour: 15,
    minute: 0,
    status: 'PENDING',
    doctorKey: 'dr-cruz',
    patientKey: 'pat-rivera',
    treatmentName: 'Comprehensive Oral Examination & Digital Radiograph',
    peripheralSetName: 'Surgical Suite A — Oral Surgery & Implants',
    note: 'New patient wisdom tooth assessment and digital radiograph consult.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: 1,
    hour: 9,
    minute: 30,
    status: 'PENDING',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-santiago',
    treatmentName: 'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
    peripheralSetName: 'Operatory 1 — General & Restorative',
    note: 'Rescheduled morning cleaning slot.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: 1,
    hour: 14,
    minute: 0,
    status: 'PENDING',
    doctorKey: 'dr-cruz',
    patientKey: 'pat-tan',
    treatmentName: 'Single-Tooth Dental Implant Placement',
    peripheralSetName: 'Surgical Suite A — Oral Surgery & Implants',
    note: 'Guided implant fixture placement for missing #36; surgical guide verified.',
    billing: {
      kind: 'UNPAID_BOOKING_FEE',
      bookingFee: 5000,
    },
  },
  {
    dayOffset: 2,
    hour: 10,
    minute: 0,
    status: 'PENDING',
    doctorKey: 'dr-reyes',
    patientKey: 'pat-velasco',
    treatmentName: 'Enamel Microabrasion & Cosmetic Contouring',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Follow-up polishing after LED whitening.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: 3,
    hour: 11,
    minute: 0,
    status: 'PENDING',
    doctorKey: 'dr-santos',
    patientKey: 'pat-pascual',
    treatmentName: 'Light-Cure Composite Restoration (Filling)',
    peripheralSetName: 'Operatory 3 — Endodontics & Prosthodontics',
    note: 'Core build-up post-molar root canal.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: 5,
    hour: 10,
    minute: 0,
    status: 'PENDING',
    doctorKey: 'dr-mendoza',
    patientKey: 'pat-ocampo',
    treatmentName: 'In-Office LED Teeth Whitening (Opalescence Boost)',
    peripheralSetName: 'Operatory 2 — Hygiene & Esthetics',
    note: 'Pre-event chairside whitening session.',
    billing: { kind: 'NONE' },
  },
  {
    dayOffset: 7,
    hour: 13,
    minute: 30,
    status: 'PENDING',
    doctorKey: 'dr-cruz',
    patientKey: 'pat-villar',
    treatmentName: 'Laser Gum Recontouring (Esthetic Gingivectomy)',
    peripheralSetName: 'Surgical Suite A — Oral Surgery & Implants',
    note: 'Upper anterior gingival zenith symmetry adjustment.',
    billing: { kind: 'NONE' },
  },
];
