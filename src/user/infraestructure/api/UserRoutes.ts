import { Router } from 'express';
import { UserController } from './UserController';
import { MongoUserRepository } from '../database/MongoUserRepository';
import { UserService } from '../../application/UserService';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';
import { authorizeRole } from '../../../shared/middleware/roleMiddleware';

const userRepository = new MongoUserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const router = Router();


router.get(
    '/',
    authMiddleware,
    authorizeRole('admin'),
    userController.findAll
);


router.patch(
    '/:id/role',
    authMiddleware,
    authorizeRole('admin'),
    userController.updateUserRole
);


export default router;