import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import * as schemas from './users.schema.js';
import * as controller from './users.controller.js';

const router = Router();

// Auth routes
router.post('/register', validate(schemas.registerSchema), controller.register);
router.post('/login', validate(schemas.loginSchema), controller.login);

// Profile routes
router.get('/profile', requireAuth, controller.getProfile);
router.patch('/profile', requireAuth, validate(schemas.updateProfileSchema), controller.updateProfile);

export default router;
