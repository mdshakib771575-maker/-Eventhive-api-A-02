
import express, { type Request, type Response } from "express";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import globalErrorHandler from "./middleware/globalErrorHandler";
import bookingRouter from "./modules/booking/booking.route";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));



app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);


app.get("/", (req:Request, res:Response) => {
  res.send({ message: "Hello World!" });
});

app.use(globalErrorHandler);



export default app;
