
import express, { type Request, type Response } from "express";
import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import globalErrorHandler from "./middleware/globalErrorHandler";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));



app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);


app.get("/", (req:Request, res:Response) => {
  res.send({ message: "Hello World!" });
});

app.use(globalErrorHandler);



export default app;
