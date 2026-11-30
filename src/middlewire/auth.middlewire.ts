import type { Request, Response, NextFunction } from "express";

const auth = async (req: Request, res: Response, next: NextFunction) => {

    

    next();
}


export default auth;