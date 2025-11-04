import { Router } from 'express';
import { CustomerController } from './CustomerController';
import { CustomerService } from '../../application/CustomerService';
import { MongoCustomerRepository } from '../database/MongoCustomerRepository';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';

const repository = new MongoCustomerRepository();
const service = new CustomerService(repository);
const controller = new CustomerController(service);

const router = Router();
router.use(authMiddleware);

router.post('/', controller.createCustomer);
router.get('/', controller.getCustomers);
router.put('/:id', controller.updateCustomer);
router.delete('/:id', controller.deleteCustomer);
router.post('/:id/credit', controller.addCredit);

export default router;