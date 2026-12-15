/**
 * Validates and normalizes URLs
 * @param {string} inputUrl
 * @returns {string|null} Normalized URL or null if invalid
 */
const sanitizeUrl = (inputUrl) => {
  if (!inputUrl || typeof inputUrl !== 'string') return null;
  const trimmed = inputUrl.trim();

  // Allow http or https; default to https if protocol is missing
  const formatted = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(formatted);
    // Must have a valid hostname containing a dot
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.href;
  } catch (err) {
    return null;
  }
};

module.exports = sanitizeUrl;
