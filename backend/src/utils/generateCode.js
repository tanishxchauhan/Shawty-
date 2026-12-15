const crypto = require('crypto');

/**
 * Generate a random alphanumeric short code
 * @param {number} length Default length is 6 characters
 * @returns {string} URL-safe alphanumeric short code
 */
const generateCode = (length = 6) => {
  const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters[bytes[i] % characters.length];
  }
  return result;
};

module.exports = generateCode;
