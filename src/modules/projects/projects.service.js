import { AppError } from '../../middlewares/error.js';
import * as projectRepo from './projects.repository.js';
import * as orgRepo from '../organizations/organizations.repository.js';

const checkOrgAccess = async (orgId, userId) => {
  const member = await orgRepo.getMember(orgId, userId);
  if (!member) {
    throw new AppError('Access denied', 403);
  }
  return member;
};

const checkProjectAccess = async (projectId, userId) => {
  const project = await projectRepo.getProjectById(projectId);
  if (!project) throw new AppError('Project not found', 404);
  await checkOrgAccess(project.organization_id, userId);
  return project;
};

export const createProject = async (orgId, name, userId) => {
  const member = await checkOrgAccess(orgId, userId);
  if (member.role !== 'admin') {
    throw new AppError('Access denied: admins only', 403);
  }
  return await projectRepo.createProject(orgId, name);
};

export const getProjects = async (orgId, filters, pagination, userId) => {
  await checkOrgAccess(orgId, userId);
  
  const limit = pagination.limit;
  const offset = (pagination.page - 1) * limit;

  return await projectRepo.getProjects(orgId, filters, { limit, offset });
};

export const getProjectById = async (projectId, userId) => {
  return await checkProjectAccess(projectId, userId);
};

export const updateProject = async (projectId, data, userId) => {
  const project = await checkProjectAccess(projectId, userId);
  const member = await orgRepo.getMember(project.organization_id, userId);
  
  if (member.role !== 'admin') {
    throw new AppError('Access denied: admins only', 403);
  }
  return await projectRepo.updateProject(projectId, data);
};

export const deleteProject = async (projectId, userId) => {
  const project = await checkProjectAccess(projectId, userId);
  const member = await orgRepo.getMember(project.organization_id, userId);
  
  if (member.role !== 'admin') {
    throw new AppError('Access denied: admins only', 403);
  }
  await projectRepo.deleteProject(projectId);
};
