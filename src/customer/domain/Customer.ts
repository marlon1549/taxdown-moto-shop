export type UserRole = 'client' | 'admin';

export interface Customer {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    address: string;
    password?: string;
    role: UserRole;
    availableCredit: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface CustomerRepository {
    create(customer: Customer): Promise<Customer>;
    findById(id: string): Promise<Customer | null>;
    findByEmail(email: string): Promise<Customer | null>;
    findAll(): Promise<Customer[]>;
    update(id: string, updates: Partial<Customer>): Promise<Customer | null>;
    delete(id: string): Promise<boolean>;
    addCredit(id: string, amount: number): Promise<Customer | null>;
    findAllOrderByCredit(): Promise<Customer[]>;
}