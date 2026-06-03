import * as userService from './users.service.js';

export const register = async (req, res) => {
  const { email, password, name } = req.body;
  const result = await userService.register(email, password, name);
  res.status(201).json(result);
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const result = await userService.login(email, password);
  res.status(200).json(result);
};

export const getProfile = async (req, res) => {
  const userId = req.user.id;
  const profile = await userService.getProfile(userId);
  res.status(200).json(profile);
};

export const updateProfile = async (req, res) => {
  const userId = req.user.id;
  const updated = await userService.updateProfile(userId, req.body);
  res.status(200).json(updated);
};
