
import type { Request, Response } from "express";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response) => {
  const result = await bookingService.createBooking(
    req.body,
    req.user!.id,
  );

  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    data: result,
  });
};




export const bookingController = {
  createBooking,
};
