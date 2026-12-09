/**
 * Site-wide configuration.
 * Replace placeholder values with real NMC data when available.
 */
const site = {
  name: 'NMC Civic Portal',
  cityName: 'Nagpur Municipal Corporation',
  shortName: 'NMC',
  helpline: '0712-2567890',       // Placeholder — replace with the real NMC helpline
  emergencyNumber: '112',         // India's universal emergency number
  defaultMapCenter: [21.1458, 79.0882], // Nagpur, Maharashtra
  defaultMapZoom: 13,
  // Feature flags — set to true when the backend supports them
  FEATURES: {
    payments: false,
    notifications: false,
    photoUpload: false,
    drafts: false,
    multiLanguage: false,
  },
}

export default site
