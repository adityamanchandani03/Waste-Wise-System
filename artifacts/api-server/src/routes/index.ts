import { Router, type IRouter } from "express";
import healthRouter from "./health";
import binsRouter from "./bins";
import driversRouter from "./drivers";
import trucksRouter from "./trucks";
import complaintsRouter from "./complaints";
import alertsRouter from "./alerts";
import iotRouter from "./iot";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(binsRouter);
router.use(driversRouter);
router.use(trucksRouter);
router.use(complaintsRouter);
router.use(alertsRouter);
router.use(iotRouter);
router.use(analyticsRouter);

export default router;
