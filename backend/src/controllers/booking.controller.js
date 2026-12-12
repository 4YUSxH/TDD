import eventModel from "../models/event.model.js";
import bookingModel from "../models/booking.model.js";

export const bookEventTickets = async (req, res) => {
  let event;

  try {
    const { tickets } = req.body;

    event = await eventModel.findOneAndUpdate(
      {
        _id: req.params.id,
        date: { $gt: new Date() },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { returnDocument: "after" },
    );

    if (!event) {
      const existingEvent = await eventModel
        .findById(req.params.id)
        .select("date seatsAvailable");

      if (!existingEvent) {
        return res.status(404).json({
          success: false,
          message: "Event not found",
        });
      }

      return res.status(409).json({
        success: false,
        message:
          existingEvent.date <= new Date()
            ? "Event has already started"
            : "Not enough seats available",
      });
    }

    let booking;
    try {
      booking = await bookingModel.create({
        user: req.user.id,
        event: event._id,
        tickets,
        totalPrice: Number((event.price * tickets).toFixed(2)),
      });
    } catch (error) {
      await eventModel.updateOne(
        { _id: event._id },
        { $inc: { seatsAvailable: tickets } },
      );
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      booking,
      seatsAvailable: event.seatsAvailable,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error booking tickets",
      error: error.message,
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await bookingModel
    .find({ user: req.user.id })
    .populate("event", "eventCode name venue category date")
    .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      message: "Bookings retrieved successfully",
      bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error retrieving bookings",
      error: error.message,
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const ownedBooking = await bookingModel
      .findOne({ _id: req.params.id, user: req.user.id })
      .select("event status");

    if (!ownedBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (ownedBooking.status === "cancelled") {
      return res.status(409).json({
        success: false,
        message: "Booking has already been cancelled",
      });
    }

    const event = await eventModel.findById(ownedBooking.event).select("date");
    if (event && event.date <= new Date()) {
      return res.status(409).json({
        success: false,
        message: "Booking cannot be cancelled after the event has started",
      });
    }

    const booking = await bookingModel.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
        status: "confirmed",
      },
      {
        $set: { status: "cancelled" },
      },
      { returnDocument: "after" },
    );

    if (!booking) {
      return res.status(409).json({
        success: false,
        message: "Booking has already been cancelled",
      });
    }

    try {
      if (event) {
        await eventModel.updateOne(
          { _id: booking.event },
          { $inc: { seatsAvailable: booking.tickets } },
        );
      }
    } catch (error) {
      await bookingModel.updateOne(
        { _id: booking._id, status: "cancelled" },
        { $set: { status: "confirmed" } },
      );
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error cancelling booking",
      error: error.message,
    });
  }
};
