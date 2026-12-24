import type {
  EmploymentType,
  StaffStatus,
  StaffType,
  WorkingDay,
} from '../prisma/out/enums';

export type StaffCertificationFixture = {
  name: string;
  issuer: string;
  issuedMonthsAgo: number;
  expiresMonthsFromNow: number | null;
  credentialId: string;
};

export type StaffEducationFixture = {
  institution: string;
  degree: string;
  field: string;
  startedYearsAgo: number;
  endedYearsAgo: number;
};

export type StaffFixture = {
  key: string;
  type: StaffType;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  address: string;
  position: string;
  specialistCode: string | null;
  employmentType: EmploymentType;
  status: StaffStatus;
  emergencyContactName: string;
  emergencyContactNumber: string;
  emergencyContactRelation: string;
  joinedMonthsAgo: number;
  workDays: WorkingDay[];
  shiftFrom: string;
  shiftTo: string;
  assignedTreatmentNames: string[];
  certifications: StaffCertificationFixture[];
  educations: StaffEducationFixture[];
};

const GENERAL_TREATMENTS = [
  'Comprehensive Oral Examination & Digital Radiograph',
  'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
  'Topical Fluoride Varnish Application',
  'Pit and Fissure Sealant',
  'Light-Cure Composite Restoration (Filling)',
  'Glass Ionomer Restoration',
  'Simple Tooth Extraction',
];

const COSMETIC_AND_ORTHO_TREATMENTS = [
  'Comprehensive Oral Examination & Digital Radiograph',
  'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
  'In-Office LED Teeth Whitening (Opalescence Boost)',
  'Direct Composite Veneer & Aesthetic Bonding',
  'Enamel Microabrasion & Cosmetic Contouring',
  'E-max Porcelain Veneers (Lithium Disilicate)',
  'Traditional Metal Braces Package',
  'Orthodontic Monthly Adjustment & Retie',
  'Clear Aligner Orthodontic Program',
];

const ENDO_AND_PROSTHO_TREATMENTS = [
  'Comprehensive Oral Examination & Digital Radiograph',
  'Light-Cure Composite Restoration (Filling)',
  'Emergency Pulpotomy & Pain Relief',
  'Root Canal Therapy (Anterior / Premolar)',
  'Root Canal Therapy (Molar)',
  'Zirconia All-Ceramic Crown',
];

const SURGICAL_TREATMENTS = [
  'Comprehensive Oral Examination & Digital Radiograph',
  'Simple Tooth Extraction',
  'Surgical Odontectomy (Impacted Wisdom Tooth)',
  'Periodontal Scaling & Root Planing (Deep Cleaning)',
  'Single-Tooth Dental Implant Placement',
  'Laser Gum Recontouring (Esthetic Gingivectomy)',
];

