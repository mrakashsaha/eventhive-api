import type { JwtPayload } from "jsonwebtoken";
import { pool } from "../../db/dbConfig";
import AppError from "../../utils/appError";
import type { BookingStatus } from "../../type";

const bookEventIntoDB = async (payload: { event_id: number, tickets_booked: number }, currentUser: JwtPayload) => {

    const findEventInfo = await pool.query(`
    SELECT * FROM events WHERE id = $1
    
    `, [payload.event_id]);

    if (findEventInfo.rowCount === 0) {
        throw new AppError(404, "Event Not Found");
    }

    if (findEventInfo.rows[0].organizer_id === currentUser.id) {
        throw new AppError(403, "Organizers cannot book their own events");
    }

    if (findEventInfo.rows[0].date <= Date.now()) {
        throw new AppError(400, "The event date has already passed");
    }

    if (findEventInfo.rows[0].available_seats <= payload.tickets_booked) {
        throw new AppError(400, "Insufficient seats");
    }

    const total_price: number = Number(findEventInfo.rows[0].price) * Number(payload.tickets_booked);

    const new_available_seats: number = Number(findEventInfo.rows[0].available_seats) - Number(payload.tickets_booked);

    const status: BookingStatus = "confirmed";

    const updateEventAvailableSeats = await pool.query(`
    UPDATE events
    SET
    available_seats=$1
    WHERE id=$2
    RETURNING *;
    `, [new_available_seats, payload.event_id]);

    if (updateEventAvailableSeats.rowCount === 0) {
        throw new AppError(500, "Internal Server Error, while updating avaiable_seats in events")
    }

    const result = await pool.query(`
    INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
    VALUES ($1, $2, $3, $4, $5) RETURNING *;
   
    `, [payload.event_id, currentUser.id, payload.tickets_booked, total_price, status]);


    return result;

}


const getBookingsOfCurrentUserFromDB = async (currentUser: JwtPayload) => {

    const result = pool.query(`
            SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings b
        JOIN events e
            ON b.event_id = e.id
        WHERE b.attendee_id = $1
        ORDER BY created_at DESC, id DESC;
    
    `, [currentUser.id])


    return result;


}


const cancelBookingIntoDB = async (bookingId: number, currentUserId: number) => {

    // Finding the booking where we will check owner ship
    const bookingDetails = await pool.query(`
        SELECT * FROM bookings
        WHERE id = $1
        
        `, [bookingId])

    // If that booking not found then
    if (bookingDetails.rowCount === 0) {
        throw new AppError(404, "Booking not found")
    }

    // If booking owner is not the requester
    if (!(bookingDetails.rows[0].attendee_id === currentUserId)) {
        throw new AppError(403, "You are not the owner of this booking")
    }
    // If booking is already cancelled then it cannotbe cancelled again.
    if (bookingDetails.rows[0].status === "cancelled") {
        throw new AppError(409, "The booking is already cancelled")
    }

    // Finding eventDetails for event data.
    const eventDetails = await pool.query(`
        SELECT * FROM events
        WHERE id = $1
        
        `, [bookingDetails.rows[0].event_id])


    // If that booking not found then
    if (eventDetails.rowCount === 0) {
        throw new AppError(404, "Corrosponding Event not found");

    }

    // The event date has already passed, 
    if (eventDetails.rows[0].date<= Date.now()) {
        throw new AppError(400, "The booking cannot be cancelled after the event has started");
    }


    // Now update the bookings status to cancel

    const cancelBookingResult = await pool.query(`
    UPDATE bookings
    SET
    status = $1
    WHERE id = $2
    RETURNING *;
    `, ['cancelled', bookingId]);

    // if sucessfully done then we have to release the seats backto the event;

    const releaseBookedTicketResult = await pool.query (`
    UPDATE events
    SET 
    available_seats = available_seats + $1
    WHERE id = $2
    RETURNING *;
    `, [bookingDetails.rows[0].tickets_booked, bookingDetails.rows[0].event_id])
    
    if (releaseBookedTicketResult.rowCount===0) {
        throw new AppError(500, "Internal Server error while try to release booked tickets after cancel booking")
    }


    return cancelBookingResult;
    

}

export const bookingService = {
    bookEventIntoDB,
    getBookingsOfCurrentUserFromDB,
    cancelBookingIntoDB,
}