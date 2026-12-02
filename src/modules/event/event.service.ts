import { pool } from "../../db/dbConfig";
import type { AuthRequest } from "../../type";


const postEventIntoDB = async (req: AuthRequest) => {

    const { title, description, category, date, location, total_seats, price } = req.body;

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

const getAEventFromDB = async (id: number) => {

    const result = await pool.query(`
        SELECT
            e.id,
            e.title,
            e.description,
            e.category,
            e.date,
            e.location,
            e.total_seats,
            e.available_seats,
            e.price,
            e.organizer_id,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer,
            e.created_at,
            e.updated_at
        FROM events e
        JOIN users u
            ON e.organizer_id = u.id
        WHERE e.id = $1;        
    `, [id]);

    return result;
}


export const eventService = {
    postEventIntoDB,
    getAllEventFromDB,
    getAEventFromDB,
}