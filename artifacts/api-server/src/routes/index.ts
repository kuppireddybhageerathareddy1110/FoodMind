import { Router, type IRouter } from "express";
import healthRouter from "./health";
import trucksRouter from "./trucks";
import menuRouter from "./menu";
import ordersRouter from "./orders";
import bookingsRouter from "./bookings";
import chatRouter from "./chat";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(trucksRouter);
router.use(menuRouter);
router.use(ordersRouter);
router.use(bookingsRouter);
router.use(chatRouter);
router.use(adminRouter);

export default router;
