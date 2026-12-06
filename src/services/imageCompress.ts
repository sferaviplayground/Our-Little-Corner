/**
 * Compresses an uploaded image entirely client-side to fit comfortably inside
 * a Firestore document (< 450 KB base64) without using Firebase Storage.
 */
export async function compressImageToBase64(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, or WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode the selected image.'));
    image.src = dataUrl;
  });

  const maxWidth = 800;
  const maxHeight = 1000;
  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;

  if (targetW > maxWidth) {
    targetH = Math.round((targetH * maxWidth) / targetW);
    targetW = maxWidth;
  }
  if (targetH > maxHeight) {
    targetW = Math.round((targetW * maxHeight) / targetH);
    targetH = maxHeight;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetW);
  canvas.height = Math.max(1, targetH);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression is not supported in this browser.');
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // Prefer WebP when supported, fall back to JPEG
  let quality = 0.72;
  let output = canvas.toDataURL('image/webp', quality);
  if (!output.startsWith('data:image/webp')) {
    output = canvas.toDataURL('image/jpeg', quality);
  }

  // Step down quality if still larger than ~420 KB so Firestore docs stay well under 1 MB
  while (output.length > 420_000 && quality > 0.35) {
    quality -= 0.1;
    output = output.startsWith('data:image/webp')
      ? canvas.toDataURL('image/webp', quality)
      : canvas.toDataURL('image/jpeg', quality);
  }

  if (output.length > 480_000) {
    throw new Error('This image is still too large after compression. Try a smaller photo.');
  }

  return output;
}
