import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken"
import config from "../config";
import { pool } from "../db/dbConfig";

const auth = (...roles: string[]) => {

    return async (req: Request, res: Response, next: NextFunction) => {

        const token = req.headers.authorization;

        if (!token) {
            res.status(401).json({ success: false, message: "Authorization token is missing" });
            return;
        }


        try {
            const decode = jwt.verify(token, config.jwtSecret) as JwtPayload;

            const user = await pool.query(`
            SELECT * from users where id = $1    
            `, [decode.id])

            if (user.rowCount === 0) {

                res.status(401).json({ success: false, message: "User no longer exists" });

                return
            }


            req.user = { id: decode.id, role: decode.role };

            if (roles.length && roles.includes(req.user.role)) {

                next();

            }

            else {

                res.status(403).json({ success: false, message: `An ${req.user.role} account is not authorized to perform this action` });
            }
            

        } catch (error) {
            res.status(401).json({ success: false, message: "Authorization token is invalid", errorlog: error});
        }

    }

}

export default auth;