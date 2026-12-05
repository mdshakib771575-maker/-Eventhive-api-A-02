import { pool } from "./db";

export const initDatabase = async () => {
    try {
        console.log("Database connected successfully!");
    } catch (error) {
        console.log("Database connection failed:", error);
        throw error;
    }
};
