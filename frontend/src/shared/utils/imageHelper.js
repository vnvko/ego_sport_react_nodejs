// Get full image URL from backend
export const getImageUrl = (imagePath) => {
  // If no imagePath provided, use frontend local placeholder (public folder)
  if (!imagePath) {
    return '/placeholder.svg';
  }
  
  // If already full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Add base URL
  const baseUrl = import.meta.env.VITE_BASE_URL || 'http://localhost:5000';
  // Ensure imagePath starts with '/'
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${baseUrl}${normalizedPath}`;
};

// Get multiple images
export const getImagesUrl = (images) => {
  if (!images || !Array.isArray(images)) {
    return [getImageUrl(null)];
  }
  
  return images.map(img => getImageUrl(img));
};

// Get first image or placeholder
export const getFirstImageUrl = (images) => {
  if (!images || !Array.isArray(images) || images.length === 0) {
    return getImageUrl(null);
  }
  
  return getImageUrl(images[0]);
};