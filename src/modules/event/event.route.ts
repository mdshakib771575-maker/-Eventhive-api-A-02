import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";


const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.createEvent
);

eventRouter.get("/",eventController.getAllEvents);

eventRouter.get("/:id", eventController.getSingleEvent);

eventRouter.delete(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.deleteEvent,
);

eventRouter.patch(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.updateEvent,
);




export default eventRouter;