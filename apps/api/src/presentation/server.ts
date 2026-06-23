import "dotenv/config";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import Fastify from "fastify";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import {
  GetEventSummaryUseCase,
  GetEventsPerDayUseCase,
  ListEventsUseCase,
} from "../application/event-use-cases.js";
import { loadConfig, resolveCorsOrigin } from "../infrastructure/config/env.js";
import { createDb } from "../infrastructure/db/client.js";
import type { EventQueryPort } from "../application/ports/event-query-port.js";
import { EventRepository } from "../infrastructure/db/event-repository.js";
import { registerErrorHandler } from "./plugins/error-handler.js";
import {
  registerEventRoutes,
  registerHealthRoute,
} from "./routes/events.js";

const config = loadConfig();
const { db, client } = createDb(config.DATABASE_URL);
const eventQuery: EventQueryPort = new EventRepository(db);
const useCases = {
  listEvents: new ListEventsUseCase(eventQuery),
  getEventsPerDay: new GetEventsPerDayUseCase(eventQuery),
  getEventSummary: new GetEventSummaryUseCase(eventQuery),
};

const app = Fastify({ logger: true }).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);
registerErrorHandler(app);

await app.register(cors, { origin: resolveCorsOrigin(config) });

await app.register(swagger, {
  openapi: {
    info: {
      title: "Cryptonext Events API",
      version: "1.0.0",
    },
  },
  transform: jsonSchemaTransform,
});

await app.register(swaggerUi, {
  routePrefix: "/docs",
});

await registerHealthRoute(app, client);
await registerEventRoutes(app, useCases);

const shutdown = async (): Promise<void> => {
  await app.close();
  await client.end();
};

process.on("SIGINT", () => {
  void shutdown();
});
process.on("SIGTERM", () => {
  void shutdown();
});

try {
  await app.listen({ port: config.API_PORT, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
