import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middlewire/auth.middlewire";

const router = Router();


router.post("/", auth ("admin", "organizer"), eventController.createEvent)
router.get("/", eventController.getAllEvent)


export const eventRouter = router;