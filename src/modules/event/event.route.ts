import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middlewire/auth.middlewire";

const router = Router();


router.post("/", auth ("organizer"), eventController.createEvent)
router.patch("/:id", auth ("organizer"), eventController.updateEventByID)
router.delete("/:id", auth ("organizer"), eventController.deleteEventByID)
router.get("/", eventController.getAllEvent)
router.get("/:id", eventController.getAEventByID)


export const eventRouter = router;