import type { Request, Response } from "express"
import { eventService } from "./event.service";
import type { AuthRequest } from "../../type";


const createEvent = async (req: Request, res: Response) => {

    try {

        if (!req.body.title || !req.body.description || !req.body.category || !req.body.date || !req.body.location || !req.body.total_seats || !req.body.price) {
            res.status(400).json({ success: false, message: "Validation failure, Please Input: title, description, category, date, location, total_seats and price" });
            return;

        }
        
        const result = await eventService.postEventIntoDB(req as AuthRequest);

    

        if (result.rowCount === 0) {
            res.status(500).json({ success: false, message: "Internal Server Error"});
            return
        }

        res.status(201).json({ success: true, message: "Event created successfully", data: result.rows[0]});



    } catch (error: any) {

        res.status(500).json({ success: false, message: error.message});

    }

}

const getAllEvent = async (req: Request, res: Response) => {
    try {
        
        const result = await eventService.getAllEventFromDB();

        res.status(200).json({ success: true, message: "Events retrieved successfully", data: result.rows});
        

    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message});
    }

}

export const eventController = {
    createEvent,
    getAllEvent
}