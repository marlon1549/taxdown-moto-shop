import { ErrorMessages } from "../../shared/messages/errorMessages";


export class UserNotFoundError extends Error {
    constructor(id: string) {
        super(ErrorMessages.CUSTOMER_NOT_FOUND(id));
        this.name = 'UserNotFoundError';
    }
}


export class InvalidRoleError extends Error {
    constructor(role: string) {
        super(`El rol '${role}' no es válido. Los roles permitidos son 'admin' o 'client'.`);
        this.name = 'InvalidRoleError';
    }
}


export class SelfPromotionError extends Error {
    constructor(userId: string) {
        super(`El usuario ${userId} no puede modificar su propio rol.`);
        this.name = 'SelfPromotionError';
    }
}