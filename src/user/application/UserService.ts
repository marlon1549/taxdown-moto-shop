import { User, UserRepository } from '../domain/User';
import { UserNotFoundError } from '../domain/UserErrors';
import { UserRole } from '../../customer/domain/Customer';

export class UserService {
    private userRepository: UserRepository;

    constructor(userRepository: UserRepository) {
        this.userRepository = userRepository;
    }

    async findAll(): Promise<User[]> {
        return this.userRepository.findAll();
    }

    async updateRole(userId: string, newRole: UserRole): Promise<User> {
        const updatedUser = await this.userRepository.update(userId, { role: newRole });

        if (!updatedUser) {
            throw new UserNotFoundError(userId);
        }
        return updatedUser;
    }
}