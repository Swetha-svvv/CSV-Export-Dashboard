import express from "express";
import { v4 as uuidv4 } from "uuid";
import { runExportJob } from "../workers/exportWorker";
import path from "path";
import fs from "fs";

const router = express.Router();

let exportsList: any[] = [];

router.post("/exports", async (req, res) => {

  const exportId = uuidv4();

  const newExport = {
    exportId,
    status: "processing",
    createdAt: new Date().toISOString(),
    completedAt: null
  };

  exportsList.push(newExport);

runExportJob(exportId).then(() => {
  const job = exportsList.find(e => e.exportId === exportId);
  if (job) {
    job.status = "completed";
    job.completedAt = new Date().toISOString();
  }
});

  res.status(202).json({
    exportId
  });

});

router.get("/exports", (req, res) => {

  res.status(200).json({
    exports: exportsList.slice(-20)
  });

});

router.get("/exports/:exportId/download", (req, res) => {

  const { exportId } = req.params;

  const filePath = path.join("exports", `export-${exportId}.csv`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      message: "Export file not found"
    });
  }

  res.setHeader("Content-Type", "text/csv");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="export-${exportId}.csv"`
  );

  res.sendFile(path.resolve(filePath));

});

export default router;