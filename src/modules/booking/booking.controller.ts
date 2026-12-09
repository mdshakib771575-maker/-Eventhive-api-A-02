
import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import AppError from "../../utils/appError";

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

const getMyBookings = async (req: Request, res: Response) => {
  const userId = req.user!.id;

  const result = await bookingService.getMyBookings(userId);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const bookingId = Number(req.params.id);
  const userId = req.user!.id;

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  await bookingService.cancelBooking(bookingId, userId);

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: null,
  });
};



export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking
};
