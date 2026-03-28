const verifyLicense = async (licenseNo) => {
  // Stub: Replace with actual EFDA API call or local DB check
  // e.g., fetch('https://efda.gov.et/api/verify', { licenseNo })
  return licenseNo.startsWith('EFDA-') || licenseNo.startsWith('PHARM-'); // Mock validation
};

module.exports = { verifyLicense };