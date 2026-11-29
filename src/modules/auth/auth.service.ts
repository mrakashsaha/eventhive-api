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

const loginUserViaDB = async (payload: {email: string, password: string}) => {
    const {email, password} = payload;

    const user = await pool.query(`
    SELECT id, name, email, password, role
    FROM users
    WHERE email = $1
    `, [email])

    if (user.rowCount===0) {
        return {user: null};
    }
    

    const passwordFlag = await passwordHelper.comparePassword(password, user.rows[0].password);

    delete user.rows[0].password;

    return {user: user.rows[0], passwordFlag}
}



export const authService = {
    signupUserIntoDB,
    loginUserViaDB
}