
import type { Request, Response } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/appError";

const createEvent = async (req: Request, res: Response) => {
  try {
  const result = await eventService.createEvent(
      req.body,
      req.user!.id,
    );  

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  const search =
    typeof req.query.search === "string"
      ? req.query.search
      : undefined;

  const result = await eventService.getAllEvents(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
};



const updateEvent = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const result = await eventService.updateEvent(
    eventId,
    req.body,
    req.user!.id,
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: result,
  });
};



const getSingleEvent = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const result = await eventService.getSingleEvent(eventId);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);
  const organizerId = req.user!.id;

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  await eventService.deleteEvent(eventId, organizerId);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};



export const eventController = {
  createEvent,
  getAllEvents,
  updateEvent,
  getSingleEvent,
  deleteEvent
};