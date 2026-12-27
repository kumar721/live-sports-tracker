import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";

const PG_DATA = path.resolve(process.cwd(), ".pgdata");
const PG_LOG = path.join(PG_DATA, "server.log");
const PG_PORT = process.env.PG_LOCAL_PORT || "5433";
const DB_NAME = "live_sports_tracker";

function findPgBin(exeName) {
  const candidates = [
    path.join("C:\\Program Files\\PostgreSQL\\18\\bin", `${exeName}.exe`),
    path.join("C:\\Program Files\\PostgreSQL\\17\\bin", `${exeName}.exe`),
    path.join("C:\\Program Files\\PostgreSQL\\16\\bin", `${exeName}.exe`),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return exeName;
}

function isRunning() {
  try {
    execFileSync(findPgBin("pg_isready"), ["-h", "localhost", "-p", PG_PORT], {
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

const cmd = process.argv[2] || "start";

if (cmd === "stop") {
  if (!fs.existsSync(PG_DATA)) {
    console.log("No local .pgdata cluster found.");
    process.exit(0);
  }
  try {
    execFileSync(findPgBin("pg_ctl"), ["-D", PG_DATA, "stop", "-m", "fast"], {
      stdio: "inherit",
    });
  } catch {
    console.log("Local PostgreSQL was not running.");
  }
  process.exit(0);
}

if (cmd === "start") {
  if (!fs.existsSync(path.join(PG_DATA, "PG_VERSION"))) {
    console.log(`Initializing local PostgreSQL cluster in ${PG_DATA}...`);
    execFileSync(
      findPgBin("initdb"),
      ["-D", PG_DATA, "-U", "postgres", "--auth=trust", "--encoding=UTF8", "--no-locale"],
      { stdio: "inherit" }
    );
  }

  if (isRunning()) {
    console.log(`Local PostgreSQL is already accepting connections on port ${PG_PORT}.`);
  } else {
    const pidFile = path.join(PG_DATA, "postmaster.pid");
    if (fs.existsSync(pidFile)) {
      fs.rmSync(pidFile, { force: true });
    }
    const logFd = fs.openSync(PG_LOG, "a");
    const child = spawn(findPgBin("postgres"), ["-D", PG_DATA, "-p", PG_PORT], {
      detached: true,
      stdio: ["ignore", logFd, logFd],
      windowsHide: true,
    });
    child.unref();

    let ready = false;
    for (let i = 0; i < 30; i++) {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
      if (isRunning()) {
        ready = true;
        break;
      }
    }
    if (!ready) {
      console.error(`PostgreSQL did not start on port ${PG_PORT}. Check ${PG_LOG}`);
      process.exit(1);
    }
    console.log(`Local PostgreSQL started on port ${PG_PORT}.`);
  }

  try {
    execFileSync(findPgBin("createdb"), ["-h", "localhost", "-p", PG_PORT, "-U", "postgres", DB_NAME], {
      stdio: "ignore",
    });
    console.log(`Created database "${DB_NAME}".`);
  } catch {
    console.log(`Database "${DB_NAME}" already exists.`);
  }
}
