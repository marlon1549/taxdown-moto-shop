import { Router } from 'express';
import { AuthController } from './AuthController';
import { CustomerService } from '../customer/application/CustomerService';
import { MongoCustomerRepository } from '../customer/infrastructure/database/MongoCustomerRepository';

const repository = new MongoCustomerRepository();
const customerService = new CustomerService(repository);
const authController = new AuthController(customerService);

const authRouter = Router();

authRouter.post('/signup', authController.register);
authRouter.post('/login', authController.login);

export default authRouter;