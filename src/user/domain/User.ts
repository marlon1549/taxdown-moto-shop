import { UserRole } from '../../customer/domain/Customer';

export interface User {
    id: string;
    email: string;
    role: UserRole;
    customerId?: string;
    createdAt: Date;
}


export interface UserRepository {
    findAll(): Promise<User[]>;
    update(userId: string, updates: Partial<User>): Promise<User | null>;

}