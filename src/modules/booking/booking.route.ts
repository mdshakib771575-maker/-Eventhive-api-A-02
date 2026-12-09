import { Router } from "express";

import { authMiddleware } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const bookingRouter = Router();

bookingRouter.post(
    "/",
    authMiddleware.verifyToken,
    bookingController.createBooking,
);

bookingRouter.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getMyBookings,
);

bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking,
);


export default bookingRouter;