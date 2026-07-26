import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { UserController } from './controller.js';
import { UserRepository } from './repository.js';
import { loginSchema, registerSchema, updateProfileSchema } from './schemas.js';
import { UserService } from './service.js';

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

export const userRoutes = Router();

userRoutes.post(
  '/register',
  validate(registerSchema),
  userController.register.bind(userController),
);

userRoutes.post('/login', validate(loginSchema), userController.login.bind(userController));

userRoutes.get('/me', authenticate, userController.me.bind(userController));

userRoutes.patch(
  '/me',
  authenticate,
  validate(updateProfileSchema),
  userController.updateMe.bind(userController),
);
