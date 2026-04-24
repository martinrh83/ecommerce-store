import redis from "redis";

const redisClient = redis
  .createClient()
  .on("error", (err) => console.error("Redis Client Error", err))
  .on("connect", () => console.log("Connected to Redis"))
  .on("ready", () => console.log("Redis client is ready"));

export const connectRedis = async () => {
  try {
    await redisClient.connect();
  } catch (error) {
    console.error("Failed to connect to Redis", error);
  }
};

export const disconnectRedis = async () => {
  try {
    await redisClient.close();
    console.log("Disconnected from Redis");
  } catch (error) {
    console.error("Failed to disconnect from Redis", error);
  }
};

export default redisClient;
