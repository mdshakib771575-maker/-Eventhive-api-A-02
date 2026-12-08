import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";


const bookingRouter = Router();

bookingRouter.post(
    "/",
    authMiddleware.verifyToken,
    bookingController.createBooking,
);

export default bookingRouter;