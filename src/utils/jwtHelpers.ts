
import type { JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import jwt from 'jsonwebtoken';


const generateToken = (payload: JwtPayload) => {
  return jwt.sign(payload, config.jwt_secret as string, {
    expiresIn: "1d",
  });
};

export const jwtHelpers = { generateToken };