import "dotenv/config";
import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  GetEventSummaryUseCase,
  GetEventsPerDayUseCase,
  ListEventsUseCase,
} from "../../application/event-use-cases.js";
import { createDb } from "../../infrastructure/db/client.js";
import { EventRepository } from "../../infrastructure/db/event-repository.js";
import type { EventQueryPort } from "../../application/ports/event-query-port.js";
import { registerErrorHandler } from "../plugins/error-handler.js";
import { registerEventRoutes } from "./events.js";

const databaseUrl = process.env.DATABASE_URL;

async function isDatabaseAvailable(url: string): Promise<boolean> {
  const client = postgres(url, { max: 1, connect_timeout: 2 });

  try {
    await client`SELECT 1`;
    return true;
  } catch {
    return false;
  } finally {
    await client.end();
  }
}

const databaseReady =
  databaseUrl !== undefined && (await isDatabaseAvailable(databaseUrl));

describe.skipIf(!databaseReady)("events routes integration", () => {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required for integration tests");
  }

  const { db, client } = createDb(databaseUrl);
  const eventQuery: EventQueryPort = new EventRepository(db);
  const useCases = {
    listEvents: new ListEventsUseCase(eventQuery),
    getEventsPerDay: new GetEventsPerDayUseCase(eventQuery),
    getEventSummary: new GetEventSummaryUseCase(eventQuery),
  };

  const app = Fastify().withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  registerErrorHandler(app);

  beforeAll(async () => {
    await registerEventRoutes(app, useCases);
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    await client.end();
  });

  it("returns paginated events", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/events?limit=20",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.items).toHaveLength(20);
    expect(body.hasNextPage).toBe(true);
    expect(body.nextCursor).toBeTypeOf("string");
  });

  it("paginates without duplicates", async () => {
    const firstPage = await app.inject({
      method: "GET",
      url: "/events?limit=10",
    });
    const firstBody = firstPage.json();

    const secondPage = await app.inject({
      method: "GET",
      url: `/events?limit=10&cursor=${encodeURIComponent(firstBody.nextCursor)}`,
    });
    const secondBody = secondPage.json();

    const firstIds = new Set(
      firstBody.items.map((item: { id: string }) => item.id),
    );
    const overlap = secondBody.items.some((item: { id: string }) =>
      firstIds.has(item.id),
    );
    expect(overlap).toBe(false);
  });

  it("filters by severity", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/events?severity=critical&limit=50",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.items.length).toBeGreaterThan(0);
    expect(
      body.items.every(
        (item: { severity: string | null }) => item.severity === "critical",
      ),
    ).toBe(true);
  });

  it("returns 400 when from is after to", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/events?from=2026-04-01&to=2026-01-01",
    });

    expect(response.statusCode).toBe(400);
  });

  it("returns 400 for invalid cursor", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/events?cursor=invalid",
    });

    expect(response.statusCode).toBe(400);
  });

  it("returns daily counts within the default stats window", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/events-per-day?severity=critical&from=2026-04-01&to=2026-04-29&granularity=day",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.granularity).toBe("day");
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0].period).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.to).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("includes events on the inclusive to date", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/events?from=2026-04-29&to=2026-04-29&limit=100",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.items.length).toBeGreaterThan(0);
    expect(
      body.items.every((item: { observedAt: string }) =>
        item.observedAt.startsWith("2026-04-29"),
      ),
    ).toBe(true);
  });

  it("coarsens day granularity when the range exceeds 90 days", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/events-per-day?granularity=day&from=2026-01-01&to=2026-06-01",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.granularity).toBe("month");
  });

  it("returns 400 when the range exceeds the bucket cap after coarsening", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/events-per-day?granularity=year&from=1920-01-01&to=2026-06-01",
    });

    expect(response.statusCode).toBe(400);
  });

  it("returns monthly stats across the full seed range", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/events-per-day?granularity=month&from=2026-01-01&to=2026-04-29",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.granularity).toBe("month");
    expect(body.data.length).toBe(4);
    expect(body.data[0].period).toMatch(/^\d{4}-\d{2}$/);
  });

  it("returns yearly stats for the seed dataset", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/events-per-day?granularity=year&from=2026-01-01&to=2026-04-29",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.granularity).toBe("year");
    expect(body.data).toHaveLength(1);
    expect(body.data[0].period).toBe("2026");
  });

  it("returns summary metrics for filtered events", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/summary?severity=critical",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.totalEvents).toBeGreaterThan(0);
    expect(body.criticalEvents).toBe(body.totalEvents);
    expect(body.uniqueAssets).toBeGreaterThan(0);
    expect(body.uniqueAlgorithms).toBeGreaterThan(0);
  });

  it("returns severity breakdown in daily stats", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/stats/events-per-day?granularity=day&from=2026-04-01&to=2026-04-29",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json();
    const firstDay = body.data[0];
    expect(firstDay.period).toBeTypeOf("string");
    expect(firstDay.info).toBeTypeOf("number");
    expect(firstDay.warning).toBeTypeOf("number");
    expect(firstDay.critical).toBeTypeOf("number");
    expect(firstDay.count).toBe(
      firstDay.info + firstDay.warning + firstDay.critical,
    );
  });
});
