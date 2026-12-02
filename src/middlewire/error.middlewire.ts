import type { Request, Response, NextFunction, ErrorRequestHandler} from "express";

const globalErrorHandler : ErrorRequestHandler = (err: any, req: Request, res: Response, next: NextFunction)=> {

    res.status(err.statusCode || 500).json({success: false, message: err.message || "Internal server error"});
}


export default globalErrorHandler;

