import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login, logout, getMe, updateMe } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { registerSchema, loginSchema, profileSchema } from '../validators/authValidators.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many attempts. Try again in 15 minutes.' },
});

router.post('/register', limiter, validate(registerSchema), register);
router.post('/login', limiter, validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.patch('/me', requireAuth, validate(profileSchema), updateMe);

export default router;