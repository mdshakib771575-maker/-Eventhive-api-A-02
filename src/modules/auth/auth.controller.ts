import type { Request, Response } from "express";
import { authService } from "./auth.service";



const SignUp = async (req:Request, res:Response) => {
  try {
    const result = await authService.SignUp(req.body);

    res.send({
      message: "User Registered Successfully",
      data: result,
    });
  } catch (error: unknown) {
    res.send({
      message: error instanceof Error ? error.message : "Something went wrong",
      data: error,
    });
  }
};

const Login = async (req:Request, res:Response)=>{
      try {
    const { email, password } = req.body;

    const { user, token } = await authService.Login(email, password);

    res.send({
      message: "User Logged in Successfully",
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    res.send({
      message: error instanceof Error ? error.message : "Something went wrong",
      data: error,
    });
  }
}



export const authController = { SignUp,Login };
