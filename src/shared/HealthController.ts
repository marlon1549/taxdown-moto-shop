import { Request, response, Response } from "express";
import mongoose from "mongoose";

export class HealthController {


    public checkHealth = async (req: Request, res: Response): Promise<void> => {

        const dbStatus = mongoose.connection.readyState;

        const healthCheck = {
            uptime: process.uptime(),
            message: 'OK',
            timestamp: Date.now(),
            db: 'DOWN' as 'UP' | 'DOWN',
        };

        if (dbStatus === 1) {
            healthCheck.db = 'UP';
            res.status(200).json(healthCheck);
        } else {
            healthCheck.db = 'DOWN';
            healthCheck.message = 'Service Degradation: Database connection lost.';
            res.status(503).json(healthCheck);
        }


    }
}