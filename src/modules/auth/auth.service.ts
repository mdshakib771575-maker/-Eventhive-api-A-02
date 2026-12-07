import { pool } from "../../config/db";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelpers";
import type { IUser } from "./auth.interface";


const SignUp = async (payload: IUser) => {
  const { name, email, role, password } = payload;
  const userRole = role ?? "attendee";

  const hashedPassword = await passwordHelpers.hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, userRole],
  );

  return result.rows[0];
};


const Login = async (email: string, password: string) => {
  const isUserExists = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );

  const user = isUserExists.rows[0];

  if (!user || !passwordHelpers.compareHash(password, user.password)) {
    const error =  new Error("Invalid Email or Password");
    throw error;
  }

  const jwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  }

  const token = jwtHelpers.generateToken(jwtPayload);

  return { user, token };
};


export const authService = {
  SignUp,
  Login

};

