import express from "express";
import dotenv from "dotenv";
import exportRoutes from "./routes/exports";
import { initWebSocket } from "./websocket/wsServer";
import http from "http";
import path from "path";

dotenv.config();

const app = express();

app.use(express.json());

app.use(express.static(path.join(__dirname, "..")));

app.use("/api", exportRoutes);

app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

const PORT = process.env.PORT || 8080;

const server = http.createServer(app);

initWebSocket(server);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});