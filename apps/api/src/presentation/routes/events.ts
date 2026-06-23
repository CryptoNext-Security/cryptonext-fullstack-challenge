import type {
  FastifyBaseLogger,
  FastifyInstance,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerDefault,
} from "fastify";
import {
  GetEventSummaryUseCase,
  GetEventsPerDayUseCase,
  ListEventsUseCase,
} from "../../application/event-use-cases.js";
import {
  eventSummaryQuerySchema,
  eventSummaryResponseSchema,
  eventsPerDayQuerySchema,
  eventsPerDayResponseSchema,
  listEventsQuerySchema,
  listEventsResponseSchema,
} from "@cryptonext/contracts";
import type postgres from "postgres";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { pingDatabase } from "../../infrastructure/db/health.js";

type AppInstance = FastifyInstance<
  RawServerDefault,
  RawRequestDefaultExpression,
  RawReplyDefaultExpression,
  FastifyBaseLogger,
  ZodTypeProvider
>;

export async function registerEventRoutes(
  app: AppInstance,
  useCases: {
    listEvents: ListEventsUseCase;
    getEventsPerDay: GetEventsPerDayUseCase;
    getEventSummary: GetEventSummaryUseCase;
  },
): Promise<void> {
  app.get(
    "/events",
    {
      schema: {
        tags: ["Events"],
        querystring: listEventsQuerySchema,
        response: {
          200: listEventsResponseSchema,
        },
      },
    },
    async (request) => useCases.listEvents.execute(request.query),
  );

  app.get(
    "/stats/events-per-day",
    {
      schema: {
        tags: ["Stats"],
        querystring: eventsPerDayQuerySchema,
        response: {
          200: eventsPerDayResponseSchema,
        },
      },
    },
    async (request) => useCases.getEventsPerDay.execute(request.query),
  );

  app.get(
    "/stats/summary",
    {
      schema: {
        tags: ["Stats"],
        querystring: eventSummaryQuerySchema,
        response: {
          200: eventSummaryResponseSchema,
        },
      },
    },
    async (request) => useCases.getEventSummary.execute(request.query),
  );
}

export async function registerHealthRoute(
  app: AppInstance,
  dbClient: postgres.Sql,
): Promise<void> {
  app.get("/health", async (_request, reply) => {
    const databaseHealthy = await pingDatabase(dbClient);

    if (!databaseHealthy) {
      return reply.status(503).send({
        status: "error",
        database: "unreachable",
      });
    }

    return {
      status: "ok",
      database: "up",
    };
  });
}
