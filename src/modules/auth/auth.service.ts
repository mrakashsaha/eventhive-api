import { pool } from "../../db/dbConfig";
import type { IUser } from "../../type";

const signupUserIntoDB = async (payload: IUser) => {

    const { name, email, password, role } = payload;

    console.log(payload)

    const result = await pool.query(`
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
    `, [name, email, password, role])

    delete result.rows[0].password;
    return result.rows[0];
}



export const authService = {
    signupUserIntoDB,
}