import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
const bcrypt = require('bcryptjs');
import { UserModel, UserDoc } from '../user/infraestructure/database/UserModel';
import { CustomerService } from '../customer/application/CustomerService';
import { CustomerAlReadyExists } from '../customer/domain/CustomerErrors';
import { UserRole } from '../customer/domain/Customer';
import { AuthMessages } from '../shared/messages/authMessages';
import { ErrorMessages } from '../shared/messages/errorMessages';
import { ErrorCodes } from '../shared/errorCodes';
import mongoose from 'mongoose';


export class AuthController {

    private customerService: CustomerService;

    constructor(customerService: CustomerService) {
        this.customerService = customerService;
    }

    private handleApiError(res: Response, error: any, email?: string) {
        if (error.code === 11000 || error instanceof CustomerAlReadyExists) {
            return res.status(409).json({
                success: false,
                statusCode: 409,
                message: ErrorMessages.CUSTOMER_ALREADY_EXISTS(email || 'desconocido'),
                code: ErrorCodes.CUSTOMER_ALREADY_EXISTS,
                details: error.message
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                statusCode: 400,
                message: ErrorMessages.VALIDATION_ERROR,
                code: ErrorCodes.BAD_REQUEST,
                details: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            statusCode: 500,
            message: ErrorMessages.INTERNAL_SERVER_ERROR,
            code: ErrorCodes.INTERNAL_SERVER_ERROR,
            details: error.message
        });
    }

    register = async (req: Request, res: Response) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: AuthMessages.MISSING_CREDENTIALS });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = new UserModel({
                email: email.toLowerCase(),
                password: hashedPassword,
                role: 'client' as UserRole,
            });
            const savedUser = await newUser.save();

            const customerData = { ...req.body, email: savedUser.email, password: savedUser.password };
            const savedCustomerProfile = await this.customerService.createProfile(customerData);

            savedUser.customerId = savedCustomerProfile.id as unknown as mongoose.Types.ObjectId;
            await savedUser.save();

            return res.status(201).json({
                success: true,
                statusCode: 201,
                message: AuthMessages.REGISTER_SUCCESS,
                data: { userId: savedUser.id, customerId: savedCustomerProfile.id, email: savedUser.email }
            });

        } catch (error: any) {
            this.handleApiError(res, error, email);
        }
    }

    login = async (req: Request, res: Response) => {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: AuthMessages.MISSING_CREDENTIALS });
        }

        const user = await UserModel.findOne({ email }).select('+password').exec() as (UserDoc & { password: string, role: UserRole }) | null;

        if (!user) {
            return res.status(401).json({ success: false, message: AuthMessages.INVALID_CREDENTIALS });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: AuthMessages.INVALID_CREDENTIALS });
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            return res.status(500).json({ success: false, message: ErrorMessages.INTERNAL_SERVER_ERROR });
        }

        const token = jwt.sign(
            { userId: user.id.toString(), role: user.role },
            secret,
            { expiresIn: '20m' }
        );

        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: AuthMessages.LOGIN_SUCCESS,
            token: token,
            expiresIn: '20m'
        });
    }
}