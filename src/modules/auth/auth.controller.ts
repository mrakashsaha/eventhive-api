import type { Request, Response } from "express";
import { authService } from "./auth.service";

const signupUser = async (req: Request, res: Response) => {
    try {

        const result = await authService.signupUserIntoDB(req.body);

        res.status(201).json({ sucess: true, message: "User registered successfully", data: result })


    } catch (error: any) {

        if (error.code === "23505") {
            res.status(409).json({ success: false, message: "Email already registered" })

        }
        
        else {
            res.status(400).json({ success: false, message: error.message})
        }



    }
}


export const authController = {
    signupUser,
}