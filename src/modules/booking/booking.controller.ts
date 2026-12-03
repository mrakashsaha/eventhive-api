import type { NextFunction, Request, Response } from "express"
import AppError from "../../utils/appError";
import { bookingService } from "./booking.service";
import type { JwtPayload } from "jsonwebtoken";


const bookEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {

        if (!req.body.event_id || !req.body.tickets_booked) {
            // res.status(400).json({ success: false, message: "Validation failure, Please Input: event_id, tickets_booked" });
            throw new AppError(400, "Validation failure, Please Input: event_id, tickets_booked")

        }

        const result = await bookingService.bookEventIntoDB(req.body, req.user as JwtPayload);

        if (result.rowCount === 0) {
            throw new AppError(500, "Internal server error, while try to books tickets")
        }

        res.status(201).json({ success: true, message: "Tickets booked successfully", data: result.rows[0] });




    } catch (error) {
        // res.status(500).json({ success: false, message: "Internal Server Error", errorLog: error.message });

        next(error);


    }

}


const getBookings = async (req: Request, res: Response, next: NextFunction) => {


    try {
        const result = await bookingService.getBookingsOfCurrentUserFromDB(req.user as JwtPayload);

        res.status(200).json({ success: true, message: "Bookings retrieved successfully", data: result.rows });

    } catch (error) {

        next(error);
    }

}


const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const result = await bookingService.cancelBookingIntoDB(Number(req.params.id), req.user?.id);

        if (result.rowCount===0) {
            throw new AppError(500, "Internal Server Error, while trying to cancel Ticket Bookings")
        }

        res.status(200).json({ success: true, message: "Booking cancelled successfully", data: result.rows[0]});


        
    } catch (error) {
        next(error)
    }

}

export const bookingController = {
    bookEvent,
    getBookings,
    cancelBooking,
}