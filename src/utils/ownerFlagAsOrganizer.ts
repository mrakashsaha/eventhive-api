import type { NextFunction } from "express";
import { pool } from "../db/dbConfig";
import AppError from "./appError";

const checkOwnerShipAsOrganizer = async (eventId: number, currentUserId: number) => {


    const result = await pool.query(`
        SELECT organizer_id
        FROM events
        WHERE id = $1
    `, [eventId]);

    if (result.rowCount === 0) {
        throw new AppError(404, "Event Not Found");
    }

    return result.rows[0].organizer_id === currentUserId;
}

export default checkOwnerShipAsOrganizer;