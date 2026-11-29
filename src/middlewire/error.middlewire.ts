import type { Request, Response, NextFunction} from "express";

const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction)=> {
    res.status(500).json({sucess: false, message: err.message || "Internal server error"});
}


export default globalErrorHandler;