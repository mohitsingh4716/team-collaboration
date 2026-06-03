import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import * as schemas from './tasks.schema.js';
import * as controller from './tasks.controller.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate(schemas.createTaskSchema), controller.createTask);
router.get('/', validate(schemas.getTasksSchema), controller.getTasks);
router.get('/stats', controller.getTaskStats); // /stats?project_id=123
router.get('/:id', controller.getTaskDetails);
router.patch('/:id', validate(schemas.updateTaskSchema), controller.updateTask);
router.delete('/:id', controller.deleteTask);

export default router;
