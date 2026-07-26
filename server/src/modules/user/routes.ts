import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { UserController } from './controller.js';
import { UserRepository } from './repository.js';
import { loginSchema, registerSchema } from './schemas.js';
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
