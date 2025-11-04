import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../../customer/domain/Customer';

interface RequestWithUser extends Request {
    user?: {
        userId: string;
        role: UserRole;
    };
}

export const adminAuthMiddleware = (req: RequestWithUser, res: Response, next: NextFunction) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Acceso denegado: Token de autenticación requerido.'
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado: Se requiere rol de administrador.'
        });
    }

    next();
};