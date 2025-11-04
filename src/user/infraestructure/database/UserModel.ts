import moongose, { Schema, Document } from 'mongoose';
import { UserRole } from '../../../customer/domain/Customer';
import mongoose from 'mongoose';

export interface UserDoc extends Document {
    createdAt: Date;
    email: string;
    password: string;
    role: UserRole;
    customerId?: moongose.Types.ObjectId;
}

const UserSchema: Schema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ['client', 'admin'],
        required: true,
        default: 'client'
    },

    customerId: {
        type: Schema.Types.ObjectId,
        ref: 'Customer'
    }
}, { timestamps: true });

export const UserModel = mongoose.model<UserDoc>('User', UserSchema);