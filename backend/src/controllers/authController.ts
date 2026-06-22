import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User';
import { asyncHandler } from '../utils/asyncHandler';
import { createError } from '../middleware/errorHandler';

const signAccessToken = (id: string, email: string): string => {
  const secret = process.env.JWT_SECRET!;
  return jwt.sign({ id, email }, secret, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  } as jwt.SignOptions);
};

const signRefreshToken = (id: string): string => {
  const secret = process.env.JWT_REFRESH_SECRET!;
  return jwt.sign({ id }, secret, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  } as jwt.SignOptions);
};

const setRefreshCookie = (res: Response, token: string): void => {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/api/auth/refresh',
  });
};

// Validation rules
export const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and a number'),
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    return;
  }

  const { name, email, password } = req.body as { name: string; email: string; password: string };

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError('An account with this email already exists', 409);
  }

  const user = await User.create({ name, email, password });

  const accessToken = signAccessToken(String(user._id), user.email);
  const refreshToken = signRefreshToken(String(user._id));
  setRefreshCookie(res, refreshToken);

  res.status(201).json({
    message: 'Account created successfully',
    accessToken,
    user: { id: user._id, name: user.name, email: user.email },
  });
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    return;
  }

  const { email, password } = req.body as { email: string; password: string };

  // Explicitly select password since it's excluded by default
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    // Use generic message to prevent user enumeration
    throw createError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw createError('Invalid email or password', 401);
  }

  const accessToken = signAccessToken(String(user._id), user.email);
  const refreshToken = signRefreshToken(String(user._id));
  setRefreshCookie(res, refreshToken);

  res.json({
    message: 'Logged in successfully',
    accessToken,
    user: { id: user._id, name: user.name, email: user.email },
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.refreshToken as string | undefined;

  if (!token) {
    throw createError('No refresh token provided', 401);
  }

  try {
    const secret = process.env.JWT_REFRESH_SECRET!;
    const decoded = jwt.verify(token, secret) as { id: string };

    const user = await User.findById(decoded.id);
    if (!user) {
      throw createError('User not found', 401);
    }

    const accessToken = signAccessToken(String(user._id), user.email);
    res.json({ accessToken });
  } catch {
    throw createError('Invalid or expired refresh token', 401);
  }
});

export const logout = (_req: Request, res: Response): void => {
  res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
  res.json({ message: 'Logged out successfully' });
};

export const getMe = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const user = await User.findById(req.user!.id);
  if (!user) throw createError('User not found', 404);

  res.json({ user: { id: user._id, name: user.name, email: user.email } });
});
