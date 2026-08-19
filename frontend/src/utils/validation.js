// Validation helper utilities for SHAWTY

export const isValidUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const trimmed = url.trim();
    // Allow URLs with or without http(s) protocol for user convenience, but standard URL parser check
    const formatted = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(formatted);
    return Boolean(parsed.hostname && parsed.hostname.includes('.'));
  } catch (err) {
    return false;
  }
};

export const isValidEmail = (email) => {
  if (!email) return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
};

export const evaluatePasswordStrength = (password) => {
  if (!password) return { score: 0, label: 'Empty', checks: {} };

  const checks = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  let label = 'Weak';
  let color = '#B91C1C'; // Red
  let percent = 33;

  if (passedCount >= 4 && password.length >= 8) {
    label = 'Strong';
    color = '#15803D'; // Green
    percent = 100;
  } else if (passedCount >= 2) {
    label = 'Medium';
    color = '#D97706'; // Amber
    percent = 66;
  }

  return {
    score: passedCount,
    label,
    color,
    percent,
    checks,
  };
};
