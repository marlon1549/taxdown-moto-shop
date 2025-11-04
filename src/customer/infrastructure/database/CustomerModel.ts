import mongoose, { Schema, Document } from 'mongoose';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CustomerDoc extends Document {
    updatedAt: Date;
    createdAt: Date;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    address: string;
    password?: { type: String, required: true }
    availableCredit: number;
}

const CustomerSchema: Schema = new Schema({
    firstName: { type: String, required: [true, 'El nombre es un dato obligatorio'] },
    lastName: { type: String, required: [true, 'El apellido es un dato obligatorio'] },
    email: {
        type: String, required: [true, 'El correo electronico es un dato obligatorio'], unique: true, validate: {
            validator: (v: string) => emailRegex.test(v),
            message: (props: any) => `${props.value} no es un formato de email válido!`
        }
    },
    phone: { type: String },
    address: { type: String, required: [true, 'La dirección es un dato obligatorio'] },
    availableCredit: { type: Number, required: true, default: 0 },
    password: {
        type: String,
        required: [true, 'La contraseña es un dato obligatorio'],
        select: false
    },
    role: {
        type: String,
        enum: ['client', 'admin'],
        required: true,
        default: 'client'
    }
}, { timestamps: true });

export const CustomerModel = mongoose.model<CustomerDoc>('Customer', CustomerSchema);