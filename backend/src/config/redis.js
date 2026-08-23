const { createClient } = require("redis");

let redisClient;

async function initRedis() {
  if (!process.env.REDIS_URL) {
    console.warn("REDIS_URL missing. Chat will use in-memory fallback for this run.");
    return null;
  }

  redisClient = createClient({ url: process.env.REDIS_URL });
  redisClient.on("error", (error) => console.error("Redis error:", error.message));
  await redisClient.connect();
  console.log("Redis connected");
  return redisClient;
}

function getRedis() {
  return redisClient;
}

module.exports = { initRedis, getRedis };
