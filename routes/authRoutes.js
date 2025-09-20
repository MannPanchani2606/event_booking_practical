import express from 'express';
import { AUTH } from '../constants/routeConstant.js';
import {
  registerUser,
  loginHandler,
  refreshTokenHandler,
  logoutUser,
} from '../controllers/authController.js';

const router = express.Router();

router.post(AUTH.register, registerUser);

router.post(AUTH.login, loginHandler);

router.post(AUTH.refresh, refreshTokenHandler);

router.post(AUTH.logout, logoutUser);

export default router;
