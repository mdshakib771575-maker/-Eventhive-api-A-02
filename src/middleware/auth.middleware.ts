
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";
import AppError from "../utils/appError";

const verifyToken: RequestHandler = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        throw new Error("Access Denied! Token not found!");
    }

    try {
        const decoded = jwtHelpers.verifyToken(authHeader);
        console.log({ decoded });
        req.user = decoded as {
            id: number;
            role: "attendee" | "organizer";
        };

        next();
    } catch {
        throw new Error("Invalid or expired token.");
    }
};

const authorizedRoles = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            const error = new AppError(
                "Forbidden: You don't have access!",
                403
            );
            return next(error);
        }

        next();
    };
};

export const authMiddleware = { verifyToken, authorizedRoles };
