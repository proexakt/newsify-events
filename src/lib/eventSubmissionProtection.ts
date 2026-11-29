import "server-only";

import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { createClient } from "redis";

const TTL = 600;

function createSubmissionRedisClient(url: string) {
  const client = createClient({
    url,
    disableOfflineQueue: true,
    socket: { connectTimeout: 2000 },
  });

  client.on("error", () => {
    console.error("Eventeinreichung: Redis-Verbindungsfehler");
  });

  return client;
}

type SubmissionRedisClient = ReturnType<typeof createSubmissionRedisClient>;

let connection: Promise<SubmissionRedisClient> | undefined;

function getRedis(): Promise<SubmissionRedisClient> {
  if (connection) return connection;

  const url = process.env.NEWSIFY_EVENT_SUBMISSION_REDIS_URL;
  if (!url) throw new Error("Redis für Eventeinreichungen fehlt.");

  const client = createSubmissionRedisClient(url);
  const pending = client
    .connect()
    .then(() => client)
    .catch((error: unknown) => {
      connection = undefined;
      throw error;
    });

  connection = pending;
  return pending;
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function tokenKey(token: string) {
  return `newsify:event-submission:token:${digest(token)}`;
}

export async function registerSubmissionToken(token: string) {
  const redis = await getRedis();
  await redis.set(tokenKey(token), "1", { EX: TTL });
}

export async function consumeSubmissionToken(token: string) {
  const redis = await getRedis();
  return (await redis.getDel(tokenKey(token))) === "1";
}

export async function checkSubmissionRate(
  request: Request,
  operation: "token" | "submit"
) {
  const ip =
    process.env.NODE_ENV === "development"
      ? "127.0.0.1"
      : request.headers.get("x-real-ip")?.trim();

  if (!ip || isIP(ip) === 0) {
    throw new Error("Vertrauenswürdige Client-IP fehlt.");
  }

  const max = operation === "token" ? 20 : 5;
  const redis = await getRedis();

  const retryAfter = await redis.eval(
    `
      local count = redis.call('INCR', KEYS[1])
      if count == 1 then
        redis.call('EXPIRE', KEYS[1], ARGV[1])
      end
      if count <= tonumber(ARGV[2]) then return 0 end
      return math.max(1, redis.call('TTL', KEYS[1]))
    `,
    {
      keys: [`newsify:event-submission:rate:${operation}:${digest(ip)}`],
      arguments: [String(TTL), String(max)],
    }
  );

  if (typeof retryAfter !== "number") {
    throw new Error("Ungültige Antwort der Ratenprüfung.");
  }

  return retryAfter;
}
