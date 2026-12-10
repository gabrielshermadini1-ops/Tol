import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = Router();
const SALT_ROUNDS = 10;
const JWT_EXPIRES_IN = '1h';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials(body, { requireMinLength = false } = {}) {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body is required' };
  }

  const { email, password } = body;

  if (typeof email !== 'string' || !email.trim()) {
    return { error: 'Email is required' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { error: 'Invalid email format' };
  }

  if (typeof password !== 'string' || !password) {
    return { error: 'Password is required' };
  }

  if (requireMinLength && password.length < 6) {
    return { error: 'Password must be at least 6 characters long' };
  }

  return { email: normalizedEmail, password };
}

router.post('/register', async (req, res) => {
  const { error: validationError, email, password } = validateCredentials(req.body, {
    requireMinLength: true,
  });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ email, passwordHash });

    return res.status(201).json({
      message: 'User registered successfully',
      user: {
        _id: user._id,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Error registering user:', error.message);
    return res.status(500).json({ message: 'Failed to register user' });
  }
});

router.post('/login', async (req, res) => {
  const { error: validationError, email, password } = validateCredentials(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('JWT_SECRET is not defined in server/.env');
    return res.status(500).json({ message: 'Server configuration error' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      jwtSecret,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Error logging in user:', error.message);
    return res.status(500).json({ message: 'Failed to log in' });
  }
});

export default router;
