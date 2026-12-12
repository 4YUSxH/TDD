import { Router } from "express";
import { addSeatsValidator, createEventValidator, eventIdValidator, eventSearchValidator, updateEventValidator } from "../validators/event.validator.js";
import { identifyUser, isAdmin } from "../middleware/auth.middleware.js";
import { addEventSeats, createEvent, deleteEvent, getUpcomingEvents, searchEvents, updateEvent } from "../controllers/event.controller.js";

const eventRouter = Router();

eventRouter.post("/", identifyUser, isAdmin, createEventValidator, createEvent);

eventRouter.post( 
  "/:id/add-seats",
  identifyUser,
  isAdmin,
  addSeatsValidator,
  addEventSeats,
);

eventRouter.put( 
  "/:id",
  identifyUser,
  isAdmin,
  eventIdValidator,
  updateEventValidator,
  updateEvent,
);

eventRouter.delete( 
  "/:id",
  identifyUser,
  isAdmin,
  eventIdValidator,
  deleteEvent,
);

eventRouter.get("/", identifyUser, getUpcomingEvents);

eventRouter.get("/search", identifyUser, eventSearchValidator, searchEvents);

export default eventRouter;
