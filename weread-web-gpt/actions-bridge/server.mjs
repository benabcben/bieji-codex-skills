import http from "node:http";
import { actionHandler } from "./lib/action-handler.mjs";

function loadDotEnv() {
  try {
    const fs = process.getBuiltinModule("node:fs");
    const text = fs.readFileSync(".env", "utf8");
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const index = line.indexOf("=");
      const key = line.slice(0, index).trim();
      let value = line.slice(index + 1).trim();
      if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (key && process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // Environment variables are sufficient in hosted deployments.
  }
}

loadDotEnv();
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 8788);
const server = http.createServer(actionHandler);

server.listen(port, host, () => {
  console.log(`WeRead GPT Actions bridge listening on http://${host}:${port}`);
  console.log(`Action token configured: ${Boolean(process.env.ACTION_TOKEN)}`);
  console.log(`WeRead API key configured: ${Boolean(process.env.WEREAD_API_KEY)}`);
});
