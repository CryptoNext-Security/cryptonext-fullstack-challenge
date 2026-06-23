import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { isAppError } from "../../domain/errors.js";

function isValidationError(error: FastifyError): boolean {
  return (
    error.code === "FST_ERR_VALIDATION" || error.validation !== undefined
  );
}

export function registerErrorHandler(app: {
  setErrorHandler: (
    handler: (
      error: FastifyError,
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>,
  ) => void;
}): void {
  app.setErrorHandler(async (error: unknown, request, reply) => {
    if (error instanceof ZodError) {
      await reply.status(400).send({
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        details: error.flatten(),
      });
      return;
    }

    const fastifyError = error as FastifyError;

    if (isValidationError(fastifyError)) {
      const zodError =
        fastifyError.cause instanceof ZodError ? fastifyError.cause : null;

      await reply.status(400).send({
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        details: zodError?.flatten() ?? fastifyError.validation,
      });
      return;
    }

    if (isAppError(error)) {
      await reply.status(error.statusCode).send({
        code: error.code,
        message: error.message,
        details: error.details,
      });
      return;
    }

    request.log.error({ err: error }, "Unhandled request error");
    await reply.status(500).send({
      code: "INTERNAL_ERROR",
      message: "Internal server error",
    });
  });
}
