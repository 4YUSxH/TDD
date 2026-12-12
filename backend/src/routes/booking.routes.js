import {Router} from "express";
import { identifyUser } from "../middleware/auth.middleware.js";
import { cancelBooking, getMyBookings } from "../controllers/booking.controller.js";
import {bookingIdValidator} from "../validators/event.validator.js";

const bookingRouter = Router();

bookingRouter.get("/me", identifyUser, getMyBookings);

bookingRouter.post( 
  "/:id/cancel",
  identifyUser,
  bookingIdValidator,
  cancelBooking,
);
export default bookingRouter;