import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken"
import config from "../config";
import { pool } from "../db/dbConfig";
import AppError from "../utils/appError";

const auth = (...roles: string[]) => {

    return async (req: Request, res: Response, next: NextFunction) => {

        const token = req.headers.authorization;

        if (!token) {
            throw new AppError(401, "Authorization token is missing");
        }

        let decode;

        try {


            try {
                decode = jwt.verify(token, config.jwtSecret) as JwtPayload;


            }

            catch (error) {
                throw new AppError(401, "Authorization token is invalid");
            }


            const user = await pool.query(`
            SELECT * from users where id = $1    
            `, [decode.id])

            if (user.rowCount === 0) {

                throw new AppError(401, "User no longer exists")

            }


            req.user = { id: decode.id, role: decode.role };

            if (roles.length && roles.includes(req.user.role)) {

                next();

            }

            else {

                throw new AppError(403, `An ${req.user.role} account is not authorized to perform this action`);
            }




        } catch (error) {
            next(error);
        }

    }

}

export default auth;