/**
 * Offline / dev demo mock data for NMC Civic Portal.
 * Ensures the entire web app is interactive and responsive even without a live MongoDB connection.
 */

export const MOCK_DEPARTMENTS = [
  { _id: 'dept_roads', name: 'Roads & Traffic', description: 'Potholes, broken asphalt, traffic signals & medians', contactEmail: 'roads@nmc.gov.in' },
  { _id: 'dept_waste', name: 'Solid Waste Management', description: 'Garbage dumps, overflow dustbins, road sweeping', contactEmail: 'waste@nmc.gov.in' },
  { _id: 'dept_water', name: 'Water Supply', description: 'Water pipeline leakages, low pressure, contaminated water', contactEmail: 'water@nmc.gov.in' },
  { _id: 'dept_lighting', name: 'Street Lighting', description: 'Dark zones, broken poles, exposed live wiring', contactEmail: 'lighting@nmc.gov.in' },
  { _id: 'dept_health', name: 'Health & Sanitation', description: 'Dengue hotspots, pest control, open sewer drainage', contactEmail: 'health@nmc.gov.in' },
]

export const MOCK_CATEGORIES = [
  { _id: 'cat_pothole', name: 'Pothole on Main Road', defaultDepartment: 'dept_roads' },
  { _id: 'cat_garbage', name: 'Garbage Pile / Dump', defaultDepartment: 'dept_waste' },
  { _id: 'cat_water', name: 'Water Pipeline Leakage', defaultDepartment: 'dept_water' },
  { _id: 'cat_light', name: 'Streetlight Not Working', defaultDepartment: 'dept_lighting' },
  { _id: 'cat_footpath', name: 'Damaged Footpath', defaultDepartment: 'dept_roads' },
  { _id: 'cat_drain', name: 'Open Drain Overflow', defaultDepartment: 'dept_health' },
]

export const MOCK_USERS = [
  { _id: '661000000000000000000001', id: '661000000000000000000001', name: 'Admin Officer', email: 'admin@nmc.gov.in', role: 'admin', phone: '9876543210' },
  { _id: '661000000000000000000002', id: '661000000000000000000002', name: 'Municipal Staff Officer', email: 'staff@nmc.gov.in', role: 'staff', department: MOCK_DEPARTMENTS[0], phone: '9876543211' },
  { _id: '661000000000000000000003', id: '661000000000000000000003', name: 'Field Worker Ramesh', email: 'worker@nmc.gov.in', role: 'field_worker', department: MOCK_DEPARTMENTS[0], phone: '9876543212' },
  { _id: '661000000000000000000004', id: '661000000000000000000004', name: 'Citizen Resident', email: 'citizen@example.com', role: 'citizen', phone: '9876543213' },
]

export const MOCK_COMPLAINTS = []

