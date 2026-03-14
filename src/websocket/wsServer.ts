import { Server } from "socket.io";

let io: Server;

const cancelledExports = new Set<string>();

export const initWebSocket = (server: any) => {

  io = new Server(server, {
    cors: { origin: "*" }
  });

  io.on("connection", (socket) => {

    console.log("Client connected");

    socket.on("cancel", (data) => {

      console.log("Cancel request received:", data.exportId);

      cancelledExports.add(data.exportId);

      io.emit(`export-progress-${data.exportId}`, {
        exportId: data.exportId,
        status: "cancelled",
        timestamp: new Date().toISOString()
      });

    });

  });

};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};

export const isExportCancelled = (exportId: string) => {
  return cancelledExports.has(exportId);
};