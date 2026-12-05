
import express, { type Request, type Response } from "express";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req:Request, res:Response) => {
  res.send({ message: "Hello World!" });
});



export default app;
