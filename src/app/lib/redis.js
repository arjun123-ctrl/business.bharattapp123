// src/lib/redis.js (ya jahan rakhna ho)
import { createClient } from "redis";

let client = globalThis.__redisClient;

if (!client) {
  // Prefer env var; fallback app-container ke liye redis_container, host pe 127.0.0.1
  const fallbackUrl =
    process.env.IN_DOCKER === "true"
      ? "redis://default:my_redis_bharattapp@redis_container:6379"
      : "redis://default:my_redis_bharattapp@127.0.0.1:6379";

  const url = process.env.REDIS_URL || fallbackUrl;

  client = createClient({
    url,
    socket: {
      keepAlive: 5000,
      reconnectStrategy: (retries) => Math.min(50 * retries, 2000), // backoff
    },
  });

  client.on("error", (err) => console.error("Redis Client Error:", err));
  client.on("ready", () => console.log("Redis ready:", url));

  globalThis.__redisClient = client;
}

export async function getRedis() {
  if (!client.isOpen) {
    await client.connect();
  }
  return client;
}

export default getRedis;
