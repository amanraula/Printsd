const { getRedis } = require("../config/redis");

const memoryMessages = new Map();
const TTL_SECONDS = 3 * 60 * 60;

function key(orderId) {
  return `order_${orderId}`;
}

async function addMessage(orderId, message) {
  const roomKey = key(orderId);
  const redis = getRedis();
  if (redis) {
    await redis.rPush(roomKey, JSON.stringify(message));
    await redis.expire(roomKey, TTL_SECONDS);
    return message;
  }

  const messages = memoryMessages.get(roomKey) || [];
  messages.push(message);
  memoryMessages.set(roomKey, messages);
  return message;
}

async function getMessages(orderId) {
  const roomKey = key(orderId);
  const redis = getRedis();
  if (redis) {
    const rows = await redis.lRange(roomKey, 0, -1);
    return rows.map((row) => JSON.parse(row));
  }
  return memoryMessages.get(roomKey) || [];
}

async function expireChat(orderId) {
  const roomKey = key(orderId);
  const redis = getRedis();
  if (redis) return redis.expire(roomKey, TTL_SECONDS);
  setTimeout(() => memoryMessages.delete(roomKey), TTL_SECONDS * 1000).unref();
  return true;
}

module.exports = { addMessage, getMessages, expireChat };
