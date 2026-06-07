/**
 * Winston logger — structured logging for production
 */
import { createLogger, format, transports } from "winston";
import { ENV } from "./env.js";

const { combine, timestamp, colorize, printf, json, errors } = format;

// Dev format: colorized, human-readable
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: "HH:mm:ss" }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length) log += ` ${JSON.stringify(meta)}`;
    if (stack) log += `\n${stack}`;
    return log;
  })
);

// Prod format: JSON for log aggregators
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
);

const logger = createLogger({
  level: ENV.NODE_ENV === "production" ? "info" : "debug",
  format: ENV.NODE_ENV === "production" ? prodFormat : devFormat,
  transports: [
    new transports.Console(),
    ...(ENV.NODE_ENV === "production"
      ? [
          new transports.File({ filename: "logs/error.log", level: "error", maxsize: 5_000_000, maxFiles: 5 }),
          new transports.File({ filename: "logs/combined.log", maxsize: 10_000_000, maxFiles: 5 }),
        ]
      : []),
  ],
  exceptionHandlers: [new transports.Console()],
  rejectionHandlers: [new transports.Console()],
});

export default logger;
