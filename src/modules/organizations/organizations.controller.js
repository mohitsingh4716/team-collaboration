import * as orgService from './organizations.service.js';

export const createOrganization = async (req, res) => {
  const { name } = req.body;
  const userId = req.user.id;
  const org = await orgService.createOrganization(name, userId);
  res.status(201).json(org);
};

export const getMyOrganizations = async (req, res) => {
  const userId = req.user.id;
  const orgs = await orgService.getOrganizationsByUser(userId);
  res.status(200).json(orgs);
};

export const getOrganizationDetails = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const org = await orgService.getOrganizationById(id, userId);
  res.status(200).json(org);
};

export const updateOrganization = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const updatedOrg = await orgService.updateOrganization(id, req.body, userId);
  res.status(200).json(updatedOrg);
};

export const getMembers = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const members = await orgService.getMembers(id, userId);
  res.status(200).json(members);
};

export const addMember = async (req, res) => {
  const { id } = req.params;
  const { email, role } = req.body;
  const adminId = req.user.id;
  const member = await orgService.addMember(id, email, role, adminId);
  res.status(201).json(member);
};

export const removeMember = async (req, res) => {
  const { id, memberId } = req.params;
  const requesterId = req.user.id;
  await orgService.removeMember(id, memberId, requesterId);
  res.status(204).send();
};