export const STAFF_FIXTURES: StaffFixture[] = [
  {
    key: 'dr-mendoza',
    type: 'DOCTOR',
    firstName: 'Elena',
    lastName: 'Mendoza',
    email: 'elena.mendoza@apxdenta.demo',
    contactNumber: '+639175101122',
    address: '142 Salcedo Street, Legazpi Village, Makati City',
    position: 'Lead General & Cosmetic Dentist',
    specialistCode: 'SP COSM',
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Carlos Mendoza',
    emergencyContactNumber: '+639175109988',
    emergencyContactRelation: 'Spouse',
    joinedMonthsAgo: 24,
    workDays: [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
    ],
    shiftFrom: '08:00:00',
    shiftTo: '17:30:00',
    assignedTreatmentNames: [
      ...GENERAL_TREATMENTS,
      'In-Office LED Teeth Whitening (Opalescence Boost)',
      'Direct Composite Veneer & Aesthetic Bonding',
      'Enamel Microabrasion & Cosmetic Contouring',
      'E-max Porcelain Veneers (Lithium Disilicate)',
    ],
    certifications: [
      {
        name: 'PRC Doctor of Dental Medicine License',
        issuer: 'Professional Regulation Commission (Philippines)',
        issuedMonthsAgo: 30,
        expiresMonthsFromNow: 18,
        credentialId: 'PRC-DMD-0048291',
      },
      {
        name: 'Philippine Academy of Esthetic Dentistry Fellow',
        issuer: 'Philippine Academy of Esthetic Dentistry',
        issuedMonthsAgo: 14,
        expiresMonthsFromNow: 22,
        credentialId: 'PAED-2025-118',
      },
    ],
    educations: [
      {
        institution: 'University of the Philippines Manila',
        degree: 'Doctor of Dental Medicine (DMD)',
        field: 'General & Restorative Dentistry',
        startedYearsAgo: 12,
        endedYearsAgo: 6,
      },
    ],
  },
  {
    key: 'dr-santos',
    type: 'DOCTOR',
    firstName: 'Rafael',
    lastName: 'Santos',
    email: 'rafael.santos@apxdenta.demo',
    contactNumber: '+639178223344',
    address: '28 Esteban Abada Street, Loyola Heights, Quezon City',
    position: 'Endodontist & Prosthodontist',
    specialistCode: 'SP ENDO',
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Marisol Santos',
    emergencyContactNumber: '+639178229900',
    emergencyContactRelation: 'Spouse',
    joinedMonthsAgo: 19,
    workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
    shiftFrom: '08:30:00',
    shiftTo: '17:30:00',
    assignedTreatmentNames: ENDO_AND_PROSTHO_TREATMENTS,
    certifications: [
      {
        name: 'PRC Doctor of Dental Medicine License',
        issuer: 'Professional Regulation Commission (Philippines)',
        issuedMonthsAgo: 26,
        expiresMonthsFromNow: 10,
        credentialId: 'PRC-DMD-0051402',
      },
      {
        name: 'Diplomate in Endodontics',
        issuer: 'Endodontic Society of the Philippines',
        issuedMonthsAgo: 18,
        expiresMonthsFromNow: null,
        credentialId: 'ESP-DIP-0412',
      },
    ],
    educations: [
      {
        institution: 'University of the East College of Dentistry',
        degree: 'Doctor of Dental Medicine (DMD)',
        field: 'Endodontics',
        startedYearsAgo: 11,
        endedYearsAgo: 5,
      },
    ],
  },
  {
    key: 'dr-reyes',
    type: 'DOCTOR',
    firstName: 'Camille',
    lastName: 'Reyes',
    email: 'camille.reyes@apxdenta.demo',
    contactNumber: '+639176334455',
    address: '905 32nd Street, Bonifacio Global City, Taguig City',
    position: 'Orthodontist & Digital Smile Specialist',
    specialistCode: 'SP ORT',
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Gabriel Reyes',
    emergencyContactNumber: '+639176330011',
    emergencyContactRelation: 'Brother',
    joinedMonthsAgo: 16,
    workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'SATURDAY'],
    shiftFrom: '09:00:00',
    shiftTo: '18:00:00',
    assignedTreatmentNames: COSMETIC_AND_ORTHO_TREATMENTS,
    certifications: [
      {
        name: 'PRC Doctor of Dental Medicine License',
        issuer: 'Professional Regulation Commission (Philippines)',
        issuedMonthsAgo: 22,
        expiresMonthsFromNow: 14,
        credentialId: 'PRC-DMD-0055910',
      },
      {
        name: 'Certified Clear Aligner Provider',
        issuer: 'Association of Philippine Orthodontists',
        issuedMonthsAgo: 12,
        expiresMonthsFromNow: 24,
        credentialId: 'APO-CA-8821',
      },
    ],
    educations: [
      {
        institution: 'Centro Escolar University School of Dentistry',
        degree: 'Master of Science in Dentistry',
        field: 'Orthodontics',
        startedYearsAgo: 9,
        endedYearsAgo: 4,
      },
    ],
  },
  {
    key: 'dr-cruz',
    type: 'DOCTOR',
    firstName: 'Miguel',
    lastName: 'Dela Cruz',
    email: 'miguel.delacruz@apxdenta.demo',
    contactNumber: '+639179445566',
    address: '64 Ortigas Avenue, Greenhills, San Juan City',
    position: 'Oral & Maxillofacial Surgeon',
    specialistCode: 'SP OMS',
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Lourdes Dela Cruz',
    emergencyContactNumber: '+639179441122',
    emergencyContactRelation: 'Mother',
    joinedMonthsAgo: 15,
    workDays: ['TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
    shiftFrom: '09:00:00',
    shiftTo: '17:00:00',
    assignedTreatmentNames: SURGICAL_TREATMENTS,
    certifications: [
      {
        name: 'PRC Doctor of Dental Medicine License',
        issuer: 'Professional Regulation Commission (Philippines)',
        issuedMonthsAgo: 20,
        expiresMonthsFromNow: 16,
        credentialId: 'PRC-DMD-0049104',
      },
      {
        name: 'Fellow in Oral & Maxillofacial Surgery',
        issuer: 'Philippine College of Oral and Maxillofacial Surgeons',
        issuedMonthsAgo: 16,
        expiresMonthsFromNow: null,
        credentialId: 'PCOMS-2024-093',
      },
    ],
    educations: [
      {
        institution: 'University of the Philippines Manila',
        degree: 'Residency Certificate',
        field: 'Oral & Maxillofacial Surgery',
        startedYearsAgo: 10,
        endedYearsAgo: 5,
      },
    ],
  },
  {
    key: 'dr-lim',
    type: 'DOCTOR',
    firstName: 'Andrea',
    lastName: 'Lim',
    email: 'andrea.lim@apxdenta.demo',
    contactNumber: '+639173556677',
    address: '415 Wilson Street, San Juan City, Metro Manila',
    position: 'Visiting Pediatric Dentist',
    specialistCode: 'SP KGA',
    employmentType: 'PART_TIME',
    status: 'INACTIVE',
    emergencyContactName: 'Kenneth Lim',
    emergencyContactNumber: '+639173550099',
    emergencyContactRelation: 'Spouse',
    joinedMonthsAgo: 12,
    workDays: ['FRIDAY', 'SATURDAY'],
    shiftFrom: '09:00:00',
    shiftTo: '15:00:00',
    assignedTreatmentNames: [
      'Comprehensive Oral Examination & Digital Radiograph',
      'Oral Prophylaxis (Ultrasonic Scaling & Polishing)',
      'Topical Fluoride Varnish Application',
      'Pit and Fissure Sealant',
      'Glass Ionomer Restoration',
    ],
    certifications: [
      {
        name: 'PRC Doctor of Dental Medicine License',
        issuer: 'Professional Regulation Commission (Philippines)',
        issuedMonthsAgo: 28,
        expiresMonthsFromNow: 8,
        credentialId: 'PRC-DMD-0052308',
      },
    ],
    educations: [
      {
        institution: 'University of the East College of Dentistry',
        degree: 'Doctor of Dental Medicine (DMD)',
        field: 'Pediatric Dentistry',
        startedYearsAgo: 9,
        endedYearsAgo: 4,
      },
    ],
  },
  {
    key: 'staff-aquino',
    type: 'STAFF',
    firstName: 'Bianca',
    lastName: 'Aquino',
    email: 'bianca.aquino@apxdenta.demo',
    contactNumber: '+639174667788',
    address: '77 Jupiter Street, Bel-Air, Makati City',
    position: 'Registered Dental Hygienist',
    specialistCode: null,
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Renato Aquino',
    emergencyContactNumber: '+639174661100',
    emergencyContactRelation: 'Father',
    joinedMonthsAgo: 20,
    workDays: [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
    ],
    shiftFrom: '08:00:00',
    shiftTo: '17:00:00',
    assignedTreatmentNames: [],
    certifications: [
      {
        name: 'PRC Registered Dental Hygienist License',
        issuer: 'Professional Regulation Commission (Philippines)',
        issuedMonthsAgo: 24,
        expiresMonthsFromNow: 12,
        credentialId: 'PRC-RDH-001294',
      },
    ],
    educations: [
      {
        institution: 'Manila Central University',
        degree: 'Certificate in Dental Hygiene',
        field: 'Preventive Dental Care',
        startedYearsAgo: 6,
        endedYearsAgo: 4,
      },
    ],
  },
  {
    key: 'staff-navarro',
    type: 'STAFF',
    firstName: 'Paolo',
    lastName: 'Navarro',
    email: 'paolo.navarro@apxdenta.demo',
    contactNumber: '+639177778899',
    address: '19 Shaw Boulevard, Kapitolyo, Pasig City',
    position: 'Senior Chairside Dental Assistant',
    specialistCode: null,
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Teresita Navarro',
    emergencyContactNumber: '+639177771122',
    emergencyContactRelation: 'Mother',
    joinedMonthsAgo: 18,
    workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
    shiftFrom: '08:00:00',
    shiftTo: '17:00:00',
    assignedTreatmentNames: [],
    certifications: [
      {
        name: 'Basic Life Support & Infection Control Certificate',
        issuer: 'Philippine Red Cross',
        issuedMonthsAgo: 8,
        expiresMonthsFromNow: 16,
        credentialId: 'PRC-BLS-2025-883',
      },
    ],
    educations: [
      {
        institution: 'National University Manila',
        degree: 'BS Health Sciences',
        field: 'Allied Dental Support',
        startedYearsAgo: 7,
        endedYearsAgo: 3,
      },
    ],
  },
  {
    key: 'staff-ramos',
    type: 'STAFF',
    firstName: 'Katrina',
    lastName: 'Ramos',
    email: 'katrina.ramos@apxdenta.demo',
    contactNumber: '+639178889900',
    address: '302 Boni Avenue, Plainview, Mandaluyong City',
    position: 'Front Desk & Patient Coordinator',
    specialistCode: null,
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Edgar Ramos',
    emergencyContactNumber: '+639178882233',
    emergencyContactRelation: 'Brother',
    joinedMonthsAgo: 14,
    workDays: [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
    ],
    shiftFrom: '08:00:00',
    shiftTo: '17:00:00',
    assignedTreatmentNames: [],
    certifications: [],
    educations: [
      {
        institution: 'Polytechnic University of the Philippines',
        degree: 'BS Office Administration',
        field: 'Healthcare Front Office',
        startedYearsAgo: 7,
        endedYearsAgo: 3,
      },
    ],
  },
  {
    key: 'staff-bautista',
    type: 'STAFF',
    firstName: 'Mark',
    lastName: 'Bautista',
    email: 'mark.bautista@apxdenta.demo',
    contactNumber: '+639179990011',
    address: '54 Pioneer Street, Highway Hills, Mandaluyong City',
    position: 'Billing & Finance Officer',
    specialistCode: null,
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Grace Bautista',
    emergencyContactNumber: '+639179993344',
    emergencyContactRelation: 'Spouse',
    joinedMonthsAgo: 22,
    workDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
    shiftFrom: '08:30:00',
    shiftTo: '17:30:00',
    assignedTreatmentNames: [],
    certifications: [],
    educations: [
      {
        institution: 'De La Salle University Manila',
        degree: 'BS Accountancy',
        field: 'Clinic Financial Operations',
        startedYearsAgo: 9,
        endedYearsAgo: 5,
      },
    ],
  },
  {
    key: 'staff-garcia',
    type: 'STAFF',
    firstName: 'Denise',
    lastName: 'Garcia',
    email: 'denise.garcia@apxdenta.demo',
    contactNumber: '+639172112233',
    address: '108 Tomas Morato Ave, Sacred Heart, Quezon City',
    position: 'Sterilization & Inventory Technician',
    specialistCode: null,
    employmentType: 'PART_TIME',
    status: 'ACTIVE',
    emergencyContactName: 'Alvin Garcia',
    emergencyContactNumber: '+639172114455',
    emergencyContactRelation: 'Spouse',
    joinedMonthsAgo: 10,
    workDays: ['MONDAY', 'WEDNESDAY', 'FRIDAY', 'SATURDAY'],
    shiftFrom: '09:00:00',
    shiftTo: '16:00:00',
    assignedTreatmentNames: [],
    certifications: [
      {
        name: 'Autoclave & Central Sterile Supply Training',
        issuer: 'Philippine Dental Association',
        issuedMonthsAgo: 6,
        expiresMonthsFromNow: 18,
        credentialId: 'PDA-CSS-4410',
      },
    ],
    educations: [],
  },
];
