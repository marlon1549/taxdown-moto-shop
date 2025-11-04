const bcrypt = require('bcryptjs');
import { Customer, CustomerRepository, UserRole } from '../domain/Customer';
import { CustomerAlReadyExists, CustomerNotFoundError, InvalidCreditAmountError, MissingRequiredFieldError } from '../domain/CustomerErrors';

export interface CustomerPayload extends Customer {
    password?: string;
}

export class CustomerService {
    private repository: CustomerRepository;

    constructor(repository: CustomerRepository) {
        this.repository = repository;
    }

    async createUserAccount(data: CustomerPayload): Promise<Customer> {
        if (!data.password) {
            throw new MissingRequiredFieldError("password");
        }

        const normalizedEmail = data.email.toLowerCase().trim();

        const existingCustomer = await this.repository.findByEmail(normalizedEmail);
        if (existingCustomer) {
            throw new CustomerAlReadyExists(data.email);
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(data.password, salt);

        const customerPayload: Customer = {
            firstName: data.firstName,
            lastName: data.lastName,
            email: normalizedEmail,
            phone: data.phone,
            address: data.address,
            password: hashedPassword,
            role: 'client' as UserRole,
            availableCredit: 0,
        } as Customer;

        return this.repository.create(customerPayload);
    }

    async createProfile(data: any): Promise<Customer> {
        const normalizedEmail = data.email.toLowerCase().trim();

        const existingCustomer = await this.repository.findByEmail(normalizedEmail);
        if (existingCustomer) {
            throw new CustomerAlReadyExists(data.email);
        }

        const mockHashedPassword = await bcrypt.hash(Math.random().toString(), 10);

        const customerPayload: Customer = {
            firstName: data.firstName,
            lastName: data.lastName,
            email: normalizedEmail,
            phone: data.phone,
            address: data.address,
            password: mockHashedPassword,
            role: 'client' as UserRole,
            availableCredit: 0,
        } as Customer;

        return this.repository.create(customerPayload);
    }

    async findById(id: string): Promise<Customer> {
        const customer = await this.repository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        return customer;
    }

    async findAll(): Promise<Customer[]> {
        return this.repository.findAll();
    }

    async update(id: string, data: Partial<Customer>): Promise<Customer> {
        const updates = { ...data };
        delete updates.availableCredit;
        delete updates.email;

        const updatedCustomer = await this.repository.update(id, updates);
        if (!updatedCustomer) {
            throw new CustomerNotFoundError(id);
        }
        return updatedCustomer;
    }

    async delete(id: string): Promise<boolean> {
        const deleted = await this.repository.delete(id);
        if (!deleted) {
            throw new CustomerNotFoundError(id);
        }
        return deleted;
    }

    async addCredit(id: string, amount: number): Promise<Customer> {
        if (typeof amount !== 'number' || amount <= 0) {
            throw new InvalidCreditAmountError(amount);
        }
        const updatedCustomer = await this.repository.addCredit(id, amount);

        if (!updatedCustomer) {
            throw new CustomerNotFoundError(id);
        }
        return updatedCustomer;
    }

    async findAllOrderByCredit(): Promise<Customer[]> {
        return this.repository.findAllOrderByCredit();
    }
}