import { Router } from "express";
import { authController } from "./auth.controller";

const authRouter = Router();

authRouter.post("/signup", authController.SignUp);
authRouter.post("/login", authController.Login);


export default authRouter;
