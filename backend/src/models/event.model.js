import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      default: () => `EVT-${randomUUID().toUpperCase()}`,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      validate: {
        validator: (date) => date > new Date(),
        message: "Event date must be in the future",
      },
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Available seats must be a whole number",
      },
    },
  },
  { timestamps: true },
);

const eventModel = mongoose.model("Event", eventSchema);

export default eventModel;
