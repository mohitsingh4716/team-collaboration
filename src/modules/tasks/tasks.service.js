import { AppError } from '../../middlewares/error.js';
import * as taskRepo from './tasks.repository.js';
import * as projectRepo from '../projects/projects.repository.js';
import * as orgRepo from '../organizations/organizations.repository.js';

const checkProjectAccess = async (projectId, userId) => {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) throw new AppError('Project not found', 404);
  
  const member = await orgRepo.getMember(project.organization_id, userId);
  if (!member) {
    throw new AppError('Access denied', 403);
  }
  return { project, member };
};

const checkTaskAccess = async (taskId, userId) => {
  const task = await taskRepo.getTaskById(taskId);
  if (!task) throw new AppError('Task not found', 404);
  const { project, member } = await checkProjectAccess(task.project_id, userId);
  return { task, project, member };
};

export const createTask = async (data, userId) => {
  await checkProjectAccess(data.project_id, userId);
  return await taskRepo.createTask(data);
};

export const getTasks = async (projectId, filters, pagination, userId) => {
  await checkProjectAccess(projectId, userId);
  const limit = pagination.limit;
  const offset = (pagination.page - 1) * limit;

  return await taskRepo.getTasks(projectId, filters, { limit, offset });
};

export const getTaskById = async (taskId, userId) => {
  const { task } = await checkTaskAccess(taskId, userId);
  return task;
};

export const updateTask = async (taskId, data, userId) => {
  await checkTaskAccess(taskId, userId);
  return await taskRepo.updateTask(taskId, data);
};

export const deleteTask = async (taskId, userId) => {
  const { member } = await checkTaskAccess(taskId, userId);
  if (member.role !== 'admin') {
    throw new AppError('Access denied: Admins only can delete tasks', 403);
  }
  await taskRepo.deleteTask(taskId);
};

export const getTaskStats = async (projectId, userId) => {
  await checkProjectAccess(projectId, userId);
  return await taskRepo.getTaskStats(projectId);
};
