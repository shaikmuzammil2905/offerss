const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'gofxnty0';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'ml_default';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

/**
 * Validates and uploads an image file to Cloudinary using the unsigned upload preset.
 * @param {File} file
 * @param {string} folder
 * @returns {Promise<{ url: string, publicId: string, width: number, height: number }>}
 */
export async function uploadImageToCloudinary(file, folder = 'offers-now') {
  if (!file) {
    throw new Error('No file selected for upload.');
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.');
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error('Image size exceeds 5MB limit.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data.error?.message || 'Cloudinary upload failed.');
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
  };
}

/**
 * Returns an optimized Cloudinary delivery URL when given a Cloudinary URL.
 * Non-Cloudinary URLs are returned unchanged.
 */
export function getOptimizedImageUrl(url, width = 800) {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || url.includes('/upload/f_auto')) {
    return url;
  }
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
}
