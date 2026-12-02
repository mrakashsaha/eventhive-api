import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middlewire/auth.middlewire";

const router = Router();

router.post("/", auth("attendee", "organizer"), bookingController.bookEvent);

// get bookings of currently loggedin user
router.get("/", auth("attendee", "organizer"), bookingController.getBookings);





export const bookingRouter = router;