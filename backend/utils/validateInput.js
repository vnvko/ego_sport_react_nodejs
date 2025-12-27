// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password (minimum 6 characters)
const validatePassword = (password) => {
  return password && password.length >= 6;
};

// Validate phone number (Vietnamese format)
const validatePhone = (phone) => {
  const phoneRegex = /^(0|\+84)[0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Sanitize string (remove special characters)
const sanitizeString = (str) => {
  return str.replace(/[<>]/g, '');
};

// Generate slug from string
const generateSlug = (str) => {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  sanitizeString,
  generateSlug
};