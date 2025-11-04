import { Request, Response } from 'express';
import { UserService } from '../../application/UserService';
import { ErrorMessages } from '../../../shared/messages/errorMessages';
import { ErrorCodes } from '../../../shared/errorCodes';
import { UserRole } from '../../../customer/domain/Customer';
import { UserNotFoundError, InvalidRoleError } from '../../domain/UserErrors';
import { UserSuccessMessages } from '../../../shared/messages/userSuccessMessages';

export class UserController {
    private userService: UserService;

    constructor(userService: UserService) {
        this.userService = userService;
    }

    private handleApiError(res: Response, error: any, id?: string) {

        if (error instanceof UserNotFoundError) {
            return res.status(404).json({
                success: false,
                statusCode: 404,
                message: ErrorMessages.CUSTOMER_NOT_FOUND(id || 'desconocido'),
                code: ErrorCodes.CUSTOMER_NOT_FOUND,
                data: null,
            });
        }

        if (error instanceof InvalidRoleError || error.name === 'ValidationError') {
            const message = error instanceof InvalidRoleError ? error.message : ErrorMessages.VALIDATION_ERROR;

            return res.status(400).json({
                success: false,
                statusCode: 400,
                message: message,
                code: ErrorCodes.BAD_REQUEST,
                data: null,
                details: error.message,
            });
        }

        res.status(500).json({
            success: false,
            statusCode: 500,
            message: ErrorMessages.INTERNAL_SERVER_ERROR,
            code: ErrorCodes.INTERNAL_SERVER_ERROR,
            details: error.message,
        });
    }

    findAll = async (req: Request, res: Response) => {
        try {
            const users = await this.userService.findAll();
            const successResponse = UserSuccessMessages.USERS_LISTED as any;

            return res.status(successResponse.statusCode).json({
                success: true,
                statusCode: successResponse.statusCode,
                message: successResponse.message,
                data: users
            });

        } catch (error: any) {
            this.handleApiError(res, error);
        }
    };

    updateUserRole = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { role } = req.body;

        try {
            const updatedUser = await this.userService.updateRole(id, role as UserRole);

            const successResponse = (UserSuccessMessages.ROLE_UPDATED as Function)(
                updatedUser.email,
                updatedUser.role
            );

            return res.status(200).json({
                success: true,
                statusCode: successResponse.statusCode,
                message: successResponse.message,
                data: updatedUser
            });
        } catch (error: any) {
            this.handleApiError(res, error, id);
        }
    };
}