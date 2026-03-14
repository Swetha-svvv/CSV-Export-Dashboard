import pool from "../db/db";
import path from "path";
import fs from "fs";
import { createObjectCsvWriter } from "csv-writer";
import { getIO, isExportCancelled } from "../websocket/wsServer";

export const runExportJob = async (exportId: string) => {

  const startTime = Date.now();

  try {

    const filePath = path.join("exports", `export-${exportId}.csv`);

    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: "id", title: "ID" },
        { id: "name", title: "NAME" },
        { id: "email", title: "EMAIL" },
        { id: "created_at", title: "CREATED_AT" }
      ]
    });

    const totalResult = await pool.query("SELECT COUNT(*) FROM users");
    const total = parseInt(totalResult.rows[0].count);

    const chunkSize = 10000;
    let offset = 0;

    const io = getIO();

    while (offset < total) {

      // check if export cancelled
      if (isExportCancelled(exportId)) {
        console.log("Export cancelled:", exportId);

        io.emit(`export-progress-${exportId}`, {
          exportId,
          status: "cancelled",
          timestamp: new Date().toISOString()
        });

        return;
      }

      const result = await pool.query(
        "SELECT * FROM users ORDER BY id LIMIT $1 OFFSET $2",
        [chunkSize, offset]
      );

      await csvWriter.writeRecords(result.rows);

      offset += result.rows.length;

      const percentage = Math.min((offset / total) * 100, 100);

      io.emit(`export-progress-${exportId}`, {
        exportId,
        status: "processing",
        progress: {
          total,
          processed: offset,
          percentage
        },
        timestamp: new Date().toISOString()
      });

    }

    const durationSeconds = Math.floor((Date.now() - startTime) / 1000);
    const fileSize = fs.statSync(filePath).size;

    io.emit(`export-progress-${exportId}`, {
      exportId,
      status: "completed",
      downloadUrl: `/api/exports/${exportId}/download`,
      fileSize,
      durationSeconds
    });

  } catch (error) {

    console.error("Export failed:", error);

    const io = getIO();

    io.emit(`export-progress-${exportId}`, {
      exportId,
      status: "failed",
      error: "Export process failed",
      timestamp: new Date().toISOString()
    });

  }
};