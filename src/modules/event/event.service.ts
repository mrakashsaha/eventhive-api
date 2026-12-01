import { pool } from "../../db/dbConfig";
import type { IEvent } from "../../type";

const postEventIntoDB = async (payload : IEvent) => {

    const {title, description, category, date, location, total_seats, price} = payload;

    const organizer_id = 1;

    const result = await pool.query(`
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *  
    `, [title, description, category, date, location, total_seats, total_seats, price, organizer_id]);

    return result;
}

export const eventService = {
    postEventIntoDB,
}