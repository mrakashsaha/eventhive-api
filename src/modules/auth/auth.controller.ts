import type { Request, Response } from "express";
import { authService } from "./auth.service";
import jwt from "jsonwebtoken"
import config from "../../config";

const signupUser = async (req: Request, res: Response) => {
    try {

        if (!req.body.name || !req.body.email || !req.body.password) {
            res.status(400).json({ success: false, message: "Validation failure, Please input name, email and password"});
            return;

        }

        const result = await authService.signupUserIntoDB(req.body);

        res.status(201).json({ sucess: true, message: "User registered successfully", data: result })


    } catch (error: any) {

        if (error.code === "23505") {
            res.status(409).json({ success: false, message: "Email already registered" })

        }

        else {
            res.status(400).json({ success: false, message: error.message })
        }



    }
}


const loginUser = async (req: Request, res: Response) => {
    try {

        if (!req.body.email || !req.body.password) {
            res.status(400).json({ success: false, message: "Validation failure, Please input email and password" });
            return;

        }

        const result = await authService.loginUserViaDB(req.body);

        if (!result.user || !result.passwordFlag) {
            res.status(401).json({ success: false, message: "Invalid email or password" });
            return;
        }

        const jwtPayload = {id: result.user.id, role: result.user.role}

        const accessToken = jwt.sign(jwtPayload, config.jwtSecret, {expiresIn: config.jwtExpIn});

        res.status(200).json({ success: true, message: "Login successful", data: { token: accessToken, user: result.user } });


    } catch (error: any) {
        res.status(500).json({ success: false, message: "Internal Server error", errorLog: error.message});
    }


}


export const authController = {
    signupUser,
    loginUser,
}