import { Router} from 'express';
import { login, register, getMe} from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const authRoutes = Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.get('/me', authMiddleware, getMe);

export default authRoutes;