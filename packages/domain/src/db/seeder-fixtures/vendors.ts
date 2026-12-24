export type VendorFixture = {
  name: string;
  shortName: string;
  contactPerson: string;
  contactNumber: string;
  email: string;
  address: string;
  lat: number;
  long: number;
};

export const VENDOR_FIXTURES: VendorFixture[] = [
  {
    name: 'Alphadent Medical & Dental Supply Corp.',
    shortName: 'ALPHADENT',
    contactPerson: 'Marco Villanueva',
    contactNumber: '+639175521048',
    email: 'orders@alphadent.ph.example',
    address: '2240 Chino Roces Ave, Legazpi Village, Makati City, Metro Manila',
    lat: 14.5547,
    long: 121.0144,
  },
  {
    name: 'Resmile Dental Depot Inc.',
    shortName: 'RESMILE',
    contactPerson: 'Clarissa Dizon',
    contactNumber: '+639178842319',
    email: 'sales@resmiledepot.ph.example',
    address: '88 Timog Avenue, South Triangle, Quezon City, Metro Manila',
    lat: 14.6349,
    long: 121.0355,
  },
  {
    name: 'PhilMed Pharma & Dental Distribution',
    shortName: 'PHILMED',
    contactPerson: 'Ramon Bautista',
    contactNumber: '+639189234761',
    email: 'pharma@philmeddist.ph.example',
    address: '15 Emerald Avenue, Ortigas Center, Pasig City, Metro Manila',
    lat: 14.5869,
    long: 121.0614,
  },
  {
    name: 'Manila Digital Dental Systems Inc.',
    shortName: 'MDDS',
    contactPerson: 'Patricia Soriano',
    contactNumber: '+639176310942',
    email: 'systems@maniladigitaldental.ph.example',
    address: '7th Avenue cor. 28th Street, Bonifacio Global City, Taguig City',
    lat: 14.5508,
    long: 121.0499,
  },
  {
    name: 'SterilCare Infection Control Trading',
    shortName: 'STERILCARE',
    contactPerson: 'Jerome Alcantara',
    contactNumber: '+639174408915',
    email: 'support@sterilcare.ph.example',
    address:
      '312 Shaw Boulevard, Addition Hills, Mandaluyong City, Metro Manila',
    lat: 14.5853,
    long: 121.0419,
  },
];
