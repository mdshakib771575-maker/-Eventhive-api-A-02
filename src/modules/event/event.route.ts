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


export default eventRouter;