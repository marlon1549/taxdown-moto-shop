import { User, UserRepository } from '../../domain/User';
import { UserModel, UserDoc } from './UserModel';

export class MongoUserRepository implements UserRepository {

    private mapToDomain(doc: UserDoc): User {
        return {
            id: doc._id!.toString(),
            email: doc.email,
            role: doc.role,
            customerId: doc.customerId?.toString(),
            createdAt: doc.createdAt,
        };
    }


    async findAll(): Promise<User[]> {
        const userDocs = await UserModel.find().select('-password');

        return userDocs.map(this.mapToDomain);
    }

    async update(id: string, updates: Partial<User>): Promise<User | null> {
        const updatedDoc = await UserModel.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedDoc) {
            return null;
        }

        return this.mapToDomain(updatedDoc);
    }

}