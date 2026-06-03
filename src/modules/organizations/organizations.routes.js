import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import * as schemas from './organizations.schema.js';
import * as controller from './organizations.controller.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(schemas.createOrganizationSchema), controller.createOrganization);
router.get('/', controller.getMyOrganizations);
router.get('/:id', controller.getOrganizationDetails);
router.patch('/:id', validate(schemas.updateOrganizationSchema), controller.updateOrganization);

// Membership Routes
router.get('/:id/members', controller.getMembers);
router.post('/:id/members', validate(schemas.addMemberSchema), controller.addMember);
router.delete('/:id/members/:memberId', controller.removeMember);

export default router;
