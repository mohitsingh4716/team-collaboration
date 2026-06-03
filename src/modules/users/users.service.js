import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AppError } from '../../middlewares/error.js';
import * as userRepository from './users.repository.js';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const register = async (email, password, name) => {
  const existingUser = await userRepository.getUserByEmail(email);
  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = await userRepository.createUserAndProfile(email, hashedPassword, name);

  const token = generateToken({ id: userId, email });
  return { user: { id: userId, email, name }, token };
};

export const login = async (email, password) => {
  const user = await userRepository.getUserByEmail(email);
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = generateToken(user);
  const profile = await userRepository.getUserById(user.id);

  return { user: { id: user.id, email: user.email, name: profile?.name }, token };
};

export const getProfile = async (userId) => {
  const user = await userRepository.getUserById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

export const updateProfile = async (userId, data) => {
  const updatedProfile = await userRepository.updateProfile(userId, data);
  if (!updatedProfile) {
    throw new AppError('User profile not found', 404);
  }
  return updatedProfile;
};
