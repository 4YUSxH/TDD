import eventModel from "../models/event.model.js";

const searchableText = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getEventFields = (body, includeSeats = false) => {
  const fields = ["eventCode", "name", "venue", "category", "date", "price"];

  if (includeSeats) {
    fields.push("seatsAvailable");
  }

  return Object.fromEntries(
    fields
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]]),
  );
};

export const createEvent = async (req, res) => {
  try {
    const event = await eventModel.create(getEventFields(req.body, true));

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Duplicate event code",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error creating event",
      error: error.message,
    });
  }
};

export const addEventSeats = async (req, res) => {
  try {
    const event = await eventModel.findByIdAndUpdate(
      req.params.id,
      { $inc: { seatsAvailable: req.body.seats } },
      { returnDocument: "after", runValidators: true },
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event seats added successfully",
      event,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error adding event seats",
      error: error.message,
    });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await eventModel.findByIdAndUpdate(
      req.params.id,
      getEventFields(req.body),
      { returnDocument: "after", runValidators: true },
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Event code already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error updating event",
      error: error.message,
    });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await eventModel.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error deleting event",
      error: error.message,
    });
  }
};

export const getUpcomingEvents = async (req, res) => {
  try {
    const events = await eventModel
      .find({ date: { $gte: new Date() } })
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      message: "Upcoming events retrieved successfully",
      events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error retrieving upcoming events",
      error: error.message,
    });
  }
};

export const searchEvents = async (req, res) => {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } =
      req.query;
      console.log("Search query parameters:", req.query);
    const now = new Date();
    const dateFilter = { $gte: now };

    if (startDate) {
      const requestedStart = new Date(startDate);
      if (requestedStart > now) {
        dateFilter.$gte = requestedStart;
      }
    }

    if (endDate) {
      const requestedEnd = new Date(endDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        requestedEnd.setUTCHours(23, 59, 59, 999);
      }
      dateFilter.$lte = requestedEnd;
    }

    const filter = { date: dateFilter };

    for (const [field, value] of Object.entries({ name, venue, category })) {
      if (value) {
        filter[field] = {
          $regex: searchableText(value),
          $options: "i",
        };
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    const events = await eventModel.find(filter).sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error searching events",
      error: error.message,
    });
  }
};
