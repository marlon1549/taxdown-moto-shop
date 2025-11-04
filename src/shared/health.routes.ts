import { Router } from "express";
import { HealthController } from "./HealthController";

const healthController = new HealthController();
const router = Router();

router.get('/', healthController.checkHealth);

export default router;