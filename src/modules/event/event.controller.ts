import type { Request, Response } from "express"
import { eventService } from "./event.service";
import type { AuthRequest } from "../../type";
import checkOwnerShipAsOrganizer from "../../utils/ownerFlagAsOrganizer";


const createEvent = async (req: Request, res: Response) => {

    try {

        if (!req.body.title || !req.body.description || !req.body.category || !req.body.date || !req.body.location || !req.body.total_seats || !req.body.price) {
            res.status(400).json({ success: false, message: "Validation failure, Please Input: title, description, category, date, location, total_seats and price" });
            return;

        }

        const result = await eventService.postEventIntoDB(req as AuthRequest);



        if (result.rowCount === 0) {
            res.status(500).json({ success: false, message: "Internal Server Error" });
            return
        }

        res.status(201).json({ success: true, message: "Event created successfully", data: result.rows[0] });



    } catch (error: any) {

        res.status(500).json({ success: false, message: "Internal Server Error", errorLog: error.message });

    }

}

const getAllEvent = async (req: Request, res: Response) => {
    try {

        const result = await eventService.getAllEventFromDB();

        res.status(200).json({ success: true, message: "Events retrieved successfully", data: result.rows });


    } catch (error: any) {
        res.status(500).json({ success: false, message: "Internal Server Error", errorLog: error.message });
    }

}

const getAEventByID = async (req: Request, res: Response) => {

    try {
        const id: number = Number(req.params.id);

        if (Number.isNaN(id)) {
            res.status(400).json({ success: false, message: "Invalid Event ID" });
            return;
        }

        const result = await eventService.getAEventFromDB(id);


        if (result.rowCount === 0) {
            res.status(404).json({ success: false, message: "Event Not Found" });
            return;
        }

        res.status(200).json({ success: true, message: "Event retrieved successfully", data: result.rows[0] });

    } catch (error: any) {
        res.status(500).json({ success: false, message: "Internal Server Error", errorLog: error.message });
    }

}

const updateEventByID = async (req: Request, res: Response) => {

    try {
        const id: number = Number(req.params.id);

        if (Number.isNaN(id)) {
            res.status(400).json({ success: false, message: "Invalid Event ID" });
            return;
        }

        // Checking ownership of logged in user
        const ownerflag = await checkOwnerShipAsOrganizer(id, req.user?.id || null);
        if (!ownerflag) {
            res.status(403).json({ success: false, message: "You are not the owner of this event" });
            return;
        }

        const allowedFields = ["title", "description", "category", "date", "location", "total_seats", "price"];

        const hasUpdateField = allowedFields.some(
            (field) => req.body[field] !== undefined
        );

        if (!hasUpdateField) {
            res.status(400).json({ success: false, message: "Validation failure, at least one required (title, description, category, date, location, total_seats, price)" });
            return;
        }

        const result = await eventService.updateEventIntoDB(id, req.body);
        
        // Event not found
        if (result.rowCount === 0) {
            res.status(404).json({ success: false, message: "Event Not Found" });
            return
        }

        res.status(200).json({ success: true, message: "Event updated successfully", data: result.rows[0] });


    }

    catch (error: any) {
        res.status(500).json({ success: false, message: "Internal Server Error", errorLog: error.message });
    }

}

const deleteEventByID = async (req: Request, res: Response) => {

    try {
        const id: number = Number(req.params.id);

        if (Number.isNaN(id)) {
            res.status(400).json({ success: false, message: "Invalid Event ID" });
            return;
        }

        // Checking ownership of logged in user
        const ownerflag = await checkOwnerShipAsOrganizer(id, req.user?.id || null);
        if (!ownerflag) {
            res.status(403).json({ success: false, message: "You are not the owner of this event" });
            return;
        }


        const result = await eventService.deleteEventFromDB(id);

        console.log(result)

        // Event not found
        if (result.rowCount === 0) {
            res.status(404).json({ success: false, message: "Event Not Found" });
            return
        }

        res.status(200).json({ success: true, message: "Event deleted successfully", data: null });


    }

    catch (error: any) {
        res.status(500).json({ success: false, message: "Internal Server Error", errorLog: error.message });
    }

}


export const eventController = {
    createEvent,
    getAllEvent,
    getAEventByID,
    updateEventByID,
    deleteEventByID,
}