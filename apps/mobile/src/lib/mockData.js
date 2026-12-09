/**
 * Mock data for NMC Civic Portal Mobile App.
 * Enables full offline, testing, and demo capabilities across all 4 roles:
 * Citizen, Field Worker, Department Staff, and Municipal Administrator.
 */

export const MOCK_DEPARTMENTS = [
  {
    _id: 'dept_roads',
    name: 'Roads & Infrastructure',
    description: 'Potholes, asphalt damage, road resurfacing and divider maintenance',
    contactEmail: 'roads@nmc.gov.in',
    contactPhone: '0712-2567001',
  },
  {
    _id: 'dept_waste',
    name: 'Solid Waste & Sanitation',
    description: 'Garbage accumulation, street sweeping, overflow bins and dumping',
    contactEmail: 'sanitation@nmc.gov.in',
    contactPhone: '0712-2567002',
  },
  {
    _id: 'dept_water',
    name: 'Water Supply & Drainage',
    description: 'Pipeline leakages, sewage blockages, drinking water supply issues',
    contactEmail: 'watersupply@nmc.gov.in',
    contactPhone: '0712-2567003',
  },
  {
    _id: 'dept_lighting',
    name: 'Street Lighting & Electrical',
    description: 'Non-functional streetlights, damaged poles, dark civic corridors',
    contactEmail: 'lighting@nmc.gov.in',
    contactPhone: '0712-2567004',
  },
  {
    _id: 'dept_health',
    name: 'Health & Vector Control',
    description: 'Mosquito fogging, open drain treatment, hygiene inspections',
    contactEmail: 'health@nmc.gov.in',
    contactPhone: '0712-2567005',
  },
]

export const MOCK_CATEGORIES = [
  {
    _id: 'cat_pothole',
    name: 'Pothole / Crater on Road',
    department: 'dept_roads',
    icon: '🛣️',
    slaHours: 48,
  },
  {
    _id: 'cat_garbage',
    name: 'Garbage Dump / Overflow Bin',
    department: 'dept_waste',
    icon: '🗑️',
    slaHours: 24,
  },
  {
    _id: 'cat_water',
    name: 'Water Pipeline Leakage',
    department: 'dept_water',
    icon: '💧',
    slaHours: 24,
  },
  {
    _id: 'cat_light',
    name: 'Streetlight Not Working',
    department: 'dept_lighting',
    icon: '💡',
    slaHours: 48,
  },
  {
    _id: 'cat_drain',
    name: 'Blocked Stormwater Drain',
    department: 'dept_water',
    icon: '🚰',
    slaHours: 36,
  },
  {
    _id: 'cat_footpath',
    name: 'Damaged Pavement / Footpath',
    department: 'dept_roads',
    icon: '🚶',
    slaHours: 72,
  },
  {
    _id: 'cat_pest',
    name: 'Stagnant Water / Pest Fogging',
    department: 'dept_health',
    icon: '🦟',
    slaHours: 48,
  },
]

export const MOCK_USERS = [
  {
    _id: 'user_citizen',
    id: 'user_citizen',
    name: 'Rajesh Sharma',
    email: 'citizen@example.com',
    phone: '9823012345',
    role: 'citizen',
    address: 'Flat 402, Shiv Regency, Dharampeth, Nagpur',
  },
  {
    _id: 'user_worker',
    id: 'user_worker',
    name: 'Suresh Patil',
    email: 'worker@nmc.gov.in',
    phone: '9823054321',
    role: 'field_worker',
    department: MOCK_DEPARTMENTS[0], // Roads & Infrastructure
    zone: 'Zone 2 - Dharampeth',
  },
  {
    _id: 'user_worker_waste',
    id: 'user_worker_waste',
    name: 'Anil Kamble',
    email: 'anil.worker@nmc.gov.in',
    phone: '9823098765',
    role: 'field_worker',
    department: MOCK_DEPARTMENTS[1], // Solid Waste
    zone: 'Zone 4 - Sitabuldi',
  },
  {
    _id: 'user_staff',
    id: 'user_staff',
    name: 'Priya Deshmukh',
    email: 'staff@nmc.gov.in',
    phone: '9823087654',
    role: 'staff',
    department: MOCK_DEPARTMENTS[0], // Roads
    designation: 'Assistant Municipal Engineer',
  },
  {
    _id: 'user_admin',
    id: 'user_admin',
    name: 'Vikas Rao (IAS)',
    email: 'admin@nmc.gov.in',
    phone: '9823011122',
    role: 'admin',
    designation: 'Municipal Commissioner',
  },
]

