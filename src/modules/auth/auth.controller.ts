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


const loginUser = async (req: Request, res: Response) => {
    try {

        const result = await authService.loginUserViaDB(req.body);

        if (!result.user || !result.passwordFlag) {
            res.status(401).json({success: false, message: "Invalid email or password"});
            return;
        }
        
        res.status(200).json({success: true, message: "Login successful", data: {token: "sample", user: result.user}});
        
        
    } catch (error) {
        console.log(error)
    }


}


export const authController = {
    signupUser,
    loginUser,
}