require("dotenv").config();

const http = require("http");
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { initSocket } = require("./src/socket");
const { initRedis } = require("./src/config/redis");
const { ensureAdmin } = require("./src/services/adminService");

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  await initRedis();
  await ensureAdmin();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`Printsd backend listening on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});
