import { pool } from "../../db/dbConfig";
import type { AuthRequest } from "../../type";


const postEventIntoDB = async (req: AuthRequest) => {

    // console.log(payload);

    const {title, description, category, date, location, total_seats, price} = req.body;

    const organizer_id = req.user.id || null;

    const result = await pool.query(`
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *  
    `, [title, description, category, date, location, total_seats, total_seats, price, organizer_id]);

    return result;
}


const getAllEventFromDB = async () => {

    const result = await pool.query(`SELECT * FROM events`);

    return result;

}

export const eventService = {
    postEventIntoDB,
    getAllEventFromDB,
}