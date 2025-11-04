import { ErrorMessages } from "../../shared/messages/errorMessages";

export class CustomerAlReadyExists extends Error {
    constructor(email: string) {
        super(ErrorMessages.CUSTOMER_ALREADY_EXISTS(email));
        this.name = 'CustomerAlreadyExistsError';
    }
}

export class CustomerNotFoundError extends Error {
    constructor(id: string) {
        super(ErrorMessages.CUSTOMER_NOT_FOUND(id));
        this.name = 'CustomerNotFoundError';
    }
}

export class InvalidCreditAmountError extends Error {
    constructor(amount: number) {
        super(ErrorMessages.INVALID_CREDIT_AMOUNT);
        this.name = 'InvalidCreditAmountError';
    }
}

export class MissingRequiredFieldError extends Error {
    constructor(field: string) {
        super(`El campo '${field}' es requerido.`);
        this.name = 'MissingRequiredFieldError';
    }
}