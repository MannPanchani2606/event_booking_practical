import bcrypt from 'bcrypt';
import { validationResult } from 'express-validator';
import RefreshToken from '../models/RefreshToken.js';
import User from '../models/User.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

// Set bcrypt salt rounds from environment variable or default to 12
const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);

const registerUser = async (req, res, next) => {
  try {
    // Validate incoming request using express-validator
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({ errors: validationErrors.array() });
    }

    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    // Hash the password before saving to database
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
    });

    res.status(201).json({
      message: 'User created',
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

const loginHandler = async (req, res, next) => {
  try {
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({ errors: validationErrors.array() });
    }

    const { email, password: providedPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare provided password with hashed password in DB
    const isPasswordMatch = await bcrypt.compare(
      providedPassword,
      user.password
    );
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT access and refresh tokens
    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({
      id: user._id,
      role: user.role,
    });

    // Calculate refresh token expiry time
    const expiresAt = new Date(
      Date.now() + convertTimeToMs(process.env.REFRESH_TOKEN_EXPIRY || '7d')
    );

    // Store refresh token in database for revocation tracking
    await RefreshToken.create({
      user: user._id,
      token: refreshToken,
      expiresAt,
    });

    // Set refresh token in HTTP-only cookie for security
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true, // Prevent JS access to cookie
      secure: process.env.COOKIE_SECURE === 'true', // Only use HTTPS in production
      sameSite: 'lax', // Protect against CSRF attacks
      domain: process.env.COOKIE_DOMAIN,
      maxAge: convertTimeToMs(process.env.REFRESH_TOKEN_EXPIRY || '7d'),
    });

    res.json({ accessToken, refreshToken });
  } catch (error) {
    next(error);
  }
};

const refreshTokenHandler = async (req, res, next) => {
  try {
    const refreshTokenFromCookie = req.cookies?.refreshToken;
    const refreshTokenFromBody = req.body?.refreshToken;
    const refreshTokenToVerify = refreshTokenFromCookie || refreshTokenFromBody;

    if (!refreshTokenToVerify) {
      return res.status(401).json({ message: 'No refresh token provided' });
    }

    // Verify the JWT refresh token
    let verifiedPayload;
    try {
      verifiedPayload = verifyRefreshToken(refreshTokenToVerify);
    } catch (error) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Check if the token exists in DB and not revoked
    const dbRefreshToken = await RefreshToken.findOne({
      token: refreshTokenToVerify,
      revoked: false,
    });

    if (!dbRefreshToken) {
      return res
        .status(401)
        .json({ message: 'Refresh token revoked or not found' });
    }

    // Generate a new access token
    const newAccessToken = generateAccessToken({
      id: verifiedPayload.id,
      role: verifiedPayload.role,
    });

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
};

const logoutUser = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (refreshToken) {
      await RefreshToken.findOneAndUpdate(
        { token: refreshToken },
        { revoked: true }
      );
    }

    res.clearCookie('refreshToken');

    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * Convert time string (like '7d', '12h', '30m') to milliseconds
 */
function convertTimeToMs(timeString) {
  const timeValue = parseInt(timeString.slice(0, -1), 10);
  const timeUnit = timeString.slice(-1);

  switch (timeUnit) {
    case 'm':
      return timeValue * 60 * 1000;
    case 'h':
      return timeValue * 60 * 60 * 1000;
    case 'd':
      return timeValue * 24 * 60 * 60 * 1000;
    default: // fallback: if only number is given, treat as ms
      if (!isNaN(timeValue)) {
        return timeValue;
      }

      // Default to 7 days if invalid format
      return 7 * 24 * 60 * 60 * 1000;
  }
}

export {
  registerUser,
  loginHandler,
  refreshTokenHandler,
  logoutUser,
  convertTimeToMs,
};
