import type { NextFunction, Request, Response } from "express"
import { eventService } from "./event.service";
import type { AuthRequest } from "../../type";
import checkOwnerShipAsOrganizer from "../../utils/ownerFlagAsOrganizer";
import AppError from "../../utils/appError";


const createEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {

        if (!req.body.title || !req.body.description || !req.body.category || !req.body.date || !req.body.location || !req.body.total_seats || !req.body.price) {
            throw new AppError(400, "Validation failure, Please Input: title, description, category, date, location, total_seats and price")
        }

        const result = await eventService.postEventIntoDB(req as AuthRequest);


        res.status(201).json({ success: true, message: "Event created successfully", data: result.rows[0] });


    } catch (error) {

        next(error);
 
    }

}

const getAllEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const result = await eventService.getAllEventFromDB();

        res.status(200).json({ success: true, message: "Events retrieved successfully", data: result.rows });


    } catch (error: any) {
        next(error);
    }

}

const getAEventByID = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const id: number = Number(req.params.id);

        if (Number.isNaN(id)) {
            throw new AppError(400, "Invalid Event ID");

        }

        const result = await eventService.getAEventFromDB(id);


        if (result.rowCount === 0) {
            throw new AppError(404, "Event Not Found");
        }

        res.status(200).json({ success: true, message: "Event retrieved successfully", data: result.rows[0] });

    } catch (error: any) {
        next(error);
    }

}

const updateEventByID = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const id: number = Number(req.params.id);

        if (Number.isNaN(id)) {

            throw new AppError(400, "Invalid Event ID");
        }

        // Checking ownership of logged in user
        const ownerflag = await checkOwnerShipAsOrganizer(id, req.user?.id || null);
        if (!ownerflag) {
            throw new AppError(403, "You are not the owner of this event");
        }

        const allowedFields = ["title", "description", "category", "date", "location", "total_seats", "price"];

        const hasUpdateField = allowedFields.some(
            (field) => req.body[field] !== undefined
        );

        if (!hasUpdateField) {
            throw new AppError(400, "Validation failure, at least one required (title, description, category, date, location, total_seats, price)")
        }

        const result = await eventService.updateEventIntoDB(id, req.body);
        
        // Event not found
        if (result.rowCount === 0) {
            throw new AppError(404, "Event Not Found");

        }

        res.status(200).json({ success: true, message: "Event updated successfully", data: result.rows[0] });
    }

    catch (error) {
        next (error);
    }

}

const deleteEventByID = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const id: number = Number(req.params.id);

        if (Number.isNaN(id)) {
            throw new AppError(400, "Invalid Event ID")
        }

        // Checking ownership of logged in user
        const ownerflag = await checkOwnerShipAsOrganizer(id, req.user?.id || null);
        if (!ownerflag) {

            throw new AppError(403, "You are not the owner of this event");
        }


        const result = await eventService.deleteEventFromDB(id);

        // Event not found
        if (result.rowCount === 0) {
            throw new AppError(404, "Event Not Found");
        }

        res.status(200).json({ success: true, message: "Event deleted successfully", data: null });


    }

    catch (error: any) {
        next(error);
    }

}


export const eventController = {
    createEvent,
    getAllEvent,
    getAEventByID,
    updateEventByID,
    deleteEventByID,
}