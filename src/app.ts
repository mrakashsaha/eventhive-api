import express from "express"
import type  {Request, Response} from "express"
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";
import auth from "./middlewire/auth.middlewire";

const app = express();

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended: true}))

app.get("/", (req: Request, res: Response)=> {
    res.status(200).json({success: true, route: "/", message: "Server in Operation", author: "EventHive Backend"});
})

// app routes

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", auth ("admin", "organizer"), eventRouter);

export default app;