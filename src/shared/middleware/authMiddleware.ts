import { Request, Response, NextFunction } from 'express';
const jwt = require('jsonwebtoken');

declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Acceso denegado. Token no proporcionado.'
        });
    }

    try {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error('JWT_SECRET no está definido.');
            throw new Error('Error de configuración del servidor.');
        }

        const decoded = jwt.verify(token, secret) as { userId: string, iat: number, exp: number };
        req.userId = decoded.userId;
        next();

    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expirado. Por favor, inicie sesión de nuevo.'
            });
        }
        return res.status(403).json({
            success: false,
            message: 'Token inválido o corrupto.'
        });
    }

}