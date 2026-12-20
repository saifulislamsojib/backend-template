import env from "@/configs/env";
import logger from "@/configs/logger";
import AppError from "@/errors/AppError";
import PersistenceError from "@/errors/PersistenceError";
import { ERROR_TYPE, type ErrorType } from "@/errors/error.const";
import sendResponse, { type TErrorResponse } from "@/utils/sendResponse";
import type { ErrorRequestHandler } from "express";
import { status } from "http-status";
import { MulterError } from "multer";
import { ZodError } from "zod";

/**
 * Global error handler middleware to handle errors in a standard way.
 *
 * @param err - The error object
 * @param _req - The express request object
 * @param res - The express response object
 * @param next - The express next function
 */
const globalErrorHandler: ErrorRequestHandler = (err: Error, req, res, next) => {
  if (res.headersSent) {
    return next("Something went wrong!");
  }
  const isAppError = err instanceof AppError;
  const parserType = err instanceof Error && "type" in err ? err.type : undefined;
  const isParserError = parserType === "entity.parse.failed" || parserType === "entity.too.large";
  let statusCode = isAppError ? err.statusCode : status.INTERNAL_SERVER_ERROR;
  let type: ErrorType = isAppError ? ERROR_TYPE.appError : ERROR_TYPE.serverError;
  let message = err.message || "Something went wrong!";

  if (isParserError) {
    const tooLarge = parserType === "entity.too.large";
    statusCode = tooLarge ? status.REQUEST_ENTITY_TOO_LARGE : status.BAD_REQUEST;
    type = ERROR_TYPE.validationError;
    message = tooLarge ? "Request body too large" : "Invalid JSON body";
  } else if (err instanceof MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      type = ERROR_TYPE.fileTooLarge;
      statusCode = status.REQUEST_ENTITY_TOO_LARGE;
      message = "File too large"; // hardcoded so the response stays stable regardless of multer internals
    } else {
      type = ERROR_TYPE.fileError;
      statusCode = status.BAD_REQUEST;
      message = err.message; // multer messages are static and contain no internals (e.g. "Unexpected file field")
    }
  } else if (err instanceof ZodError) {
    type = ERROR_TYPE.validationError;
    statusCode = status.BAD_REQUEST;
    message = err.issues.reduce((acc, { path, message: msg, code }) => {
      const lastPath = path[path.length - 1];
      const singleMessage =
        code === "custom" ? msg : `${lastPath as string} is ${msg.toLowerCase()}`;
      return `${acc}${acc ? "; " : ""}${singleMessage}`;
    }, "");
  } else if (err instanceof PersistenceError) {
    type = err.kind;
    statusCode = status.BAD_REQUEST;
    message = err.message;
  } else if (isAppError) {
    if (err.statusCode === status.UNAUTHORIZED) {
      type = ERROR_TYPE.unauthorized;
    } else if (err.statusCode === status.FORBIDDEN) {
      type = ERROR_TYPE.forbidden;
    } else if (err.statusCode === status.NOT_FOUND) {
      type = ERROR_TYPE.notFound;
    }
  }

  // Never leak internal error details to clients for unhandled errors; the original message is kept in the server log below.
  const isServerError = statusCode === status.INTERNAL_SERVER_ERROR;
  if (isServerError) {
    message = "Something went wrong!";
  }

  const errorResponse: TErrorResponse = { success: false, statusCode, type, message };

  // Parser stacks can quote the rejected request body.
  if (!isParserError && env.NODE_ENV === "development" && err.stack) {
    errorResponse.stack = err.stack;
  }

  const logResponse = {
    reqId: req.id,
    url: req.url,
    method: req.method,
    userId: req.user?._id,
    ...errorResponse,
    error: { name: err.name, message: isParserError ? message : err.message },
  };
  if (isServerError) {
    logger.fatal(logResponse, "Global Error");
  } else {
    logger.error(logResponse, "Global Error");
  }

  return sendResponse(res, errorResponse);
};

export default globalErrorHandler;
