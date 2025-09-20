import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// Environment variables for secrets and expiry times
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

// Default expiry values (used if not set in .env)
const ACCESS_EXP = process.env.ACCESS_TOKEN_EXPIRY || '15m';
const REFRESH_EXP = process.env.REFRESH_TOKEN_EXPIRY || '7d';

/**
 * Generate short-lived Access Token
 * - Contains user ID and role
 * - Used for authenticating most API requests
 */
export const generateAccessToken = ({ id, role }) => {
  const accessToken = jwt.sign({ id, role }, ACCESS_SECRET, {
    expiresIn: ACCESS_EXP,
  });

  return accessToken;
};

/**
 * Generate long-lived Refresh Token
 * - Also contains user ID and role
 * - Used to issue new access tokens without logging in again
 */
export const generateRefreshToken = ({ id, role }) => {
  const payload = { id, role };
  const refreshToken = jwt.sign(payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXP,
  });

  return refreshToken;
};

/**
 * Verify an Access Token
 * - Throws error if expired or invalid
 */
export const verifyAccessToken = (token) => jwt.verify(token, ACCESS_SECRET);

/**
 * Verify a Refresh Token
 * - Ensures only valid refresh tokens are accepted
 */
export const verifyRefreshToken = (token) => jwt.verify(token, REFRESH_SECRET);
