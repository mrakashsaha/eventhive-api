import type { Request, Response } from "express";
import { authService } from "./auth.service";

const signupUser = async (req: Request, res: Response) => {
    try {

        const result = await authService.signupUserIntoDB(req.body);

        res.status(201).json({sucess: true, message: "User registered successfully", data: result})
        
        
    } catch (error: any) {
        
        
    }
}


export const authController = {
    signupUser,
}