export const MOCK_COMPLAINTS = [
  {
    _id: '661a00000000000000000001',
    title: 'Severe pothole cluster near Sitabuldi Metro Station',
    description: 'Multiple deep potholes right outside the metro station entrance. Causing traffic jams and severe risk to two-wheelers during evening peak hours.',
    category: MOCK_CATEGORIES[0],
    assignedDepartment: MOCK_DEPARTMENTS[0],
    assignedFieldWorker: MOCK_USERS[1], // Suresh Patil
    citizen: 'user_citizen',
    status: 'In Progress',
    priority: 'High',
    location: {
      type: 'Point',
      coordinates: [79.0882, 21.1458], // [lng, lat]
    },
    landmark: 'Opposite Metro Gate 2, Sitabuldi, Nagpur',
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
    updates: [
      {
        _id: 'upd_1',
        status: 'Submitted',
        note: 'Complaint filed via NMC Mobile App with GPS location pin.',
        createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
        author: MOCK_USERS[0],
      },
      {
        _id: 'upd_2',
        status: 'Under Review',
        note: 'Inspected by Roads Dept desk. Verified urgent civic impact on public transport corridor.',
        createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
        author: MOCK_USERS[3],
      },
      {
        _id: 'upd_3',
        status: 'Assigned',
        note: 'Assigned to Field Worker Suresh Patil (Zone 2 Road Repair Unit). Work order dispatched.',
        createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
        author: MOCK_USERS[3],
      },
      {
        _id: 'upd_4',
        status: 'In Progress',
        note: 'Patching crew mobilized with cold mix asphalt. Barricading set up.',
        createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
        author: MOCK_USERS[1],
      },
    ],
  },
  {
    _id: '661a00000000000000000002',
    title: 'Water pipeline burst flooding residential lane',
    description: 'Clean drinking water gushing out onto the road at high pressure. Water entering ground-floor compounds and being wasted for 8+ hours.',
    category: MOCK_CATEGORIES[2],
    assignedDepartment: MOCK_DEPARTMENTS[2],
    assignedFieldWorker: null,
    citizen: 'user_citizen',
    status: 'Resolved',
    priority: 'Critical',
    location: {
      type: 'Point',
      coordinates: [79.0652, 21.1425],
    },
    landmark: 'Lane 4, Near Children Park, Dharampeth',
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    updates: [
      {
        _id: 'upd_21',
        status: 'Submitted',
        note: 'Emergency complaint registered by resident.',
        createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
        author: MOCK_USERS[0],
      },
      {
        _id: 'upd_22',
        status: 'In Progress',
        note: 'Sluice valve shut down and main pipe collar repaired.',
        createdAt: new Date(Date.now() - 10 * 3600000).toISOString(),
        author: { name: 'Water Emergency Crew', role: 'field_worker' },
      },
      {
        _id: 'upd_23',
        status: 'Resolved',
        note: 'Pipe welding and pressure test completed successfully. Road backfilled. Awaiting citizen confirmation.',
        createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        author: { name: 'Water Emergency Crew', role: 'field_worker' },
      },
    ],
  },
  {
    _id: '661a00000000000000000003',
    title: 'Garbage pile overflow near vegetable market',
    description: 'Community dumpster overflowing for 3 days. Cattle and stray animals scattering refuse across the main road creating foul smell.',
    category: MOCK_CATEGORIES[1],
    assignedDepartment: MOCK_DEPARTMENTS[1],
    assignedFieldWorker: MOCK_USERS[2], // Anil Kamble
    citizen: 'user_citizen',
    status: 'Assigned',
    priority: 'Normal',
    location: {
      type: 'Point',
      coordinates: [79.0831, 21.1610],
    },
    landmark: 'Behind Sadar Weekly Vegetable Market, Nagpur',
    createdAt: new Date(Date.now() - 14 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    updates: [
      {
        _id: 'upd_31',
        status: 'Submitted',
        note: 'Sanitation complaint submitted with photos.',
        createdAt: new Date(Date.now() - 14 * 3600000).toISOString(),
        author: MOCK_USERS[0],
      },
      {
        _id: 'upd_32',
        status: 'Assigned',
        note: 'Hydraulic tipper truck route scheduled for clearing.',
        createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
        author: MOCK_USERS[3],
      },
    ],
  },
  {
    _id: '661a00000000000000000004',
    title: 'Series of 5 streetlights not functioning on Ring Road',
    description: 'Dark stretch of approximately 300 meters between medical square flyover and junction. Multiple close collisions reported at night.',
    category: MOCK_CATEGORIES[3],
    assignedDepartment: MOCK_DEPARTMENTS[3],
    assignedFieldWorker: null,
    citizen: 'user_citizen',
    status: 'Submitted',
    priority: 'High',
    location: {
      type: 'Point',
      coordinates: [79.0984, 21.1215],
    },
    landmark: 'Outer Ring Road, Near Medical Square Flyover',
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    updates: [
      {
        _id: 'upd_41',
        status: 'Submitted',
        note: 'Streetlight outage logged into central municipal portal.',
        createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
        author: MOCK_USERS[0],
      },
    ],
  },
  {
    _id: '661a00000000000000000005',
    title: 'Damaged storm drain cover replaced and cemented',
    description: 'Broken concrete slab over storm drain replaced with heavy-duty cast iron grate. Tested for vehicle load.',
    category: MOCK_CATEGORIES[4],
    assignedDepartment: MOCK_DEPARTMENTS[0],
    assignedFieldWorker: MOCK_USERS[1],
    citizen: 'user_citizen',
    status: 'Closed',
    priority: 'Normal',
    location: {
      type: 'Point',
      coordinates: [79.0711, 21.1390],
    },
    landmark: 'Ramdaspeth Canal Road, Near Cafe',
    createdAt: new Date(Date.now() - 120 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    updates: [
      {
        _id: 'upd_51',
        status: 'Submitted',
        note: 'Reported by resident.',
        createdAt: new Date(Date.now() - 120 * 3600000).toISOString(),
        author: MOCK_USERS[0],
      },
      {
        _id: 'upd_52',
        status: 'Resolved',
        note: 'Grate replaced and cured.',
        createdAt: new Date(Date.now() - 80 * 3600000).toISOString(),
        author: MOCK_USERS[1],
      },
      {
        _id: 'upd_53',
        status: 'Closed',
        note: 'Citizen confirmed work was satisfactory.',
        createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
        author: MOCK_USERS[0],
      },
    ],
  },
]

export const NAGPUR_LOCATIONS = [
  { name: 'Dharampeth Main Road', latitude: 21.1425, longitude: 79.0652 },
  { name: 'Sitabuldi Metro Station', latitude: 21.1458, longitude: 79.0882 },
  { name: 'Sadar Residency Road', latitude: 21.1610, longitude: 79.0831 },
  { name: 'Medical Square / Ring Rd', latitude: 21.1215, longitude: 79.0984 },
  { name: 'Wardha Road / Khamla', latitude: 21.1090, longitude: 79.0680 },
  { name: 'Itwari / Gandhibagh Market', latitude: 21.1550, longitude: 79.1120 },
]
