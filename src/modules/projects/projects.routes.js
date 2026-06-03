import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import * as schemas from './projects.schema.js';
import * as controller from './projects.controller.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(schemas.createProjectSchema), controller.createProject);
router.get('/', validate(schemas.getProjectsSchema), controller.getProjects); // Note: organization_id is required logically, validate could strictly enforce it
router.get('/:id', controller.getProjectDetails);
router.patch('/:id', validate(schemas.updateProjectSchema), controller.updateProject);
router.delete('/:id', controller.deleteProject);

export default router;
