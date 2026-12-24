import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SOURCE_DB = path.join(process.cwd(), "data", "local-db.json");
const BACKUP_DIR = path.join(process.cwd(), "backups");

function runBackupAndVerify() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  if (!fs.existsSync(SOURCE_DB)) {
    console.log("No local-db.json found; skipping local file backup.");
    return;
  }

  const raw = fs.readFileSync(SOURCE_DB, "utf-8");
  const checksum = crypto.createHash("sha256").update(raw).digest("hex");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(BACKUP_DIR, `backup-${stamp}.json`);
  fs.writeFileSync(backupFile, raw, "utf-8");

  // Isolated restoration verification
  const restoreTarget = path.join(os.tmpdir(), `restore-verify-${stamp}.json`);
  fs.copyFileSync(backupFile, restoreTarget);
  const restoredRaw = fs.readFileSync(restoreTarget, "utf-8");
  const restoredChecksum = crypto
    .createHash("sha256")
    .update(restoredRaw)
    .digest("hex");
  fs.unlinkSync(restoreTarget);

  if (checksum !== restoredChecksum) {
    throw new Error("Backup restoration checksum mismatch!");
  }

  console.log(
    JSON.stringify({
      ok: true,
      backupFile,
      checksum,
      restorationVerified: true,
    })
  );
}

runBackupAndVerify();
