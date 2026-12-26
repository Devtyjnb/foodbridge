import multer from 'multer';

const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 3 },
  fileFilter: (req, file, done) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    done(allowed ? null : new Error('Only JPG, PNG or WebP images'), allowed);
  },
}).array('images', 3);

export function uploadImages(req, res, next) {
  parser(req, res, (error) => {
    if (error) error.status = 400;
    next(error);
  });
}