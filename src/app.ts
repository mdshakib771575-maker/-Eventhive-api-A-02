
import express, { type Request, type Response } from "express";
import authRouter from "./modules/auth/auth.route";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use("/api/v1/auth", authRouter);

app.get("/", (req:Request, res:Response) => {
  res.send({ message: "Hello World!" });
});




export default app;
