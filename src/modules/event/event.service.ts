import { toASCII } from 'node:punycode';
import { pool } from '../../db/dbConfig';
import type { AuthRequest } from "../../type";
import AppError from '../../utils/appError';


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


const updateEventIntoDB = async (id: number, payload: any) => {

    const { title, description, category, date, location, total_seats, price } = payload;

    if (!total_seats) {

        const result = await pool.query(`
        UPDATE events
        SET
        title = COALESCE ($1, title),
        description =COALESCE ($2, description),
        category = COALESCE ($3, category),
        date = COALESCE ($4, date),
        location = COALESCE ($5, location),
        total_seats = COALESCE ($6, total_seats),
        price = COALESCE ($7, price),
        updated_at = NOW()
        WHERE ID = $8 RETURNING *;
        
        `, [title || null, description || null, category || null, date || null, location || null, total_seats || null, price || null, id]);

        return result;

    }

    const confirmSoldTicketResult = await pool.query(`
    SELECT 
    COALESCE(SUM(tickets_booked), 0) AS sold
    FROM bookings
    WHERE event_id = $1 AND status = 'confirmed';
    `, [id])


    const soldTicket = Number(confirmSoldTicketResult.rows[0].sold);
    
    const newCapacity = total_seats - soldTicket;

    if (newCapacity<0) {
        throw new AppError(400, `Requested total_seats: ${total_seats}, but ${soldTicket} tickets already sold`);
    }

    const newAvailableTickets: number = total_seats - soldTicket;

    const result = await pool.query(`
        UPDATE events
        SET
        title = COALESCE ($1, title),
        description =COALESCE ($2, description),
        category = COALESCE ($3, category),
        date = COALESCE ($4, date),
        location = COALESCE ($5, location),
        total_seats = COALESCE ($6, total_seats),
        price = COALESCE ($7, price),
        available_seats = $8,
        updated_at = NOW()
        WHERE ID = $9 RETURNING *;
        
        `, [title || null, description || null, category || null, date || null, location || null, total_seats || null, price || null, newAvailableTickets, id]);

    return result;





}

const deleteEventFromDB = async (id: number) => {

    const confirmBookingResult = await pool.query(`
        SELECT EXISTS (
            SELECT 1
            FROM bookings
            WHERE event_id=$1 AND status='confirmed'
        );
    
    `, [id]);



    if (confirmBookingResult.rows[0].exists) {
        throw new AppError(400, "Event has confirmed bookings");
    }

    const result = await pool.query(`
        DELETE FROM events
        WHERE id = $1 RETURNING *;
        
        `, [id]);

    return result;

}


export const eventService = {
    postEventIntoDB,
    getAllEventFromDB,
    getAEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB
}