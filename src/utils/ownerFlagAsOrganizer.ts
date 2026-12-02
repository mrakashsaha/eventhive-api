import { pool } from "../db/dbConfig";

const checkOwnerShipAsOrganizer = async (eventId: number, currentUserId: number) => {

    try {
        const result = await pool.query(`
    SELECT * FROM events WHERE id = $1
        
    `, [eventId]);


        if (result.rows[0].organizer_id === currentUserId) {

            return true;
        }

        return false;
    } 
    catch (error: any) {
        return false;

    }





}

export default checkOwnerShipAsOrganizer;