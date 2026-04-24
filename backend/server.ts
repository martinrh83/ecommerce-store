import app from "./app";
import { ENV } from "#/config/env";
import { connectDB } from "#/config/db";
import { connectRedis } from "#/config/redis";

const PORT = ENV.PORT;
const startServer = async () => {
  await connectDB();
  await connectRedis();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
