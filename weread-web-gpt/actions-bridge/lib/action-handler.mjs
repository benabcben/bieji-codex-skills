import crypto from "node:crypto";

const GATEWAY_URL = "https://i.weread.qq.com/api/agent/gateway";
const SKILL_VERSION = "1.0.4";
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_REQUEST_BYTES = 128 * 1024;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;

const ALLOWED_APIS = new Set([
  "/_list",
  "/store/search",
  "/shelf/sync",
  "/user/notebooks",
  "/personal/today-notes",
  "/book/info",
  "/book/chapterinfo",
  "/book/getprogress",
  "/book/bestbookmarks",
  "/book/bookmarklist",
  "/book/underlines",
  "/book/readreviews",
  "/book/recommend",
  "/book/similar",
  "/readdata/detail",
  "/review/list",
  "/review/list/mine",
  "/review/single",
]);

const BLOCKED_KEYS = new Set([
  "authorization",
  "vid",
  "skill_version",
  "token",
  "api_key",
  "apikey",
  "weread_api_key",
]);

const SECURITY_HEADERS = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
};

function sendJson(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    ...extraHeaders,
  });
  res.end(payload);
}

function sendText(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function sendHtml(res, status, body) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function landingPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>WeRead ChatGPT Bridge</title>
  <style>
    :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f4f7f5; color: #16211b; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: radial-gradient(circle at top left, #dff7e8 0, transparent 34rem), #f4f7f5; }
    main { width: min(1180px, calc(100% - 32px)); margin: 0 auto; padding: 28px 0 64px; }
    nav { display: flex; justify-content: flex-end; gap: 8px; }
    button { border: 1px solid #b8c9bf; background: rgba(255,255,255,.8); color: #1f3a2c; border-radius: 999px; padding: 8px 14px; cursor: pointer; font: inherit; }
    button[aria-pressed="true"] { color: #fff; background: #167a45; border-color: #167a45; }
    .hero { padding: 68px 0 44px; max-width: 780px; }
    .eyebrow { display: inline-flex; gap: 8px; align-items: center; color: #116438; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; font-size: 13px; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: #18a957; box-shadow: 0 0 0 5px rgba(24,169,87,.12); }
    h1 { margin: 18px 0 18px; font-size: clamp(40px, 7vw, 78px); line-height: .98; letter-spacing: -.045em; }
    .lead { margin: 0; color: #526158; font-size: clamp(18px, 2.2vw, 24px); line-height: 1.65; }
    .badges { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
    .badge { padding: 9px 13px; background: #fff; border: 1px solid #d8e1dc; border-radius: 10px; color: #31513f; font-weight: 650; }
    .panel { background: rgba(255,255,255,.84); border: 1px solid #d8e1dc; border-radius: 24px; padding: clamp(22px, 4vw, 42px); box-shadow: 0 18px 55px rgba(36,76,53,.08); }
    h2 { margin: 0 0 26px; font-size: clamp(24px, 3vw, 34px); }
    .flow { display: grid; grid-template-columns: repeat(6, minmax(125px, 1fr)); gap: 26px; align-items: stretch; }
    .step { position: relative; min-height: 112px; display: grid; place-items: center; text-align: center; padding: 16px; background: #fff; border: 1px solid #d7dfda; border-radius: 14px; font-weight: 700; line-height: 1.4; }
    .step:not(:last-child)::after { content: "→"; position: absolute; right: -23px; top: 50%; transform: translateY(-50%); color: #688074; font-size: 24px; }
    .note { margin: 28px 0 0; color: #5b6b62; line-height: 1.7; }
    footer { display: flex; flex-wrap: wrap; gap: 18px; margin-top: 26px; color: #526158; }
    a { color: #116438; font-weight: 700; text-decoration: none; }
    a:hover { text-decoration: underline; }
    @media (max-width: 900px) { .flow { grid-template-columns: 1fr; } .step:not(:last-child)::after { content: "↓"; right: auto; top: auto; bottom: -25px; left: 50%; transform: translateX(-50%); } }
  </style>
</head>
<body>
  <main>
    <nav aria-label="Language">
      <button type="button" data-lang="zh">中文</button>
      <button type="button" data-lang="en">English</button>
    </nav>
    <section class="hero">
      <div class="eyebrow"><span class="dot"></span><span data-i18n="eyebrow">Private read-only bridge</span></div>
      <h1 data-i18n="title">WeRead ChatGPT Bridge</h1>
      <p class="lead" data-i18n="lead">Connect a Custom GPT to your own WeRead data through an isolated Vercel Action.</p>
      <div class="badges"><span class="badge" data-i18n="readOnly">Read-only</span><span class="badge" data-i18n="noStore">No request data storage</span><span class="badge">GPT Actions</span></div>
    </section>
    <section class="panel">
      <h2 data-i18n="how">How it works</h2>
      <div class="flow">
        <div class="step" data-i18n="user">You or a user</div>
        <div class="step" data-i18n="gpt">ChatGPT Custom GPT</div>
        <div class="step">GPT Action OpenAPI</div>
        <div class="step">Vercel actions bridge</div>
        <div class="step" data-i18n="gateway">Official WeRead Agent Gateway</div>
        <div class="step" data-i18n="data">Your WeRead data</div>
      </div>
      <p class="note" data-i18n="note">The browser page never receives your WeRead key or Action token. Configure both values only in the deployment and GPT Action settings.</p>
    </section>
    <footer><a href="/healthz" data-i18n="health">Health status</a><a href="/privacy" data-i18n="privacy">Privacy policy</a><a href="https://github.com/benabcben/bieji-codex-skills">GitHub</a></footer>
  </main>
  <script>
    const copy = {
      en: { eyebrow: "Private read-only bridge", title: "WeRead ChatGPT Bridge", lead: "Connect a Custom GPT to your own WeRead data through an isolated Vercel Action.", readOnly: "Read-only", noStore: "No request data storage", how: "How it works", user: "You or a user", gpt: "ChatGPT Custom GPT", gateway: "Official WeRead Agent Gateway", data: "Your WeRead data", note: "The browser page never receives your WeRead key or Action token. Configure both values only in the deployment and GPT Action settings.", health: "Health status", privacy: "Privacy policy" },
      zh: { eyebrow: "私有只读桥接服务", title: "微信读书 ChatGPT 桥接服务", lead: "通过隔离的 Vercel Action，把自定义 GPT 连接到你自己的微信读书数据。", readOnly: "只读访问", noStore: "不存储请求数据", how: "工作链路", user: "你或使用者", gpt: "ChatGPT 自定义 GPT", gateway: "微信读书官方 Agent Gateway", data: "你的微信读书数据", note: "这个网页不会接收微信读书 Key 或 Action Token。两个值只能配置在部署平台和 GPT Action 设置中。", health: "健康状态", privacy: "隐私政策" }
    };
    const buttons = [...document.querySelectorAll("[data-lang]")];
    function setLanguage(lang) {
      const selected = copy[lang] ? lang : "en";
      document.documentElement.lang = selected === "zh" ? "zh-CN" : "en";
      document.title = copy[selected].title;
      document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = copy[selected][node.dataset.i18n]; });
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === selected)));
      localStorage.setItem("wereadBridgeLang", selected);
    }
    buttons.forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
    setLanguage(localStorage.getItem("wereadBridgeLang") || (navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en"));
  </script>
</body>
</html>`;
}

function authorized(req) {
  const expected = process.env.ACTION_TOKEN || "";
  if (!expected) return false;
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return false;
  const provided = Buffer.from(header.slice(7));
  const expectedBytes = Buffer.from(expected);
  return provided.length === expectedBytes.length && crypto.timingSafeEqual(provided, expectedBytes);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_REQUEST_BYTES) {
        reject(new Error("Request body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function validateInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Request body must be a JSON object");
  if (typeof input.api_name !== "string" || !ALLOWED_APIS.has(input.api_name)) {
    throw new Error(`Unsupported read-only api_name: ${String(input.api_name)}`);
  }
  for (const key of Object.keys(input)) {
    if (BLOCKED_KEYS.has(key.toLowerCase())) throw new Error(`Blocked authentication or identity field: ${key}`);
  }
}

function normalizeInput(input) {
  const body = { ...input };
  const apiName = body.api_name;

  // The WeRead gateway uses inconsistent casing across the read-only APIs.
  // Normalize common model-generated variants at this boundary.
  if (apiName === "/review/list/mine") {
    if (body.bookid === undefined && body.bookId !== undefined) body.bookid = body.bookId;
    delete body.bookId;
  } else if (["/book/bookmarklist", "/book/bestbookmarks", "/book/underlines", "/book/readreviews"].includes(apiName)) {
    if (body.bookId === undefined && body.bookid !== undefined) body.bookId = body.bookid;
    delete body.bookid;
  }

  if (body.chapterUid === undefined && body.chapteruid !== undefined) body.chapterUid = body.chapteruid;
  delete body.chapteruid;
  return body;
}

function shanghaiDate(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  const milliseconds = number > 1_000_000_000_000 ? number : number * 1000;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(milliseconds));
}

function todayInShanghai() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function trimText(value, maxLength = 2000) {
  if (typeof value !== "string") return value;
  return value.length > maxLength ? `${value.slice(0, maxLength)}…` : value;
}

async function callMineReviews(bookid) {
  const reviews = [];
  let synckey;
  let firstPage = {};

  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const pageInput = { api_name: "/review/list/mine", bookid, count: 100 };
    if (synckey !== undefined) pageInput.synckey = synckey;
    const page = await callGateway(pageInput);
    if (pageIndex === 0) firstPage = page;
    if (Array.isArray(page.reviews)) reviews.push(...page.reviews);
    if (Number(page.hasMore) !== 1) break;
    const nextSynckey = page.synckey;
    if (nextSynckey === undefined || nextSynckey === synckey) break;
    synckey = nextSynckey;
  }

  return { ...firstPage, reviews, hasMore: 0 };
}

async function callGateway(input) {
  if (!process.env.WEREAD_API_KEY) throw new Error("WEREAD_API_KEY is not configured on the Action server");

  const body = { ...input, skill_version: SKILL_VERSION };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(GATEWAY_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WEREAD_API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > MAX_RESPONSE_BYTES) throw new Error("WeRead response exceeds the 5 MB safety limit");
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > MAX_RESPONSE_BYTES) throw new Error("WeRead response exceeds the 5 MB safety limit");
    let data;
    try {
      data = JSON.parse(Buffer.from(bytes).toString("utf8"));
    } catch {
      throw new Error(`WeRead returned non-JSON HTTP ${response.status}`);
    }
    if (!response.ok) {
      const detail = data && typeof data === "object" ? `: ${JSON.stringify(data).slice(0, 1000)}` : "";
      throw new Error(`WeRead HTTP ${response.status}${detail}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function callTodayNotes(input) {
  const date = typeof input.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.date)
    ? input.date
    : todayInShanghai();
  const allBooks = [];
  let lastSort;

  for (let pageIndex = 0; pageIndex < 20; pageIndex += 1) {
    const pageInput = { api_name: "/user/notebooks", count: 100 };
    if (lastSort !== undefined) pageInput.lastSort = lastSort;
    const page = await callGateway(pageInput);
    allBooks.push(...(Array.isArray(page.books) ? page.books : []));
    if (Number(page.hasMore) !== 1) break;
    const nextSort = allBooks.at(-1)?.sort;
    if (nextSort === undefined || nextSort === lastSort) break;
    lastSort = nextSort;
  }

  const updatedBooks = allBooks.filter((entry) => {
    const timestamp = entry.sort ?? entry.updateTime ?? entry.readUpdateTime;
    return shanghaiDate(timestamp) === date;
  });

  const books = await Promise.all(updatedBooks.slice(0, 20).map(async (entry) => {
    const bookId = entry.bookId ?? entry.book?.bookId ?? entry.bookInfo?.bookId;
    if (!bookId) return { notebook: entry, error: "笔记本回包缺少 bookId" };

    const [bookmarklist, reviewListMine] = await Promise.all([
      callGateway({ api_name: "/book/bookmarklist", bookId }).catch((error) => ({ error: error.message })),
      callMineReviews(bookId).catch((error) => ({ error: error.message })),
    ]);

    const chapters = new Map((bookmarklist.chapters || []).map((chapter) => [chapter.chapterUid, chapter.title]));
    const highlights = Array.isArray(bookmarklist.updated)
      ? bookmarklist.updated
        .filter((item) => shanghaiDate(item.createTime) === date)
        .map((item) => ({
          markText: trimText(item.markText),
          chapterUid: item.chapterUid,
          chapterTitle: chapters.get(item.chapterUid),
          range: item.range,
          createTime: item.createTime,
        }))
      : [];
    const thoughts = Array.isArray(reviewListMine.reviews)
      ? reviewListMine.reviews
        .filter((item) => shanghaiDate(item.review?.createTime ?? item.createTime) === date)
        .map((item) => {
          const review = item.review || item;
          return {
            content: trimText(review.content),
            abstract: trimText(review.abstract),
            chapterUid: review.chapterUid,
            chapterName: review.chapterName,
            range: review.range,
            createTime: review.createTime,
          };
        })
      : [];
    return {
      bookId,
      book: {
        bookId,
        title: entry.book?.title ?? entry.title,
        author: entry.book?.author ?? entry.author,
      },
      highlights,
      thoughts,
      errors: [bookmarklist.error, reviewListMine.error].filter(Boolean),
    };
  }));

  return { api_name: "/personal/today-notes", date, books };
}

async function callWeRead(input) {
  validateInput(input);
  if (input.api_name === "/personal/today-notes") return callTodayNotes(input);
  return callGateway(normalizeInput(input));
}

export async function actionHandler(req, res) {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/" && req.method === "GET") return sendHtml(res, 200, landingPage());
  if (url.pathname === "/healthz" && req.method === "GET") {
    return sendJson(res, 200, {
      ok: true,
      actionTokenConfigured: Boolean(process.env.ACTION_TOKEN),
      wereadKeyConfigured: Boolean(process.env.WEREAD_API_KEY),
      readOnly: true,
    });
  }
  if (url.pathname === "/privacy" && req.method === "GET") {
    return sendText(res, 200, "This private GPT Action only forwards read-only WeRead requests authenticated by the owner. No request data is stored.\n\n此私有 GPT Action 只转发经所有者鉴权的微信读书只读请求，不存储请求数据。\n", { "Content-Type": "text/plain; charset=utf-8" });
  }
  const actionPath = url.pathname === "/actions/weread" || url.pathname === "/api/index.mjs" || url.pathname === "/api";
  if (!actionPath) return sendText(res, 404, "Not found\n");
  if (req.method === "OPTIONS") return sendText(res, 204, "", { Allow: "POST, OPTIONS" });
  if (req.method !== "POST") return sendText(res, 405, "Use POST /actions/weread\n", { Allow: "POST, OPTIONS" });
  if (!authorized(req)) return sendJson(res, 401, { error: "Unauthorized" }, { "WWW-Authenticate": "Bearer" });

  try {
    const input = JSON.parse(await readBody(req));
    const data = await callWeRead(input);
    return sendJson(res, 200, data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Action request failed";
    const status = message.includes("Unsupported") || message.includes("Blocked") || message.includes("JSON") ? 400 : 502;
    return sendJson(res, status, { error: message });
  }
}

export { ALLOWED_APIS };
