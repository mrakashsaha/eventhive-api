import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";
import jwt from "jsonwebtoken"
import config from "../../config";
import AppError from "../../utils/appError";
import { pool } from "../../db/dbConfig";

const signupUser = async (req: Request, res: Response, next: NextFunction) => {
    try {

        if (!req.body.name || !req.body.email || !req.body.password) {
            throw new AppError(400, "Validation failure, Please input name, email and password")


        }

        const existingUser = await pool.query(`
        SELECT (email)
        FROM users
        WHERE email = $1;
        `, [req.body.email]);

        if (existingUser.rowCount !== 0) {
            throw new AppError(409, "Email already registered");
        }

        const result = await authService.signupUserIntoDB(req.body);

        res.status(201).json({ sucess: true, message: "User registered successfully", data: result })


    } catch (error: any) {

        if (error.code === "23505") {
            return next(new AppError(409, "Email already registered"));

        }

        next(error);

    }
}


const loginUser = async (req: Request, res: Response, next: NextFunction) => {
    try {

        if (!req.body.email || !req.body.password) {
            throw new AppError(400, "Validation failure, Please input email and password")
        }

        const result = await authService.loginUserViaDB(req.body);

        if (!result.user || !result.passwordFlag) {
            throw new AppError(401, "Invalid email or password");
        }

        const jwtPayload = { id: result.user.id, role: result.user.role }

        const accessToken = jwt.sign(jwtPayload, config.jwtSecret, { expiresIn: config.jwtExpIn });

        res.status(200).json({ success: true, message: "Login successful", data: { token: accessToken, user: result.user } });


    } catch (error) {
        next(error)
    }


}


export const authController = {
    signupUser,
    loginUser,
}