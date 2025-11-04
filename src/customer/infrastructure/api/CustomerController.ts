import { Request, Response } from 'express';
import { CustomerService } from '../../application/CustomerService';
import { CustomerAlReadyExists, CustomerNotFoundError, InvalidCreditAmountError } from '../../domain/CustomerErrors';
import { ErrorCodes } from '../../../shared/errorCodes';
import { ErrorMessages } from '../../../shared/messages/errorMessages';
import { SuccessMessages } from '../../../shared/messages/successMessages';
import { Customer } from '../../domain/Customer';

export class CustomerController {
    private service: CustomerService;

    constructor(service: CustomerService) {
        this.service = service;
    }

    private handleApiError(res: Response, error: any, id?: string) {

        if (error instanceof CustomerAlReadyExists) {
            return res.status(409).json({
                success: false,
                statusCode: 409,
                message: error.message,
                code: ErrorCodes.CUSTOMER_ALREADY_EXISTS,
                data: null,
            });
        }

        if (error instanceof CustomerNotFoundError) {
            return res.status(404).json({
                success: false,
                statusCode: 404,
                message: ErrorMessages.CUSTOMER_NOT_FOUND(id || 'desconocido'),
                code: ErrorCodes.CUSTOMER_NOT_FOUND,
                data: null,
            });
        }

        if (error.name === 'ValidationError' || error instanceof InvalidCreditAmountError) {
            return res.status(400).json({
                success: false,
                statusCode: 400,
                message: error instanceof InvalidCreditAmountError ? error.message : ErrorMessages.VALIDATION_ERROR,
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


    createCustomer = async (req: Request, res: Response) => {
        try {
            const customer = await this.service.createProfile(req.body);
            const successResponse = SuccessMessages.CUSTOMER_CREATED;

            return res.status(successResponse.statusCode).json({
                success: true,
                statusCode: successResponse.statusCode,
                message: successResponse.message,
                data: customer
            });
        } catch (error: any) {
            this.handleApiError(res, error);
        }
    };

    getCustomers = async (req: Request, res: Response) => {
        try {
            let customers: Customer[];
            if (req.query.orderBy === 'credit') {
                customers = await this.service.findAllOrderByCredit();
            } else {
                customers = await this.service.findAll();
            }

            const successResponse = SuccessMessages.CUSTOMER_LISTED;

            return res.status(successResponse.statusCode).json({
                success: true,
                statusCode: successResponse.statusCode,
                message: successResponse.message,
                data: customers
            });
        } catch (error: any) {
            this.handleApiError(res, error);
        }
    }

    addCredit = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { amount } = req.body;

        try {
            const updatedCustomer = await this.service.addCredit(id, amount);
            const successResponse = SuccessMessages.CUSTOMER_CREDIT_ADDED;

            return res.status(successResponse.statusCode).json({
                success: true,
                statusCode: successResponse.statusCode,
                message: successResponse.message,
                data: updatedCustomer,
            })

        } catch (error: any) {
            this.handleApiError(res, error, id);
        }
    }

    updateCustomer = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const updateCustomer = await this.service.update(id, req.body);
            const successResponse = SuccessMessages.CUSTOMER_UPDATED;

            return res.status(successResponse.statusCode).json({
                success: true,
                statusCode: successResponse.statusCode,
                message: successResponse.message,
                data: updateCustomer,
            })

        } catch (error: any) {
            this.handleApiError(res, error, id);
        }
    }

    deleteCustomer = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            await this.service.delete(id);
            return res.status(204).send();
        } catch (error: any) {
            this.handleApiError(res, error, id);
        }
    };

}