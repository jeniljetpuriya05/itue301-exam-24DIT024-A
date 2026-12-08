/**
 * Initial seed data for Task 1 (standalone React frontend prior to backend API integration).
 * Collection names & fields align with the SwiftParcel data model: Hub, Parcel, Customer.
 */

export const INITIAL_HUBS = [
  { id: 'hub-amd', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { id: 'hub-srt', name: 'Surat Diamond City Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { id: 'hub-vad', name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { id: 'hub-raj', name: 'Rajkot Saurashtra Hub', city: 'Rajkot', pincode: '360001', isOperational: true },
  { id: 'hub-and', name: 'Anand Charotar Hub', city: 'Anand', pincode: '388001', isOperational: true },
];

export const DESTINATION_CITIES = [
  'Ahmedabad',
  'Surat',
  'Vadodara',
  'Rajkot',
  'Anand',
  'Gandhinagar',
  'Bhavnagar',
  'Jamnagar',
  'Mumbai',
  'Pune',
];

export const INITIAL_PARCELS = [
  {
    trackingId: 'SP-2026-1042',
    originHub: 'Anand Charotar Hub',
    destinationCity: 'Ahmedabad',
    weightKg: 2,
    serviceType: 'express',
    charge: 135,
    status: 'booked',
    createdAt: '2026-12-08T09:15:00+05:30',
  },
  {
    trackingId: 'SP-2026-1038',
    originHub: 'Ahmedabad Central Hub',
    destinationCity: 'Surat',
    weightKg: 3.5,
    serviceType: 'standard',
    charge: 120,
    status: 'in-transit',
    createdAt: '2026-12-07T16:40:00+05:30',
  },
  {
    trackingId: 'SP-2026-1031',
    originHub: 'Vadodara Express Hub',
    destinationCity: 'Mumbai',
    weightKg: 1.5,
    serviceType: 'express',
    charge: 120,
    status: 'out-for-delivery',
    createdAt: '2026-12-07T11:20:00+05:30',
  },
  {
    trackingId: 'SP-2026-1024',
    originHub: 'Surat Diamond City Hub',
    destinationCity: 'Pune',
    weightKg: 5,
    serviceType: 'standard',
    charge: 150,
    status: 'delivered',
    createdAt: '2026-12-05T14:05:00+05:30',
  },
  {
    trackingId: 'SP-2026-1019',
    originHub: 'Rajkot Saurashtra Hub',
    destinationCity: 'Gandhinagar',
    weightKg: 1,
    serviceType: 'standard',
    charge: 70,
    status: 'cancelled',
    createdAt: '2026-12-04T10:30:00+05:30',
  },
];

export const DEMO_USERS = [
  {
    label: 'Customer Demo',
    name: 'Aarav Patel',
    email: 'aarav.patel@swiftparcel.in',
    phone: '+91 98250 11223',
    role: 'customer',
  },
  {
    label: 'Delivery Agent Demo',
    name: 'Rohan Desai',
    email: 'rohan.agent@swiftparcel.in',
    phone: '+91 98250 44556',
    role: 'agent',
  },
  {
    label: 'Admin Demo',
    name: 'Meera Shah',
    email: 'meera.admin@swiftparcel.in',
    phone: '+91 98250 77889',
    role: 'admin',
  },
];
