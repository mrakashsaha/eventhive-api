import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middlewire/auth.middlewire";

const router = Router();

router.post("/", auth("attendee", "organizer"), bookingController.bookEvent);



export const bookingRouter = router;