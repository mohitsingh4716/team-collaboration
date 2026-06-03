import { AppError } from '../../middlewares/error.js';
import * as orgRepository from './organizations.repository.js';
import * as userRepository from '../users/users.repository.js';

export const createOrganization = async (name, userId) => {
  return await orgRepository.createOrganization(name, userId);
};

export const getOrganizationsByUser = async (userId) => {
  return await orgRepository.getOrganizationsByUser(userId);
};

export const getOrganizationById = async (orgId, userId) => {
  const member = await orgRepository.getMember(orgId, userId);
  if (!member) {
    throw new AppError('Organization not found or access denied', 404);
  }
  return await orgRepository.getOrganizationById(orgId);
};

export const updateOrganization = async (orgId, data, userId) => {
  const member = await orgRepository.getMember(orgId, userId);
  if (!member || member.role !== 'admin') {
    throw new AppError('Access denied: Requires admin role', 403);
  }
  
  const updatedOrg = await orgRepository.updateOrganization(orgId, data);
  if (!updatedOrg) {
    throw new AppError('Organization not found', 404);
  }
  return updatedOrg;
};

export const addMember = async (orgId, email, role, adminId) => {
  const adminMember = await orgRepository.getMember(orgId, adminId);
  if (!adminMember || adminMember.role !== 'admin') {
    throw new AppError('Access denied: Requires admin role', 403);
  }

  const userToAdd = await userRepository.getUserByEmail(email);
  if (!userToAdd) {
    throw new AppError('User with provided email not found', 404);
  }

  const memberRes = await orgRepository.addMember(orgId, userToAdd.id, role);
  if (!memberRes) {
    throw new AppError('User is already a member', 400);
  }

  return memberRes;
};

export const getMembers = async (orgId, userId) => {
  const member = await orgRepository.getMember(orgId, userId);
  if (!member) {
    throw new AppError('Organization not found or access denied', 404);
  }
  return await orgRepository.getMembers(orgId);
};

export const removeMember = async (orgId, memberIdToRemove, requesterId) => {
  const requester = await orgRepository.getMember(orgId, requesterId);
  
  // A user can remove themselves (leave), or an admin can remove others
  if (!requester || (requester.user_id !== memberIdToRemove && requester.role !== 'admin')) {
    throw new AppError('Access denied', 403);
  }

  // Prevent admin from removing themselves if they are the owner (Optional complexity here, but good practice. For now, simple remove)
  await orgRepository.removeMember(orgId, memberIdToRemove);
};
