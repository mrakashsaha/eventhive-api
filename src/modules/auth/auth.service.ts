import { pool } from "../../db/dbConfig";
import type { IUser } from "../../type";
import { passwordHelper } from "../../utils/passwordHelper";

const signupUserIntoDB = async (payload: IUser) => {

    const { name, email, password, role } = payload;

    const hashPassword = await passwordHelper.hashPassword(password);
    
    const result = await pool.query(`
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
    `, [name, email, hashPassword, role])

    delete result.rows[0].password;
    return result.rows[0];
}



export const authService = {
    signupUserIntoDB,
}