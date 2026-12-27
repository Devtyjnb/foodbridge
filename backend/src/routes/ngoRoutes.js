import { Router } from 'express';
import { getProfile, resubmit } from '../controllers/ngoController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ngoDetailsSchema } from '../validators/adminValidators.js';

const router = Router();
router.use(requireAuth, requireRole('ngo'));

router.get('/profile', getProfile);
router.put('/profile', validate(ngoDetailsSchema), resubmit);

export default router;