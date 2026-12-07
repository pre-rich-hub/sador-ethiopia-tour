import pino from "pino";
import { isProduction } from "./env.js";

// pino-pretty is resolved as a transport worker at import time. Vercel's
// function bundle does not include it, so loading it there crashes the whole
// function before any route runs. Skip it on Vercel no matter what NODE_ENV is.
const isVercel = Boolean(process.env.VERCEL);
const usePrettyTransport = !isProduction && !isVercel;

export const logger = pino({
  level: isProduction ? "info" : "debug",
  transport: usePrettyTransport
    ? {
        target: "pino-pretty",
        options: { colorize: true, translateTime: "HH:MM:ss.l" },
      }
    : undefined,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "body.password",
      "body.message",
      "body.content",
    ],
    censor: "[REDACTED]",
  },
});
