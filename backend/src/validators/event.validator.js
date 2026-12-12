import { body, param, query, validationResult } from "express-validator";

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    success: false,
    errors: errors.array(),
  });
};

const eventCodeValidator = () =>
  body("eventCode")
    .optional()
    .isString()
    .withMessage("Event code must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Event code cannot be empty")
    .isLength({ max: 64 })
    .withMessage("Event code must be at most 64 characters")
    .customSanitizer((value) => value.toUpperCase());

export const createEventValidator = [
  eventCodeValidator(),
  body("name")
    .isString()
    .withMessage("Event name is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Event name is required")
    .isLength({ max: 120 })
    .withMessage("Event name must be at most 120 characters"),
  body("venue")
    .isString()
    .withMessage("Venue is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Venue is required")
    .isLength({ max: 120 })
    .withMessage("Venue must be at most 120 characters"),
  body("category")
    .isString()
    .withMessage("Category is required")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category is required")
    .isLength({ max: 120 })
    .withMessage("Category must be at most 120 characters"),
  body("date")
    .isString()
    .withMessage("Event date must be a valid ISO 8601 date")
    .bail()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("Event date must be a valid ISO 8601 date")
    .bail()
    .custom((value) => {
      if (!value.includes("T")) {
        throw new Error("Event date must include a time");
      }

      return true;
    })
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Event date must be in the future");
      }

      return true;
    }),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number")
    .toFloat(),
  body("seatsAvailable")
    .custom((value) => Number.isSafeInteger(value) && value >= 0)
    .withMessage("Available seats must be a non-negative whole number"),
  validate,
];

const updateEventFields = [
  eventCodeValidator(),
  body("name")
    .optional()
    .isString()
    .withMessage("Event name must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Event name cannot be empty")
    .isLength({ max: 120 })
    .withMessage("Event name must be at most 120 characters"),
  body("venue")
    .optional()
    .isString()
    .withMessage("Venue must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Venue cannot be empty")
    .isLength({ max: 120 })
    .withMessage("Venue must be at most 120 characters"),
  body("category")
    .optional()
    .isString()
    .withMessage("Category must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty")
    .isLength({ max: 120 })
    .withMessage("Category must be at most 120 characters"),
  body("date")
    .optional()
    .isString()
    .withMessage("Event date must be a valid ISO 8601 date")
    .bail()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("Event date must be a valid ISO 8601 date")
    .bail()
    .custom((value) => {
      if (!value.includes("T")) {
        throw new Error("Event date must include a time");
      }

      return true;
    })
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Event date must be in the future");
      }

      return true;
    }),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number")
    .toFloat(),
  body().custom((value) => {
    const editableFields = [
      "name",
      "eventCode",
      "venue",
      "category",
      "date",
      "price",
    ];

    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value) ||
      !editableFields.some((field) => Object.hasOwn(value, field))
    ) {
      throw new Error("Provide at least one event field to update");
    }

    return true;
  }),
  validate,
];

export const updateEventValidator = updateEventFields;

export const eventIdValidator = [
  param("id").isMongoId().withMessage("Event ID is invalid"),
  validate,
];

export const addSeatsValidator = [
  param("id").isMongoId().withMessage("Event ID is invalid"),
  body("seats")
    .custom((value) => Number.isSafeInteger(value) && value >= 1)
    .withMessage("Seats must be a positive whole number"),
  validate,
];

export const bookTicketsValidator = [
  param("id").isMongoId().withMessage("Event ID is invalid"),
  body("tickets")
    .custom((value) => Number.isSafeInteger(value) && value >= 1)
    .withMessage("Tickets must be a positive whole number"),
  validate,
];

export const bookingIdValidator = [
  param("id").isMongoId().withMessage("Booking ID is invalid"),
  validate,
];

export const eventSearchValidator = [
  query("name")
    .optional()
    .isString()
    .withMessage("Name search must be a string")
    .trim()
    .notEmpty()
    .withMessage("Name search cannot be empty"),
  query("venue")
    .optional()
    .isString()
    .withMessage("Venue search must be a string")
    .trim()
    .notEmpty()
    .withMessage("Venue search cannot be empty"),
  query("category")
    .optional()
    .isString()
    .withMessage("Category search must be a string")
    .trim()
    .notEmpty()
    .withMessage("Category search cannot be empty"),
  query("startDate")
    .optional()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("startDate must be a valid ISO 8601 date"),
  query("endDate")
    .optional()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("endDate must be a valid ISO 8601 date")
    .custom((endDate, { req }) => {
      if (!req.query.startDate) {
        return true;
      }

      const start = new Date(req.query.startDate);
      const end = new Date(endDate);

      if (/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
        end.setUTCHours(23, 59, 59, 999);
      }

      if (start > end) {
        throw new Error("endDate must be on or after startDate");
      }

      return true;
    }),
  query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("minPrice must be a non-negative number"),
  query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("maxPrice must be a non-negative number")
    .custom((maxPrice, { req }) => {
      if (
        req.query.minPrice !== undefined &&
        Number(maxPrice) < Number(req.query.minPrice)
      ) {
        throw new Error("maxPrice must be greater than or equal to minPrice");
      }

      return true;
    }),
  validate,
];
