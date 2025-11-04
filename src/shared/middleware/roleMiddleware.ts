import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../../customer/domain/Customer';

declare global {
    namespace Express {
        interface Request {
            userRole?: UserRole;
        }
    }
}

export const authorizeRole = (requiredRole: UserRole) => {

    return (req: Request, res: Response, next: NextFunction) => {

        const userRole = req.userRole;

        if (!userRole) {
            return res.status(401).json({
                success: false,
                message: 'No autenticado o rol no encontrado en el token.'
            });
        }

        if (userRole === requiredRole) {
            next();
        } else {
            return res.status(403).json({
                success: false,
                statusCode: 403,
                message: "Acceso denegado. No tienes permisos de administrador para esta acción."
            });
        }
    };
};