import cloudinary from '../config/cloudinary.js';

const uploadOne = (file) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: 'foodbridge', allowed_formats: ['jpg', 'png', 'webp'] },
        (error, result) =>
          error ? reject(error) : resolve({ url: result.secure_url, publicId: result.public_id })
      )
      .end(file.buffer);
  });

export const removeImages = (images) =>
  Promise.allSettled(images.map((image) => cloudinary.uploader.destroy(image.publicId)));

export async function uploadAll(files = []) {
  const results = await Promise.allSettled(files.map(uploadOne));
  const uploaded = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const failed = results.find((r) => r.status === 'rejected');

  if (failed) {
    await removeImages(uploaded);
    throw failed.reason;
  }
  return uploaded;
}