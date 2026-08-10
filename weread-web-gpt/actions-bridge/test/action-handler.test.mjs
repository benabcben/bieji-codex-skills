import assert from "node:assert/strict";
import { Readable } from "node:stream";
import test from "node:test";

import { actionHandler } from "../lib/action-handler.mjs";

async function request({ method = "GET", url = "/", headers = {}, body = "" } = {}) {
  const req = Readable.from(body ? [body] : []);
  req.method = method;
  req.url = url;
  req.headers = { host: "localhost", ...headers };

  const response = { status: 0, headers: {}, body: "" };
  const res = {
    writeHead(status, responseHeaders) {
      response.status = status;
      response.headers = responseHeaders;
    },
    end(payload = "") {
      response.body = String(payload);
    },
  };

  await actionHandler(req, res);
  return response;
}

test("landing page exposes a bilingual switch without secrets", async () => {
  const response = await request();
  assert.equal(response.status, 200);
  assert.match(response.headers["Content-Type"], /^text\/html/);
  assert.match(response.body, /微信读书 ChatGPT 桥接服务/);
  assert.match(response.body, /WeRead ChatGPT Bridge/);
  assert.match(response.body, /data-lang="zh"/);
  assert.doesNotMatch(response.body, /wrk-[A-Za-z0-9_-]{8,}/);
});

test("health endpoint stays read-only", async () => {
  const response = await request({ url: "/healthz" });
  assert.equal(response.status, 200);
  const body = JSON.parse(response.body);
  assert.equal(body.readOnly, true);
});

test("privacy endpoint is bilingual", async () => {
  const response = await request({ url: "/privacy" });
  assert.equal(response.status, 200);
  assert.match(response.body, /No request data is stored/);
  assert.match(response.body, /不存储请求数据/);
});

test("action endpoint rejects unauthenticated requests", async () => {
  const response = await request({ method: "POST", url: "/actions/weread", body: "{}" });
  assert.equal(response.status, 401);
});
