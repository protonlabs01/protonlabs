import { Router } from 'express';
import {
  registerCustomer,
  loginCustomer,
  loginAdmin,
  refreshAccessToken,
  logoutAdmin,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', registerCustomer);

router.post('/login/customer', loginCustomer);

router.post('/login/admin', loginAdmin);

router.post('/refresh', refreshAccessToken);

router.post('/logout/admin', logoutAdmin);

export default router;
