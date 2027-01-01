const GITHUB_OWNER = "AtitBimali";
const PORTFOLIO_URL = "https://atitbimali.com.np";
const NOTES_ORIGIN = "https://notes.atitbimali.com.np";
const FEATURED_REPOS = ["linux-kernel-internal"];
const NOTES_TOPICS = new Set(["notes", "kernel-notes"]);
const MAX_SUBSCRIBE_BODY_BYTES = 16 * 1024;
const MAX_RAW_FILE_BYTES = 2 * 1024 * 1024;
const TREE_CACHE_TTL_SECONDS = 300;
const RAW_CACHE_TTL_SECONDS = 30;
const USER_AGENT = "AtitBimali-Notes-Worker/1.0";

const MARKDOWN_EXT_RE = /\.(md|markdown)$/i;
const BINARY_REDIRECT_EXT_RE = /\.(png|jpe?g|gif|svg|webp|avif|ico|pdf|woff2?|ttf|otf|mp4|webm|mp3|wav)$/i;
const REPO_NAME_RE = /^[A-Za-z0-9._-]{1,100}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_SOURCES = new Set(["popup", "section", "notes", "footer", "portfolio", "test"]);

const CODE_LANG_MAP = {
  c: "c",
  h: "c",
  cc: "cpp",
  cpp: "cpp",
  hpp: "cpp",
  s: "x86asm",
  asm: "x86asm",
  rs: "rust",
  go: "go",
  py: "python",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  tsx: "typescript",
  jsx: "javascript",
  css: "css",
  scss: "scss",
  html: "xml",
  xml: "xml",
  sql: "sql",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  toml: "ini",
  ini: "ini",
  cfg: "ini",
  conf: "ini",
  txt: "plaintext",
  ld: "plaintext",
  mk: "makefile",
  diff: "diff",
  patch: "diff",
  dockerfile: "dockerfile",
  makefile: "makefile",
  license: "plaintext",
  gitignore: "plaintext",
};

const TEXT_SPECIAL_NAMES = new Set(["makefile", "dockerfile", "license", "notice", "authors", ".gitignore", ".editorconfig"]);

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function escapeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function validateEmail(raw) {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length < 5 || email.length > 254) return null;
  if (!EMAIL_RE.test(email)) return null;
  return email;
}

export function naturalCompare(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export function encodeRepoPath(repoPath) {
  return String(repoPath || "")
    .split("/")
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

export function resolveRepoPath(baseDir, relPath) {
  const cleanRel = String(relPath || "").replace(/\\/g, "/");
  const isAbsolute = cleanRel.startsWith("/");
  const combined = isAbsolute ? cleanRel : (baseDir ? `${baseDir}/${cleanRel}` : cleanRel);
  const parts = [];
  for (const part of combined.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return parts.join("/");
}

export function rewriteGithubOrRelativeUrl(rawHref, owner, repo, currentFilePath, isImage = false) {
  if (!rawHref) return rawHref;
  const href = String(rawHref).trim();
  if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(href)) {
    return href;
  }

  let hash = "";
  let query = "";
  let work = href;
  const hashIdx = work.indexOf("#");
  if (hashIdx !== -1) {
    hash = work.slice(hashIdx);
    work = work.slice(0, hashIdx);
  }
  const queryIdx = work.indexOf("?");
  if (queryIdx !== -1) {
    query = work.slice(queryIdx);
    work = work.slice(0, queryIdx);
  }

  const baseDir = currentFilePath && currentFilePath.includes("/")
    ? currentFilePath.slice(0, currentFilePath.lastIndexOf("/"))
    : "";

  if (/^https?:\/\//i.test(work)) {
    try {
      const parsed = new URL(work);
      if (parsed.hostname.toLowerCase() === "github.com") {
        const segs = parsed.pathname.split("/").filter(Boolean);
        if (
          segs.length >= 4 &&
          segs[0].toLowerCase() === owner.toLowerCase() &&
          segs[1].toLowerCase() === repo.toLowerCase() &&
          (segs[2] === "blob" || segs[2] === "tree")
        ) {
          const branch = segs[3];
          const targetPath = segs.slice(4).map((s) => decodeURIComponent(s)).join("/");
          if (isImage && segs[2] === "blob") {
            return `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${encodeRepoPath(targetPath)}`;
          }
          return `/${encodeURIComponent(repo)}/${encodeRepoPath(targetPath)}${hash}`;
        }
        if (
          segs.length === 2 &&
          segs[0].toLowerCase() === owner.toLowerCase() &&
          segs[1].toLowerCase() === repo.toLowerCase()
        ) {
          return `/${encodeURIComponent(repo)}${hash}`;
        }
      }
    } catch {
      return href;
    }
    return href;
  }

  if (work.startsWith("//")) return href;

  const decodedWork = work
    .split("/")
    .map((seg) => {
      try {
        return decodeURIComponent(seg);
      } catch {
        return seg;
      }
    })
    .join("/");

  const resolved = resolveRepoPath(baseDir, decodedWork);
  if (!resolved) {
    return isImage ? href : `/${encodeURIComponent(repo)}${hash}`;
  }
  if (isImage) {
    return { kind: "raw", path: resolved, query, hash };
  }
  return `/${encodeURIComponent(repo)}/${encodeRepoPath(resolved)}${hash}`;
}

export function extractMarkdownMeta(markdown, fallbackTitle) {
  const text = String(markdown || "").replace(/\r\n/g, "\n");
  const withoutFrontmatter = text.replace(/^---\n[\s\S]*?\n---\n+/, "");
  const h1Match = withoutFrontmatter.match(/^#\s+(.+?)\s*$/m);
  const title = h1Match
    ? h1Match[1].replace(/[*_`~]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim()
    : fallbackTitle;

  const lines = withoutFrontmatter.split("\n");
  let description = "";
  let inCode = false;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("```") || line.startsWith("~~~")) {
      inCode = !inCode;
      continue;
    }
    if (inCode || !line || line.startsWith("#") || line.startsWith("![") || line.startsWith("<") || line.startsWith("|") || line.startsWith("---")) {
      continue;
    }
    const cleaned = line
      .replace(/^>\s*(\[![A-Z]+\])?\s*/, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .trim();
    if (cleaned.length >= 16) {
      description = cleaned.length > 180 ? `${cleaned.slice(0, 177).trim()}...` : cleaned;
      break;
    }
  }

  const words = withoutFrontmatter
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(words / 220));
  return { title, description, words, readingMinutes };
}

function getCorsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowed =
    origin === "https://atitbimali.com.np" ||
    origin === "https://www.atitbimali.com.np" ||
    origin === "https://notes.atitbimali.com.np" ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (allowed) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (!origin) {
    headers["Access-Control-Allow-Origin"] = PORTFOLIO_URL;
  }
  return headers;
}

function jsonResponse(data, status, request, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...getCorsHeaders(request),
      ...extraHeaders,
    },
  });
}

function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      ...extraHeaders,
    },
  });
}

function githubHeaders(env, accept = "application/vnd.github+json") {
  const headers = {
    "User-Agent": USER_AGENT,
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (env && typeof env.GITHUB_TOKEN === "string" && env.GITHUB_TOKEN.trim()) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN.trim()}`;
  }
  return headers;
}

async function cachedFetchJson(url, env, ctx, ttlSeconds, bypassCache) {
  const cache = caches.default;
  const cacheKey = new Request(`https://notes-cache.internal/json?u=${encodeURIComponent(url)}`, { method: "GET" });

  if (!bypassCache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      const payload = await cached.json();
      return { ok: true, status: 200, data: payload, fromCache: true };
    }
  }

  const res = await fetch(url, { headers: githubHeaders(env) });
  if (!res.ok) {
    const errText = (await res.text()).slice(0, 400);
    return { ok: false, status: res.status, error: errText, fromCache: false };
  }

  const data = await res.json();
  const toCache = new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${ttlSeconds}`,
    },
  });
  ctx.waitUntil(cache.put(cacheKey, toCache));
  return { ok: true, status: 200, data, fromCache: false };
}

async function readBoundedText(response, maxBytes) {
  const contentLength = Number(response.headers.get("Content-Length") || 0);
  if (contentLength > maxBytes) {
    throw new Error(`File exceeds maximum supported size (${Math.round(maxBytes / 1024)} KB).`);
  }
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let total = 0;
  let result = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel("payload_too_large");
      throw new Error(`File exceeds maximum supported size (${Math.round(maxBytes / 1024)} KB).`);
    }
    result += decoder.decode(value, { stream: true });
  }
  result += decoder.decode();
  return result;
}

async function fetchRawFile(repo, branch, filePath, ctx, bypassCache) {
  const rawUrl = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodeRepoPath(filePath)}`;
  const cache = caches.default;
  const cacheKey = new Request(`https://notes-cache.internal/raw?u=${encodeURIComponent(rawUrl)}`, { method: "GET" });

  if (!bypassCache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      return { ok: true, text: await cached.text(), rawUrl, fromCache: true };
    }
  }

  const res = await fetch(rawUrl, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    return { ok: false, status: res.status, rawUrl, fromCache: false };
  }

  const text = await readBoundedText(res, MAX_RAW_FILE_BYTES);
  const toCache = new Response(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": `public, max-age=${RAW_CACHE_TTL_SECONDS}`,
    },
  });
  ctx.waitUntil(cache.put(cacheKey, toCache));
  return { ok: true, text, rawUrl, fromCache: false };
}

async function fetchRepoMetadata(repo, env, ctx, bypassCache) {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${encodeURIComponent(repo)}`;
  return cachedFetchJson(url, env, ctx, TREE_CACHE_TTL_SECONDS, bypassCache);
}

async function fetchRepoTree(repo, branch, env, ctx, bypassCache) {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;
  return cachedFetchJson(url, env, ctx, TREE_CACHE_TTL_SECONDS, bypassCache);
}

function buildFriendlyTitle(filePath) {
  const base = filePath.split("/").pop() || filePath;
  const withoutExt = base.replace(MARKDOWN_EXT_RE, "");
  if (/^readme$/i.test(withoutExt)) {
    const parts = filePath.split("/");
    return parts.length > 1 ? parts[parts.length - 2].replace(/[-_]+/g, " ") : "Overview";
  }
  return withoutExt
    .replace(/^\d+[-_.\s]+/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || base;
}

function sortTreePaths(entries) {
  return [...entries].sort((a, b) => {
    const aParts = a.path.split("/");
    const bParts = b.path.split("/");
    const aIsRootReadme = aParts.length === 1 && /^readme\.(md|markdown)$/i.test(aParts[0]);
    const bIsRootReadme = bParts.length === 1 && /^readme\.(md|markdown)$/i.test(bParts[0]);
    if (aIsRootReadme && !bIsRootReadme) return -1;
    if (!aIsRootReadme && bIsRootReadme) return 1;

    const len = Math.min(aParts.length, bParts.length);
    for (let i = 0; i < len; i++) {
      if (aParts[i] !== bParts[i]) {
        const aIsDir = i < aParts.length - 1 || a.type === "tree";
        const bIsDir = i < bParts.length - 1 || b.type === "tree";
        if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
        return naturalCompare(aParts[i], bParts[i]);
      }
    }
    return aParts.length - bParts.length;
  });
}

function getFileExtension(path) {
  const base = (path.split("/").pop() || "").toLowerCase();
  if (TEXT_SPECIAL_NAMES.has(base)) return base;
  const idx = base.lastIndexOf(".");
  return idx === -1 ? "" : base.slice(idx + 1);
}

function detectCodeLanguage(path) {
  const ext = getFileExtension(path);
  return CODE_LANG_MAP[ext] || null;
}

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

async function fetchNotesFeedData(env, ctx, bypassCache) {
  const listUrl = `https://api.github.com/users/${GITHUB_OWNER}/repos?per_page=100&sort=pushed`;
  const listRes = await cachedFetchJson(listUrl, env, ctx, TREE_CACHE_TTL_SECONDS, bypassCache);

  const selectedMap = new Map();
  let rateLimited = false;

  if (listRes.ok && Array.isArray(listRes.data)) {
    for (const r of listRes.data) {
      if (r.private) continue;
      const isFeatured = FEATURED_REPOS.some((f) => f.toLowerCase() === r.name.toLowerCase());
      const topics = Array.isArray(r.topics) ? r.topics.map((t) => String(t).toLowerCase()) : [];
      const hasNotesTopic = topics.some((t) => NOTES_TOPICS.has(t));
      if (isFeatured || hasNotesTopic) {
        selectedMap.set(r.name.toLowerCase(), r);
      }
    }
  } else if (listRes.status === 403 || listRes.status === 429) {
    rateLimited = true;
  }

  for (const name of FEATURED_REPOS) {
    if (!selectedMap.has(name.toLowerCase())) {
      const metaRes = await fetchRepoMetadata(name, env, ctx, bypassCache);
      if (metaRes.ok && metaRes.data && !metaRes.data.private) {
        selectedMap.set(name.toLowerCase(), metaRes.data);
      } else {
        if (metaRes.status === 403 || metaRes.status === 429) rateLimited = true;
        selectedMap.set(name.toLowerCase(), {
          name,
          description:
            name === "linux-kernel-internal"
              ? "Notes on how the Linux kernel works internally: boot process, process management, filesystems, device drivers, and networking."
              : "Notes repository.",
          default_branch: "main",
          pushed_at: null,
          topics: ["linux", "kernel", "notes"],
          html_url: `https://github.com/${GITHUB_OWNER}/${name}`,
          stargazers_count: 0,
          fallback: true,
        });
      }
    }
  }

  const orderedRepos = [...selectedMap.values()].sort((a, b) => {
    const aFeat = FEATURED_REPOS.findIndex((f) => f.toLowerCase() === a.name.toLowerCase());
    const bFeat = FEATURED_REPOS.findIndex((f) => f.toLowerCase() === b.name.toLowerCase());
    if (aFeat !== -1 && bFeat === -1) return -1;
    if (aFeat === -1 && bFeat !== -1) return 1;
    if (aFeat !== -1 && bFeat !== -1) return aFeat - bFeat;
    return String(b.pushed_at || "").localeCompare(String(a.pushed_at || ""));
  });

  const repos = await Promise.all(
    orderedRepos.map(async (r) => {
      const branch = r.default_branch || "main";
      let markdownCount = 0;
      let fileCount = 0;
      let recentFiles = [];
      let hasReadme = false;

      const treeRes = await fetchRepoTree(r.name, branch, env, ctx, bypassCache);
      if (treeRes.ok && treeRes.data && Array.isArray(treeRes.data.tree)) {
        const blobs = treeRes.data.tree.filter((item) => item.type === "blob");
        fileCount = blobs.length;
        const mdFiles = sortTreePaths(blobs.filter((item) => MARKDOWN_EXT_RE.test(item.path)));
        markdownCount = mdFiles.length;
        hasReadme = mdFiles.some((item) => /^readme\.(md|markdown)$/i.test(item.path));
        recentFiles = mdFiles.slice(0, 6).map((item) => ({
          title: buildFriendlyTitle(item.path),
          path: item.path,
          url: `${NOTES_ORIGIN}/${encodeURIComponent(r.name)}/${encodeRepoPath(item.path)}`,
          size: item.size || 0,
        }));
      } else if (treeRes.status === 403 || treeRes.status === 429) {
        rateLimited = true;
      }

      return {
        name: r.name,
        description: r.description || "Notes repository.",
        defaultBranch: branch,
        pushedAt: r.pushed_at || null,
        topics: Array.isArray(r.topics) ? r.topics : [],
        stars: r.stargazers_count || 0,
        featured: FEATURED_REPOS.some((f) => f.toLowerCase() === r.name.toLowerCase()),
        githubUrl: r.html_url || `https://github.com/${GITHUB_OWNER}/${r.name}`,
        notesUrl: `${NOTES_ORIGIN}/${encodeURIComponent(r.name)}`,
        markdownCount,
        fileCount,
        hasReadme,
        recentFiles,
      };
    })
  );

  return {
    owner: GITHUB_OWNER,
    notesUrl: NOTES_ORIGIN,
    fetchedAt: new Date().toISOString(),
    rateLimited,
    repos,
  };
}

async function handleSubscribe(request, env) {
  let bodyText = "";
  try {
    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > MAX_SUBSCRIBE_BODY_BYTES) {
      return jsonResponse({ ok: false, error: "Request payload is too large." }, 413, request);
    }
    bodyText = await readBoundedText(request, MAX_SUBSCRIBE_BODY_BYTES);
  } catch {
    return jsonResponse({ ok: false, error: "Request payload is too large." }, 413, request);
  }

  let payload;
  try {
    payload = JSON.parse(bodyText || "{}");
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400, request);
  }

  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return jsonResponse({ ok: true, alreadySubscribed: false, message: "Subscribed!" }, 200, request);
  }

  const email = validateEmail(payload.email);
  if (!email) {
    return jsonResponse({ ok: false, error: "Please enter a valid email address." }, 400, request);
  }

  const rawName = typeof payload.name === "string" ? payload.name.trim() : "";
  const name = rawName ? rawName.slice(0, 100) : null;
  const rawSource = typeof payload.source === "string" ? payload.source.trim().toLowerCase() : "portfolio";
  const source = ALLOWED_SOURCES.has(rawSource) ? rawSource : "portfolio";
  const id = crypto.randomUUID();

  try {
    await env.DB.prepare(
      "INSERT INTO subscribers (id, email, name, source, status) VALUES (?, ?, ?, ?, 'active')"
    )
      .bind(id, email, name, source)
      .run();

    console.log(JSON.stringify({ event: "newsletter_subscribed", source, hasName: Boolean(name) }));
    return jsonResponse(
      {
        ok: true,
        alreadySubscribed: false,
        message: "Subscribed! You'll get occasional updates when new notes drop.",
      },
      201,
      request
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/UNIQUE constraint failed/i.test(msg)) {
      console.log(JSON.stringify({ event: "newsletter_duplicate", source }));
      return jsonResponse(
        {
          ok: true,
          alreadySubscribed: true,
          message: "You're already subscribed. Thanks for following along.",
        },
        200,
        request
      );
    }
    console.error(JSON.stringify({ event: "newsletter_db_error", error: msg }));
    return jsonResponse({ ok: false, error: "Could not save your subscription right now. Please try again." }, 500, request);
  }
}

const SHARED_STYLES = `
:root {
  --bg: #fafafd;
  --surface: #ffffff;
  --surface-subtle: #f3f4f9;
  --border: #e4e6f1;
  --border-strong: #c7cde3;
  --ink: #111827;
  --ink-muted: #4b5563;
  --ink-faint: #6b7280;
  --accent: #5b21b6;
  --accent-hover: #6d28d9;
  --accent-bright: #6c63ff;
  --accent-soft: rgba(91, 33, 182, 0.09);
  --btn-primary-bg: #5b21b6;
  --btn-primary-hover: #6d28d9;
  --btn-primary-ink: #ffffff;
  --accent-2: #0d9488;
  --accent-2-soft: rgba(13, 148, 136, 0.1);
  --code-bg: #f3f4f9;
  --alert-note: #2563eb;
  --alert-tip: #15803d;
  --alert-important: #7c3aed;
  --alert-warning: #b45309;
  --alert-caution: #b91c1c;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.04);
  --shadow-md: 0 6px 24px rgba(15, 23, 42, 0.08);
  --font-display: "Plus Jakarta Sans", "Inter", -apple-system, sans-serif;
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --header-h: 68px;
  --radius: 12px;
  --radius-sm: 8px;
}

[data-theme="dark"] {
  --bg: #121624;
  --surface: #191f31;
  --surface-subtle: #232b42;
  --border: #2a334d;
  --border-strong: #3d496b;
  --ink: #f3f4f8;
  --ink-muted: #a5b0c8;
  --ink-faint: #7c88a6;
  --accent: #8b7cf6;
  --accent-hover: #a78bfa;
  --accent-bright: #8b7cf6;
  --accent-soft: rgba(139, 124, 246, 0.16);
  --btn-primary-bg: #6c63ff;
  --btn-primary-hover: #7c74ff;
  --btn-primary-ink: #ffffff;
  --accent-2: #2dd4bf;
  --accent-2-soft: rgba(45, 212, 191, 0.14);
  --code-bg: #1e2538;
  --alert-note: #60a5fa;
  --alert-tip: #4ade80;
  --alert-important: #a78bfa;
  --alert-warning: #fbbf24;
  --alert-caution: #f87171;
  --shadow-sm: 0 2px 10px rgba(0, 0, 0, 0.25);
  --shadow-md: 0 10px 30px rgba(0, 0, 0, 0.38);
}

*, *::before, *::after { box-sizing: border-box; }
html, body, .sidebar, .toc-rail {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
html::-webkit-scrollbar,
body::-webkit-scrollbar,
.sidebar::-webkit-scrollbar,
.toc-rail::-webkit-scrollbar {
  display: none;
}
html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; overflow-x: hidden; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 16px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
  transition: background-color 0.2s ease, color 0.2s ease;
}

a { color: var(--accent); text-decoration: none; transition: color 0.15s ease; }
a:hover { color: var(--accent-hover); text-decoration: underline; text-underline-offset: 3px; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }

.progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 2.5px;
  width: 0%;
  background: linear-gradient(90deg, var(--accent-bright), var(--accent-2));
  z-index: 120;
  transition: width 0.08s linear;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  height: var(--header-h);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  max-width: 1400px;
  height: 100%;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.brand-link {
  color: var(--ink);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: -0.02em;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.brand-link:hover { text-decoration: none; color: var(--accent); }
.brand-bracket {
  font-family: var(--font-mono);
  font-size: 0.9rem;
  color: var(--accent);
  font-weight: 500;
}

.brand-sep { color: var(--ink-faint); font-family: var(--font-mono); font-size: 0.85rem; }
.brand-sub {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.brand-sub:hover { color: var(--accent); text-decoration: none; }

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 600;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.14s ease, box-shadow 0.16s ease;
}
.btn:hover { background: var(--surface-subtle); border-color: var(--border-strong); color: var(--ink); text-decoration: none; transform: translateY(-1px); }
.btn:active { transform: translateY(0); }
.btn-primary {
  background: var(--btn-primary-bg);
  border-color: var(--btn-primary-bg);
  color: var(--btn-primary-ink);
}
.btn-primary:hover {
  background: var(--btn-primary-hover);
  border-color: var(--btn-primary-hover);
  color: var(--btn-primary-ink);
  box-shadow: var(--shadow-sm);
}
.btn-ghost { background: transparent; border-color: transparent; color: var(--ink-muted); font-weight: 500; }
.btn-ghost:hover { background: var(--surface-subtle); color: var(--ink); border-color: transparent; transform: none; }

.sidebar-toggle { display: none; }

.icon-btn {
  width: 38px;
  height: 38px;
  padding: 0;
}
.icon-btn svg {
  display: block;
}
#theme-icon-sun { display: none; }
#theme-icon-moon { display: inline-flex; }
[data-theme="dark"] #theme-icon-sun { display: inline-flex; }
[data-theme="dark"] #theme-icon-moon { display: none; }

/* Hub page */
.hub-shell {
  position: relative;
  max-width: 960px;
  margin: 0 auto;
  padding: 56px 24px 80px;
}
.hub-shell::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100vw;
  height: 360px;
  background:
    radial-gradient(560px 260px at 78% 12%, color-mix(in srgb, var(--accent-bright) 10%, transparent), transparent 72%),
    radial-gradient(460px 220px at 18% 8%, color-mix(in srgb, var(--accent-2) 7%, transparent), transparent 70%);
  pointer-events: none;
  z-index: -1;
}
.eyebrow {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--accent);
  margin-bottom: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.hub-title {
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 4.2vw, 2.85rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin: 0 0 28px;
  color: var(--ink);
}

.notice-banner {
  padding: 12px 16px;
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-size: 0.86rem;
  color: var(--ink-muted);
  margin-bottom: 24px;
}

.repo-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  margin-bottom: 44px;
}

.repo-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 26px;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
}
.repo-card:hover {
  border-color: var(--border-strong);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.repo-card-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}
.repo-name {
  font-family: var(--font-display);
  font-size: 1.38rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ink);
}
.repo-name:hover { color: var(--accent); text-decoration: none; }

.repo-meta {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-faint);
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.repo-desc {
  color: var(--ink-muted);
  margin: 0 0 16px;
  font-size: 0.96rem;
}

.file-list {
  list-style: none;
  margin: 0 0 18px;
  padding: 0;
  border-top: 1px solid var(--border);
}
.file-list li {
  border-bottom: 1px solid var(--border);
}
.file-list a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 2px;
  color: var(--ink);
  font-size: 0.92rem;
}
.file-list a:hover { color: var(--accent); text-decoration: none; }
.file-list .file-path {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--ink-faint);
  white-space: nowrap;
}

.repo-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.tag {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
}

/* Reader 3-pane layout */
.reader-layout {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr) 220px;
  min-height: calc(100vh - var(--header-h));
}

.sidebar {
  border-right: 1px solid var(--border);
  padding: 20px 14px 40px;
  position: sticky;
  top: var(--header-h);
  height: calc(100vh - var(--header-h));
  overflow-y: auto;
  background: var(--bg);
}

.sidebar-repo-head {
  padding: 0 6px 14px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 12px;
}
.sidebar-repo-name {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink);
  display: block;
  word-break: break-word;
}
.sidebar-repo-name:hover { color: var(--accent); text-decoration: none; }
.sidebar-repo-sub {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--ink-faint);
  margin-top: 2px;
}

.tree-search {
  width: 100%;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  margin-bottom: 12px;
}
.tree-search:focus { border-color: var(--accent); outline: none; }

.tree-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.tree-group-label {
  font-family: var(--font-mono);
  font-size: 0.69rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
  padding: 12px 6px 4px;
  font-weight: 600;
}
.tree-item a {
  display: block;
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 0.84rem;
  color: var(--ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tree-item a:hover { background: var(--surface-subtle); color: var(--ink); text-decoration: none; }
.tree-item a.active {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}
.tree-item.is-code a { font-family: var(--font-mono); font-size: 0.76rem; }

.reader-main {
  padding: 36px clamp(20px, 4vw, 56px) 80px;
  min-width: 0;
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
}

.breadcrumbs {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--ink-faint);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
}
.breadcrumbs a { color: var(--ink-muted); }
.breadcrumbs a:hover { color: var(--accent); }

.doc-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 16px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.73rem;
  color: var(--ink-faint);
}
.doc-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.doc-links {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.doc-links a { color: var(--ink-muted); }
.doc-links a:hover { color: var(--accent); }

/* Markdown Typography */
.markdown-body {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--ink);
  word-wrap: break-word;
}
.markdown-body h1,
.markdown-body h2,
.markdown-body h3,
.markdown-body h4 {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.22;
  color: var(--ink);
  scroll-margin-top: calc(var(--header-h) + 20px);
}
.markdown-body h1 {
  font-size: clamp(1.9rem, 3.6vw, 2.45rem);
  font-weight: 800;
  margin: 0 0 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}
.markdown-body h2 {
  font-size: 1.5rem;
  margin: 2.2em 0 0.7em;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--border);
}
.markdown-body h3 { font-size: 1.22rem; margin: 1.7em 0 0.55em; }
.markdown-body h4 { font-size: 1.04rem; margin: 1.4em 0 0.45em; }

.heading-anchor {
  margin-left: 8px;
  font-family: var(--font-mono);
  font-size: 0.78em;
  color: var(--ink-faint);
  opacity: 0;
  transition: opacity 0.15s ease;
  text-decoration: none !important;
}
.markdown-body h1:hover .heading-anchor,
.markdown-body h2:hover .heading-anchor,
.markdown-body h3:hover .heading-anchor,
.markdown-body h4:hover .heading-anchor,
.heading-anchor:focus { opacity: 1; }

.markdown-body p { margin: 0 0 1.1em; }
.markdown-body ul, .markdown-body ol { margin: 0 0 1.2em; padding-left: 1.5em; }
.markdown-body li { margin: 0.3em 0; }
.markdown-body li input[type="checkbox"] { margin-right: 6px; accent-color: var(--accent); }
.markdown-body hr { border: 0; border-top: 1px solid var(--border); margin: 2em 0; }
.markdown-body img {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  margin: 12px 0;
  background: var(--surface);
}
.markdown-body blockquote {
  margin: 1.2em 0;
  padding: 6px 0 6px 18px;
  border-left: 3px solid var(--border-strong);
  color: var(--ink-muted);
}
.markdown-body code {
  font-family: var(--font-mono);
  font-size: 0.85em;
  background: var(--code-bg);
  padding: 0.14em 0.38em;
  border-radius: 4px;
}
.code-block-wrap {
  position: relative;
  margin: 1.3em 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}
.code-block-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  background: var(--surface-subtle);
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--ink-faint);
}
.copy-code-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink-muted);
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  padding: 2px 8px;
  cursor: pointer;
}
.copy-code-btn:hover { color: var(--ink); border-color: var(--border-strong); }
.code-block-wrap pre {
  margin: 0;
  padding: 14px 16px;
  overflow-x: auto;
  background: transparent;
}
.code-block-wrap pre code {
  background: transparent;
  padding: 0;
  font-size: 0.84rem;
  line-height: 1.6;
}
.table-wrap {
  overflow-x: auto;
  margin: 1.3em 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}
.markdown-body table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.markdown-body th, .markdown-body td {
  text-align: left;
  padding: 10px 14px;
  border-bottom: 1px solid var(--border);
}
.markdown-body th {
  background: var(--surface-subtle);
  font-weight: 600;
  font-size: 0.82rem;
}
.markdown-body tr:last-child td { border-bottom: 0; }

.md-alert {
  margin: 1.3em 0;
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  border-left-width: 3px;
  background: var(--surface);
}
.md-alert-title {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 4px;
}
.md-alert-note { border-left-color: var(--alert-note); }
.md-alert-note .md-alert-title { color: var(--alert-note); }
.md-alert-tip { border-left-color: var(--alert-tip); }
.md-alert-tip .md-alert-title { color: var(--alert-tip); }
.md-alert-important { border-left-color: var(--alert-important); }
.md-alert-important .md-alert-title { color: var(--alert-important); }
.md-alert-warning { border-left-color: var(--alert-warning); }
.md-alert-warning .md-alert-title { color: var(--alert-warning); }
.md-alert-caution { border-left-color: var(--alert-caution); }
.md-alert-caution .md-alert-title { color: var(--alert-caution); }
.md-alert p:last-child { margin-bottom: 0; }

.mermaid-box {
  margin: 1.4em 0;
  padding: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  overflow-x: auto;
  text-align: center;
}

/* Prev/Next navigation */
.doc-pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--border);
}
.pager-card {
  display: block;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.pager-card:hover { border-color: var(--border-strong); box-shadow: var(--shadow-md); text-decoration: none; }
.pager-dir {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
  margin-bottom: 4px;
}
.pager-title { font-size: 0.92rem; font-weight: 600; }
.pager-next { text-align: right; grid-column: 2; }

/* Right TOC rail */
.toc-rail {
  padding: 36px 16px 40px 8px;
  position: sticky;
  top: var(--header-h);
  height: calc(100vh - var(--header-h));
  overflow-y: auto;
}
.toc-heading {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
  margin: 0 0 10px 10px;
}
.toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-left: 1px solid var(--border);
}
.toc-list a {
  display: block;
  padding: 4px 0 4px 12px;
  font-size: 0.79rem;
  line-height: 1.4;
  color: var(--ink-muted);
  border-left: 2px solid transparent;
  margin-left: -1px;
}
.toc-list a:hover { color: var(--ink); text-decoration: none; }
.toc-list a.active { color: var(--accent); border-left-color: var(--accent); font-weight: 600; }
.toc-list .toc-l3 a { padding-left: 22px; font-size: 0.76rem; }

/* Newsletter box matching portfolio */
.newsletter-box {
  margin-top: 44px;
  padding: 28px;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--accent-bright) 6%, var(--surface)),
    color-mix(in srgb, var(--accent-2) 6%, var(--surface))
  );
  border: 1px solid color-mix(in srgb, var(--accent-bright) 24%, var(--border));
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}
.newsletter-box h3 {
  font-family: var(--font-display);
  font-size: 1.32rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 6px;
}
.newsletter-box p {
  font-size: 0.92rem;
  color: var(--ink-muted);
  margin: 0 0 16px;
}
.newsletter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.newsletter-input {
  flex: 1;
  min-width: 190px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.94rem;
}
.newsletter-input:focus { border-color: var(--accent); outline: none; }
.newsletter-msg {
  margin-top: 10px;
  font-size: 0.85rem;
  min-height: 1.2em;
}
.newsletter-msg.ok { color: var(--accent); }
.newsletter-msg.err { color: var(--alert-caution); }
.hp-field { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }

.empty-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  box-shadow: var(--shadow-sm);
}
.empty-card h1 {
  font-family: var(--font-display);
  font-size: 1.85rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin: 0 0 10px;
}
.empty-card p { color: var(--ink-muted); margin: 0 0 16px; }

.site-footer {
  border-top: 1px solid var(--border);
  padding: 24px 20px;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--ink-faint);
  text-align: center;
}
.site-footer a { color: var(--ink-muted); }
.site-footer a:hover { color: var(--accent); }

@media (max-width: 1120px) {
  .reader-layout { grid-template-columns: 250px minmax(0, 1fr); }
  .toc-rail { display: none; }
}
@media (max-width: 820px) {
  .reader-layout { grid-template-columns: 1fr; }
  .sidebar-toggle { display: inline-flex; }
  .sidebar {
    position: fixed;
    left: 0;
    top: var(--header-h);
    width: min(300px, 86vw);
    z-index: 95;
    transform: translateX(-105%);
    transition: transform 0.2s ease;
    box-shadow: var(--shadow-md);
  }
  .sidebar.open { transform: translateX(0); }
  .doc-pager { grid-template-columns: 1fr; }
  .pager-next { grid-column: 1; text-align: left; }
}
@media (max-width: 640px) {
  .header-inner { padding: 0 14px; gap: 10px; }
  .brand-sep, .brand-sub { display: none; }
  .header-actions { gap: 4px; }
  .header-actions .btn-ghost { padding: 6px 8px; font-size: 0.78rem; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { transition-duration: 0.01ms !important; }
}
`;

const THEME_INIT_SCRIPT = `<script>
(function() {
  try {
    var saved = localStorage.getItem("atit-theme");
    var theme = saved === "dark" || saved === "light" ? saved : "light";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "light");
  }
})();
</script>`;

function renderHeader({ subLabel, subHref, showSidebarToggle = false, githubHref = `https://github.com/${GITHUB_OWNER}` }) {
  const menuSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;
  const moonSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
  const sunSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
  return `
<div class="progress-bar" id="progress-bar" aria-hidden="true"></div>
<header class="site-header">
  <div class="header-inner">
    <div class="brand-group">
      ${showSidebarToggle ? `<button class="btn icon-btn sidebar-toggle" id="sidebar-toggle" type="button" aria-label="Toggle file navigation" aria-expanded="false">${menuSvg}</button>` : ""}
      <a class="brand-link" href="${PORTFOLIO_URL}"><span class="brand-bracket">&lt;</span><span>Atit Bimali</span><span class="brand-bracket">/&gt;</span></a>
      <span class="brand-sep">/</span>
      <a class="brand-sub" href="${escapeHtml(subHref || "/")}">${escapeHtml(subLabel || "notes")}</a>
    </div>
    <div class="header-actions">
      <a class="btn btn-ghost" href="${PORTFOLIO_URL}">Portfolio</a>
      <a class="btn btn-ghost" href="${escapeHtml(githubHref)}" target="_blank" rel="noreferrer">GitHub &#8599;</a>
      <button class="btn icon-btn" id="theme-toggle" type="button" aria-label="Toggle color theme" title="Toggle light/dark theme">
        <span id="theme-icon-moon" aria-hidden="true">${moonSvg}</span>
        <span id="theme-icon-sun" aria-hidden="true">${sunSvg}</span>
      </button>
    </div>
  </div>
</header>`;
}

function renderNewsletterBox(source = "notes") {
  return `
<section class="newsletter-box" aria-labelledby="notes-newsletter-title">
  <h3 id="notes-newsletter-title">Newsletter</h3>
  <p>Occasional emails when new notes are published.</p>
  <form class="newsletter-form" data-subscribe-form data-source="${escapeHtml(source)}" novalidate>
    <input class="hp-field" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
    <input class="newsletter-input" type="email" name="email" placeholder="you@example.com" required autocomplete="email" aria-label="Email address" />
    <button class="btn btn-primary" type="submit">Subscribe</button>
  </form>
  <div class="newsletter-msg" role="status" aria-live="polite"></div>
</section>`;
}

function renderHead(title, description, canonicalUrl, includeReaderLibs = false) {
  const readerHead = includeReaderLibs
    ? `
<link rel="stylesheet" id="hljs-light" href="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/styles/github.min.css" />
<link rel="stylesheet" id="hljs-dark" href="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/styles/github-dark.min.css" disabled />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css" />`
    : "";

  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta name="theme-color" content="#5B21B6" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
<meta name="twitter:card" content="summary" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
${readerHead}
${THEME_INIT_SCRIPT}
<style>${SHARED_STYLES}</style>
</head>`;
}

const COMMON_CLIENT_SCRIPT = `
<script>
(function() {
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("atit-theme", theme); } catch (e) {}
    var hlLight = document.getElementById("hljs-light");
    var hlDark = document.getElementById("hljs-dark");
    if (hlLight && hlDark) {
      hlLight.disabled = theme === "dark";
      hlDark.disabled = theme !== "dark";
    }
  }
  applyTheme(document.documentElement.getAttribute("data-theme") || "light");

  var toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function() {
      var cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }

  document.querySelectorAll("[data-subscribe-form]").forEach(function(form) {
    form.addEventListener("submit", async function(e) {
      e.preventDefault();
      var msg = form.parentElement.querySelector(".newsletter-msg");
      var emailInput = form.querySelector("input[name='email']");
      var hpInput = form.querySelector("input[name='website']");
      var btn = form.querySelector("button[type='submit']");
      var email = (emailInput ? emailInput.value : "").trim();
      if (!email) {
        if (msg) { msg.className = "newsletter-msg err"; msg.textContent = "Please enter your email address."; }
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = "Subscribing..."; }
      if (msg) { msg.className = "newsletter-msg"; msg.textContent = ""; }
      try {
        var res = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            source: form.getAttribute("data-source") || "notes",
            website: hpInput ? hpInput.value : ""
          })
        });
        var data = await res.json();
        if (res.ok && data.ok) {
          if (msg) { msg.className = "newsletter-msg ok"; msg.textContent = data.message || "Subscribed!"; }
          if (!data.alreadySubscribed && emailInput) emailInput.value = "";
        } else {
          if (msg) { msg.className = "newsletter-msg err"; msg.textContent = data.error || "Something went wrong."; }
        }
      } catch (err) {
        if (msg) { msg.className = "newsletter-msg err"; msg.textContent = "Network error. Please try again."; }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Subscribe"; }
      }
    });
  });

})();
</script>`;

function renderHubPage(feed) {
  const repoCards = feed.repos
    .map((repo) => {
      const updated = repo.pushedAt ? new Date(repo.pushedAt).toISOString().slice(0, 10) : "";
      const filesHtml = repo.recentFiles.length
        ? `<ul class="file-list">${repo.recentFiles
            .map(
              (f) =>
                `<li><a href="/${encodeURIComponent(repo.name)}/${encodeRepoPath(f.path)}"><span>${escapeHtml(f.title)}</span><span class="file-path">${escapeHtml(f.path)}</span></a></li>`
            )
            .join("")}</ul>`
        : `<p style="font-size:0.86rem;color:var(--ink-faint);margin:0 0 16px;">No notes published yet.</p>`;

      return `
<article class="repo-card">
  <div class="repo-card-top">
    <a class="repo-name" href="/${encodeURIComponent(repo.name)}">${escapeHtml(repo.name)}</a>
    <div class="repo-meta">
      <span>${repo.markdownCount} ${repo.markdownCount === 1 ? "note" : "notes"}</span>
      ${updated ? `<span>updated ${escapeHtml(updated)}</span>` : ""}
    </div>
  </div>
  <p class="repo-desc">${escapeHtml(repo.description)}</p>
  ${filesHtml}
  <div class="repo-card-actions">
    <a class="btn btn-primary" href="/${encodeURIComponent(repo.name)}">Read Notes &#8594;</a>
    <a class="btn" href="${escapeHtml(repo.githubUrl)}" target="_blank" rel="noreferrer">GitHub &#8599;</a>
  </div>
</article>`;
    })
    .join("");

  return `${renderHead(
    "Notes | Atit Bimali",
    "Notes by Atit Bimali on Linux kernel internals, systems engineering, and ML inference.",
    NOTES_ORIGIN
  )}
<body>
${renderHeader({ subLabel: "notes", subHref: "/" })}
<main class="hub-shell">
  <h1 class="hub-title">Notes</h1>
  <div class="repo-grid">${repoCards}</div>
  ${renderNewsletterBox("notes")}
</main>
<footer class="site-footer">
  Atit Bimali &middot; Lalitpur, Nepal &middot; <a href="${PORTFOLIO_URL}">atitbimali.com.np</a> &middot; <a href="https://github.com/${GITHUB_OWNER}" target="_blank" rel="noreferrer">GitHub</a>
</footer>
${COMMON_CLIENT_SCRIPT}
</body>
</html>`;
}

function buildSidebarHtml(repo, branch, allBlobs, activePath, rateLimitedNotice) {
  const mdFiles = sortTreePaths(allBlobs.filter((b) => MARKDOWN_EXT_RE.test(b.path)));
  const otherFiles = sortTreePaths(
    allBlobs.filter((b) => !MARKDOWN_EXT_RE.test(b.path) && !BINARY_REDIRECT_EXT_RE.test(b.path))
  ).slice(0, 60);

  const groupedMd = new Map();
  for (const f of mdFiles) {
    const dir = f.path.includes("/") ? f.path.slice(0, f.path.lastIndexOf("/")) : "Root";
    if (!groupedMd.has(dir)) groupedMd.set(dir, []);
    groupedMd.get(dir).push(f);
  }

  let listHtml = "";
  for (const [dir, items] of groupedMd.entries()) {
    listHtml += `<li class="tree-group-label" data-group>${escapeHtml(dir)}</li>`;
    for (const item of items) {
      const isActive = item.path === activePath;
      const label = buildFriendlyTitle(item.path);
      listHtml += `<li class="tree-item" data-search="${escapeHtml((item.path + " " + label).toLowerCase())}"><a href="/${encodeURIComponent(repo)}/${encodeRepoPath(item.path)}" class="${isActive ? "active" : ""}" title="${escapeHtml(item.path)}">${escapeHtml(label)}</a></li>`;
    }
  }

  if (otherFiles.length > 0) {
    listHtml += `<li class="tree-group-label" data-group>Source &amp; Files</li>`;
    for (const item of otherFiles) {
      const isActive = item.path === activePath;
      listHtml += `<li class="tree-item is-code" data-search="${escapeHtml(item.path.toLowerCase())}"><a href="/${encodeURIComponent(repo)}/${encodeRepoPath(item.path)}" class="${isActive ? "active" : ""}" title="${escapeHtml(item.path)}">${escapeHtml(item.path)}</a></li>`;
    }
  }

  if (!listHtml) {
    listHtml = `<li style="padding:10px 6px;font-size:0.82rem;color:var(--ink-faint);">${
      rateLimitedNotice
        ? "File tree temporarily unavailable (GitHub rate limit). Direct file links still work."
        : "No Markdown files pushed yet."
    }</li>`;
  }

  return `
<aside class="sidebar" id="sidebar" aria-label="Repository files">
  <div class="sidebar-repo-head">
    <a class="sidebar-repo-name" href="/${encodeURIComponent(repo)}">${escapeHtml(repo)}</a>
    <div class="sidebar-repo-sub">${escapeHtml(GITHUB_OWNER)} &middot; ${escapeHtml(branch)}</div>
  </div>
  <input class="tree-search" id="tree-search" type="search" placeholder="Filter files (press /)" aria-label="Filter repository files" />
  <ul class="tree-list" id="tree-list">${listHtml}</ul>
</aside>`;
}

function buildBreadcrumbs(repo, currentPath) {
  const segs = currentPath ? currentPath.split("/").filter(Boolean) : [];
  const parts = [`<a href="/">notes</a>`, `<span>/</span>`, `<a href="/${encodeURIComponent(repo)}">${escapeHtml(repo)}</a>`];
  let acc = "";
  segs.forEach((seg, i) => {
    acc = acc ? `${acc}/${seg}` : seg;
    parts.push(`<span>/</span>`);
    if (i === segs.length - 1) {
      parts.push(`<span>${escapeHtml(seg)}</span>`);
    } else {
      parts.push(`<a href="/${encodeURIComponent(repo)}/${encodeRepoPath(acc)}">${escapeHtml(seg)}</a>`);
    }
  });
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${parts.join("")}</nav>`;
}

const READER_CLIENT_SCRIPT = `
<script src="https://cdn.jsdelivr.net/npm/marked@15.0.7/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/dompurify@3.2.4/dist/purify.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/highlight.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/contrib/auto-render.min.js"></script>
<script>
(function() {
  var payloadEl = document.getElementById("note-payload");
  if (!payloadEl) return;
  var payload = JSON.parse(payloadEl.textContent || "{}");
  var target = document.getElementById("doc-content");

  function resolvePath(baseDir, relPath) {
    var clean = String(relPath || "").replace(/\\\\/g, "/");
    var isAbs = clean.charAt(0) === "/";
    var combined = isAbs ? clean : (baseDir ? baseDir + "/" + clean : clean);
    var out = [];
    combined.split("/").forEach(function(seg) {
      if (!seg || seg === ".") return;
      if (seg === "..") out.pop();
      else out.push(seg);
    });
    return out.join("/");
  }

  function encodeRepoPathClient(p) {
    return String(p || "").split("/").filter(Boolean).map(encodeURIComponent).join("/");
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\\s-]/g, "")
      .trim()
      .replace(/\\s+/g, "-") || "section";
  }

  function rewriteLink(rawHref) {
    if (!rawHref) return rawHref;
    var href = String(rawHref).trim();
    if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:|data:)/i.test(href)) return href;
    var hash = "";
    var hashIdx = href.indexOf("#");
    if (hashIdx !== -1) { hash = href.slice(hashIdx); href = href.slice(0, hashIdx); }
    var qIdx = href.indexOf("?");
    if (qIdx !== -1) { href = href.slice(0, qIdx); }
    var baseDir = payload.path && payload.path.indexOf("/") !== -1
      ? payload.path.slice(0, payload.path.lastIndexOf("/"))
      : "";

    if (/^https?:\\/\\//i.test(href)) {
      try {
        var u = new URL(href);
        if (u.hostname.toLowerCase() === "github.com") {
          var segs = u.pathname.split("/").filter(Boolean);
          if (segs.length >= 4 && segs[0].toLowerCase() === payload.owner.toLowerCase() && segs[1].toLowerCase() === payload.repo.toLowerCase() && (segs[2] === "blob" || segs[2] === "tree")) {
            var targetPath = segs.slice(4).map(decodeURIComponent).join("/");
            return "/" + encodeURIComponent(payload.repo) + "/" + encodeRepoPathClient(targetPath) + hash;
          }
          if (segs.length === 2 && segs[0].toLowerCase() === payload.owner.toLowerCase() && segs[1].toLowerCase() === payload.repo.toLowerCase()) {
            return "/" + encodeURIComponent(payload.repo) + hash;
          }
        }
      } catch (e) {}
      return rawHref;
    }
    if (href.indexOf("//") === 0) return rawHref;
    var decoded = href.split("/").map(function(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }).join("/");
    var resolved = resolvePath(baseDir, decoded);
    return "/" + encodeURIComponent(payload.repo) + (resolved ? "/" + encodeRepoPathClient(resolved) : "") + hash;
  }

  function rewriteImageSrc(rawSrc) {
    if (!rawSrc) return rawSrc;
    var src = String(rawSrc).trim();
    if (/^(https?:|data:)/i.test(src)) {
      try {
        var u = new URL(src);
        if (u.hostname.toLowerCase() === "github.com") {
          var segs = u.pathname.split("/").filter(Boolean);
          if (segs.length >= 5 && segs[0].toLowerCase() === payload.owner.toLowerCase() && segs[1].toLowerCase() === payload.repo.toLowerCase() && segs[2] === "blob") {
            return "https://raw.githubusercontent.com/" + payload.owner + "/" + payload.repo + "/" + encodeURIComponent(segs[3]) + "/" + encodeRepoPathClient(segs.slice(4).map(decodeURIComponent).join("/"));
          }
        }
      } catch (e) {}
      return src;
    }
    var baseDir = payload.path && payload.path.indexOf("/") !== -1
      ? payload.path.slice(0, payload.path.lastIndexOf("/"))
      : "";
    var clean = src.split("#")[0].split("?")[0];
    var resolved = resolvePath(baseDir, clean);
    return "https://raw.githubusercontent.com/" + payload.owner + "/" + encodeURIComponent(payload.repo) + "/" + encodeURIComponent(payload.branch) + "/" + encodeRepoPathClient(resolved);
  }

  function attachCopyButton(wrap, codeEl) {
    var btn = wrap.querySelector(".copy-code-btn");
    if (!btn || !codeEl) return;
    btn.addEventListener("click", async function() {
      try {
        await navigator.clipboard.writeText(codeEl.textContent || "");
        btn.textContent = "Copied";
        setTimeout(function() { btn.textContent = "Copy"; }, 1400);
      } catch (e) {
        btn.textContent = "Failed";
      }
    });
  }

  if (payload.mode === "code" && target) {
    var wrap = document.createElement("div");
    wrap.className = "code-block-wrap";
    var head = document.createElement("div");
    head.className = "code-block-head";
    head.innerHTML = "<span>" + (payload.lang || "text") + "</span><button class='copy-code-btn' type='button'>Copy</button>";
    var pre = document.createElement("pre");
    var code = document.createElement("code");
    if (payload.lang) code.className = "language-" + payload.lang;
    code.textContent = payload.content || "";
    pre.appendChild(code);
    wrap.appendChild(head);
    wrap.appendChild(pre);
    target.innerHTML = "";
    target.appendChild(wrap);
    if (window.hljs) {
      try { window.hljs.highlightElement(code); } catch (e) {}
    }
    attachCopyButton(wrap, code);
  } else if (payload.mode === "markdown" && target && window.marked && window.DOMPurify) {
    var stripped = String(payload.content || "").replace(/^---\\r?\\n[\\s\\S]*?\\r?\\n---\\r?\\n+/, "");
    window.marked.setOptions({ gfm: true, breaks: false });
    var rawHtml = window.marked.parse(stripped);
    var safeHtml = window.DOMPurify.sanitize(rawHtml, {
      ADD_ATTR: ["target", "rel", "class", "id", "open", "type", "checked", "disabled"]
    });
    target.innerHTML = safeHtml;

    // Rewrite links
    target.querySelectorAll("a[href]").forEach(function(a) {
      var orig = a.getAttribute("href");
      var next = rewriteLink(orig);
      a.setAttribute("href", next);
      if (/^https?:\\/\\//i.test(next)) {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noreferrer");
      }
    });

    // Rewrite relative images
    target.querySelectorAll("img[src]").forEach(function(img) {
      img.setAttribute("src", rewriteImageSrc(img.getAttribute("src")));
      img.setAttribute("loading", "lazy");
    });

    // Wrap tables for mobile horizontal scroll
    target.querySelectorAll("table").forEach(function(tbl) {
      var wrap = document.createElement("div");
      wrap.className = "table-wrap";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    // GitHub Alerts [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION]
    target.querySelectorAll("blockquote").forEach(function(bq) {
      var firstP = bq.querySelector("p");
      if (!firstP) return;
      var m = (firstP.innerHTML || "").match(/^\\s*\\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\\]\\s*(?:<br\\s*\\/?>|\\n)?/i);
      if (!m) return;
      var kind = m[1].toLowerCase();
      firstP.innerHTML = firstP.innerHTML.slice(m[0].length);
      bq.className = "md-alert md-alert-" + kind;
      var titleEl = document.createElement("div");
      titleEl.className = "md-alert-title";
      titleEl.textContent = kind.charAt(0).toUpperCase() + kind.slice(1);
      bq.insertBefore(titleEl, bq.firstChild);
    });

    // Mermaid blocks + Highlight.js code blocks
    var mermaidNodes = [];
    target.querySelectorAll("pre > code").forEach(function(code) {
      var pre = code.parentElement;
      var langMatch = (code.className || "").match(/language-([a-zA-Z0-9_+-]+)/);
      var lang = langMatch ? langMatch[1].toLowerCase() : "";
      if (lang === "mermaid") {
        var box = document.createElement("div");
        box.className = "mermaid-box";
        var mdiv = document.createElement("div");
        mdiv.className = "mermaid";
        mdiv.textContent = code.textContent || "";
        box.appendChild(mdiv);
        pre.parentNode.replaceChild(box, pre);
        mermaidNodes.push(mdiv);
        return;
      }
      if (window.hljs) {
        try { window.hljs.highlightElement(code); } catch (e) {}
      }
      var wrap = document.createElement("div");
      wrap.className = "code-block-wrap";
      var head = document.createElement("div");
      head.className = "code-block-head";
      head.innerHTML = "<span>" + (lang || "code") + "</span><button class='copy-code-btn' type='button'>Copy</button>";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(head);
      wrap.appendChild(pre);
      attachCopyButton(wrap, code);
    });

    // Load Mermaid lazily only when diagrams exist
    if (mermaidNodes.length > 0) {
      var ms = document.createElement("script");
      ms.src = "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js";
      ms.onload = function() {
        var dark = document.documentElement.getAttribute("data-theme") === "dark";
        window.mermaid.initialize({ startOnLoad: false, theme: dark ? "dark" : "neutral" });
        window.mermaid.run({ nodes: mermaidNodes });
      };
      document.body.appendChild(ms);
    }

    // Build Heading Anchors + Right TOC
    var tocList = document.getElementById("toc-list");
    var tocRail = document.getElementById("toc-rail");
    var usedIds = {};
    var headings = Array.prototype.slice.call(target.querySelectorAll("h2, h3"));
    if (tocList && headings.length > 0) {
      headings.forEach(function(h) {
        var base = slugify(h.textContent);
        var id = base;
        var n = 2;
        while (usedIds[id]) { id = base + "-" + (n++); }
        usedIds[id] = true;
        h.id = id;
        var anc = document.createElement("a");
        anc.className = "heading-anchor";
        anc.href = "#" + id;
        anc.textContent = "#";
        anc.setAttribute("aria-label", "Link to section");
        h.appendChild(anc);

        var li = document.createElement("li");
        li.className = h.tagName === "H3" ? "toc-l3" : "toc-l2";
        var a = document.createElement("a");
        a.href = "#" + id;
        a.textContent = h.textContent.replace(/#$/, "").trim();
        li.appendChild(a);
        tocList.appendChild(li);
      });

      if ("IntersectionObserver" in window) {
        var tocLinks = Array.prototype.slice.call(tocList.querySelectorAll("a"));
        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              tocLinks.forEach(function(l) { l.classList.remove("active"); });
              var match = tocList.querySelector("a[href='#" + CSS.escape(entry.target.id) + "']");
              if (match) match.classList.add("active");
            }
          });
        }, { rootMargin: "-70px 0px -70% 0px" });
        headings.forEach(function(h) { observer.observe(h); });
      }
    } else if (tocRail) {
      tocRail.style.visibility = "hidden";
    }

    // KaTeX math auto-render
    function runKatex() {
      if (typeof window.renderMathInElement === "function") {
        try {
          window.renderMathInElement(target, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "$", right: "$", display: false }
            ],
            throwOnError: false
          });
        } catch (e) {}
      }
    }
    if (document.readyState === "complete") runKatex();
    else window.addEventListener("load", runKatex);

    // Jump to hash after dynamic heading IDs are created
    if (window.location.hash) {
      var hashTarget = document.getElementById(window.location.hash.slice(1));
      if (hashTarget) hashTarget.scrollIntoView();
    }
  }

  // Sidebar search filter
  var search = document.getElementById("tree-search");
  var treeList = document.getElementById("tree-list");
  if (search && treeList) {
    search.addEventListener("input", function() {
      var q = search.value.trim().toLowerCase();
      treeList.querySelectorAll(".tree-item").forEach(function(li) {
        var hay = li.getAttribute("data-search") || "";
        li.style.display = !q || hay.indexOf(q) !== -1 ? "" : "none";
      });
      treeList.querySelectorAll("[data-group]").forEach(function(g) {
        g.style.display = q ? "none" : "";
      });
    });
    window.addEventListener("keydown", function(e) {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) {
        e.preventDefault();
        search.focus();
      }
    });
  }

  // Mobile sidebar toggle
  var sbToggle = document.getElementById("sidebar-toggle");
  var sidebar = document.getElementById("sidebar");
  if (sbToggle && sidebar) {
    sbToggle.addEventListener("click", function() {
      var open = sidebar.classList.toggle("open");
      sbToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Scroll progress bar
  var progressBar = document.getElementById("progress-bar");
  if (progressBar) {
    window.addEventListener("scroll", function() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    }, { passive: true });
  }
})();
</script>`;

function renderReaderPage({
  repo,
  branch,
  filePath,
  mode,
  title,
  description,
  content,
  lang,
  readingMinutes,
  rawUrl,
  githubUrl,
  allBlobs,
  mdOrder,
  rateLimitedNotice,
  emptyRepoInfo,
}) {
  const canonicalUrl = `${NOTES_ORIGIN}/${encodeURIComponent(repo)}${filePath ? `/${encodeRepoPath(filePath)}` : ""}`;
  const sidebarHtml = buildSidebarHtml(repo, branch, allBlobs, filePath, rateLimitedNotice);

  let pagerHtml = "";
  if (mode === "markdown" && mdOrder.length > 1) {
    const idx = mdOrder.findIndex((p) => p === filePath);
    if (idx !== -1) {
      const prev = idx > 0 ? mdOrder[idx - 1] : null;
      const next = idx < mdOrder.length - 1 ? mdOrder[idx + 1] : null;
      pagerHtml = `<nav class="doc-pager" aria-label="Note navigation">
        ${prev ? `<a class="pager-card" href="/${encodeURIComponent(repo)}/${encodeRepoPath(prev)}"><div class="pager-dir">&#8592; Previous</div><div class="pager-title">${escapeHtml(buildFriendlyTitle(prev))}</div></a>` : `<div></div>`}
        ${next ? `<a class="pager-card pager-next" href="/${encodeURIComponent(repo)}/${encodeRepoPath(next)}"><div class="pager-dir">Next &#8594;</div><div class="pager-title">${escapeHtml(buildFriendlyTitle(next))}</div></a>` : `<div></div>`}
      </nav>`;
    }
  }

  let mainBodyHtml = "";
  if (mode === "empty") {
    const otherFilesList = (allBlobs || [])
      .map(
        (b) =>
          `<li><a href="/${encodeURIComponent(repo)}/${encodeRepoPath(b.path)}"><span>${escapeHtml(b.path)}</span><span class="file-path">${escapeHtml(formatBytes(b.size))}</span></a></li>`
      )
      .join("");
    mainBodyHtml = `
<div class="empty-card">
  <h1>${escapeHtml(repo)}</h1>
  <p>${escapeHtml(emptyRepoInfo?.description || "")}</p>
  <p style="font-size:0.9rem;">No notes published yet.</p>
  ${otherFilesList ? `<ul class="file-list" style="margin-top:20px;">${otherFilesList}</ul>` : ""}
  <div class="repo-card-actions" style="margin-top:16px;">
    <a class="btn btn-primary" href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">GitHub &#8599;</a>
    <a class="btn btn-ghost" href="/">&#8592; All Notes</a>
  </div>
</div>`;
  } else if (mode === "directory") {
    const entries = (emptyRepoInfo?.entries || [])
      .map((entry) => {
        const isDir = entry.type === "tree";
        return `<li><a href="/${encodeURIComponent(repo)}/${encodeRepoPath(entry.path)}"><span>${isDir ? "&#128193; " : ""}${escapeHtml(entry.name)}${isDir ? "/" : ""}</span><span class="file-path">${isDir ? "folder" : escapeHtml(formatBytes(entry.size))}</span></a></li>`;
      })
      .join("");
    mainBodyHtml = `
<div class="empty-card">
  <div class="eyebrow">Directory index</div>
  <h1>${escapeHtml(filePath || repo)}</h1>
  <p><code>${escapeHtml(GITHUB_OWNER)}/${escapeHtml(repo)}</code> (${escapeHtml(branch)})</p>
  <ul class="file-list">${entries}</ul>
  <div class="repo-card-actions">
    <a class="btn" href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">View on GitHub &#8599;</a>
    <a class="btn" href="?refresh=1">Refresh &#8635;</a>
  </div>
</div>`;
  } else if (mode === "notfound") {
    mainBodyHtml = `
<div class="empty-card">
  <div class="eyebrow">Not found</div>
  <h1>Note or repository not found</h1>
  <p>${escapeHtml(description)}</p>
  <div class="repo-card-actions">
    <a class="btn btn-primary" href="/">Back to Notes Hub</a>
    <a class="btn" href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">Check GitHub &#8599;</a>
  </div>
</div>`;
  } else {
    mainBodyHtml = `<article class="markdown-body" id="doc-content"><p style="color:var(--ink-faint);font-family:var(--font-mono);font-size:0.84rem;">Loading...</p></article>${pagerHtml}`;
  }

  const refreshHref = `?refresh=1`;
  const payloadScript =
    mode === "markdown" || mode === "code"
      ? `<script type="application/json" id="note-payload">${escapeJsonForScript({
          owner: GITHUB_OWNER,
          repo,
          branch,
          path: filePath,
          mode,
          lang: lang || "",
          content,
        })}</script>`
      : "";

  return `${renderHead(`${title} | ${repo} | Atit Bimali`, description, canonicalUrl, mode === "markdown" || mode === "code")}
<body>
${renderHeader({
  subLabel: repo,
  subHref: `/${encodeURIComponent(repo)}`,
  showSidebarToggle: true,
  githubHref: githubUrl,
})}
<div class="reader-layout">
  ${sidebarHtml}
  <main class="reader-main">
    ${buildBreadcrumbs(repo, filePath)}
    ${
      mode === "markdown" || mode === "code"
        ? `<div class="doc-toolbar">
      <div class="doc-status">
        ${mode === "markdown" ? `<span>${readingMinutes} min read</span>` : `<span>${escapeHtml(lang || "source")}</span>`}
      </div>
      <div class="doc-links">
        <a href="${refreshHref}" title="Bypass short cache and refetch from GitHub">Refresh &#8635;</a>
        ${rawUrl ? `<a href="${escapeHtml(rawUrl)}" target="_blank" rel="noreferrer">Raw</a>` : ""}
        <a href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">GitHub &#8599;</a>
      </div>
    </div>`
        : ""
    }
    ${mainBodyHtml}
    ${renderNewsletterBox("notes")}
  </main>
  <aside class="toc-rail" id="toc-rail" aria-label="On this page">
    <div class="toc-heading">On this page</div>
    <ul class="toc-list" id="toc-list"></ul>
  </aside>
</div>
<footer class="site-footer">
  Atit Bimali &middot; Lalitpur, Nepal &middot; <a href="${PORTFOLIO_URL}">atitbimali.com.np</a> &middot; <a href="https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}" target="_blank" rel="noreferrer">GitHub</a>
</footer>
${payloadScript}
${COMMON_CLIENT_SCRIPT}
${mode === "markdown" || mode === "code" ? READER_CLIENT_SCRIPT : ""}
</body>
</html>`;
}

async function handleRepoRoute(repo, requestedPath, env, ctx, bypassCache) {
  if (!REPO_NAME_RE.test(repo)) {
    return htmlResponse(
      renderReaderPage({
        repo: "notes",
        branch: "main",
        filePath: "",
        mode: "notfound",
        title: "Invalid Repository",
        description: "That repository name is not valid.",
        content: "",
        allBlobs: [],
        mdOrder: [],
        githubUrl: `https://github.com/${GITHUB_OWNER}`,
      }),
      404
    );
  }

  const metaRes = await fetchRepoMetadata(repo, env, ctx, bypassCache);
  let branch = "main";
  let repoDescription = "";
  let rateLimitedNotice = false;
  let allBlobs = [];
  let allTrees = [];
  let branchCandidates = ["main", "master"];

  if (metaRes.ok && metaRes.data) {
    if (metaRes.data.private) {
      return htmlResponse(
        renderReaderPage({
          repo,
          branch: "main",
          filePath: requestedPath,
          mode: "notfound",
          title: "Repository Not Public",
          description: "This repository is private or does not exist.",
          content: "",
          allBlobs: [],
          mdOrder: [],
          githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}`,
        }),
        404
      );
    }
    branch = metaRes.data.default_branch || "main";
    repoDescription = metaRes.data.description || "";
    branchCandidates = [branch];

    const treeRes = await fetchRepoTree(repo, branch, env, ctx, bypassCache);
    if (treeRes.ok && treeRes.data && Array.isArray(treeRes.data.tree)) {
      allBlobs = treeRes.data.tree.filter((i) => i.type === "blob");
      allTrees = treeRes.data.tree.filter((i) => i.type === "tree");
    } else if (treeRes.status === 403 || treeRes.status === 429) {
      rateLimitedNotice = true;
    }
  } else if (metaRes.status === 404) {
    return htmlResponse(
      renderReaderPage({
        repo,
        branch: "main",
        filePath: requestedPath,
        mode: "notfound",
        title: "Repository Not Found",
        description: `Could not find public repository ${GITHUB_OWNER}/${repo} on GitHub.`,
        content: "",
        allBlobs: [],
        mdOrder: [],
        githubUrl: `https://github.com/${GITHUB_OWNER}`,
      }),
      404
    );
  } else if (metaRes.status === 403 || metaRes.status === 429) {
    rateLimitedNotice = true;
  }

  const mdOrder = sortTreePaths(allBlobs.filter((b) => MARKDOWN_EXT_RE.test(b.path))).map((b) => b.path);
  const cleanReq = String(requestedPath || "").replace(/^\/+/, "").replace(/\/+$/, "");

  // If binary/image requested directly, redirect to raw.githubusercontent.com
  if (cleanReq && BINARY_REDIRECT_EXT_RE.test(cleanReq)) {
    const rawDest = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${encodeRepoPath(cleanReq)}`;
    return Response.redirect(rawDest, 302);
  }

  let resolvedFile = null;

  if (allBlobs.length > 0) {
    const byLower = new Map(allBlobs.map((b) => [b.path.toLowerCase(), b.path]));
    if (!cleanReq) {
      resolvedFile = byLower.get("readme.md") || byLower.get("readme.markdown") || mdOrder[0] || null;
      if (!resolvedFile) {
        return htmlResponse(
          renderReaderPage({
            repo,
            branch,
            filePath: "",
            mode: "empty",
            title: repo,
            description: repoDescription || `Notes repository ${GITHUB_OWNER}/${repo}.`,
            content: "",
            allBlobs,
            mdOrder,
            rateLimitedNotice,
            githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}`,
            emptyRepoInfo: { description: repoDescription },
          }),
          200
        );
      }
    } else {
      const lower = cleanReq.toLowerCase();
      resolvedFile =
        byLower.get(lower) ||
        byLower.get(`${lower}.md`) ||
        byLower.get(`${lower}.markdown`) ||
        byLower.get(`${lower}/readme.md`) ||
        byLower.get(`${lower}/readme.markdown`) ||
        null;

      // Check if it's a directory
      if (!resolvedFile) {
        const isDir = allTrees.some((t) => t.path.toLowerCase() === lower) || allBlobs.some((b) => b.path.toLowerCase().startsWith(`${lower}/`));
        if (isDir) {
          const prefix = `${lower}/`;
          const childrenMap = new Map();
          for (const item of [...allTrees, ...allBlobs]) {
            if (!item.path.toLowerCase().startsWith(prefix)) continue;
            const rest = item.path.slice(prefix.length);
            if (!rest || rest.includes("/")) continue;
            childrenMap.set(item.path, {
              path: item.path,
              name: rest,
              type: item.type,
              size: item.size || 0,
            });
          }
          const entries = [...childrenMap.values()].sort((a, b) => {
            if (a.type !== b.type) return a.type === "tree" ? -1 : 1;
            return naturalCompare(a.name, b.name);
          });
          return htmlResponse(
            renderReaderPage({
              repo,
              branch,
              filePath: cleanReq,
              mode: "directory",
              title: cleanReq,
              description: `Directory ${cleanReq} in ${GITHUB_OWNER}/${repo}.`,
              content: "",
              allBlobs,
              mdOrder,
              rateLimitedNotice,
              githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}/tree/${encodeURIComponent(branch)}/${encodeRepoPath(cleanReq)}`,
              emptyRepoInfo: { entries },
            }),
            200
          );
        }
      }
    }
  } else {
    // Fallback when GitHub API tree is unavailable / rate-limited
    const candidates = cleanReq
      ? [cleanReq, `${cleanReq}.md`, `${cleanReq}/README.md`]
      : ["README.md", "readme.md"];
    for (const br of branchCandidates) {
      for (const cand of candidates) {
        const test = await fetchRawFile(repo, br, cand, ctx, bypassCache);
        if (test.ok) {
          branch = br;
          resolvedFile = cand;
          const isMd = MARKDOWN_EXT_RE.test(cand);
          const meta = isMd ? extractMarkdownMeta(test.text, buildFriendlyTitle(cand)) : { title: cand, description: `Source file ${cand} from ${GITHUB_OWNER}/${repo}.`, readingMinutes: 1 };
          return htmlResponse(
            renderReaderPage({
              repo,
              branch,
              filePath: cand,
              mode: isMd ? "markdown" : "code",
              title: meta.title,
              description: meta.description,
              content: test.text,
              lang: isMd ? "" : detectCodeLanguage(cand) || "plaintext",
              readingMinutes: meta.readingMinutes,
              rawUrl: test.rawUrl,
              githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${encodeRepoPath(cand)}`,
              allBlobs,
              mdOrder,
              rateLimitedNotice,
            }),
            200
          );
        }
      }
    }
    if (!cleanReq) {
      return htmlResponse(
        renderReaderPage({
          repo,
          branch,
          filePath: "",
          mode: "empty",
          title: repo,
          description: repoDescription || `Notes repository ${GITHUB_OWNER}/${repo}.`,
          content: "",
          allBlobs: [],
          mdOrder: [],
          rateLimitedNotice,
          githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}`,
          emptyRepoInfo: { description: repoDescription },
        }),
        200
      );
    }
  }

  if (!resolvedFile) {
    return htmlResponse(
      renderReaderPage({
        repo,
        branch,
        filePath: cleanReq,
        mode: "notfound",
        title: "File Not Found",
        description: `Could not find "${cleanReq}" in ${GITHUB_OWNER}/${repo}.`,
        content: "",
        allBlobs,
        mdOrder,
        rateLimitedNotice,
        githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}`,
      }),
      404
    );
  }

  const rawRes = await fetchRawFile(repo, branch, resolvedFile, ctx, bypassCache);
  if (!rawRes.ok) {
    return htmlResponse(
      renderReaderPage({
        repo,
        branch,
        filePath: resolvedFile,
        mode: "notfound",
        title: "Unable to Fetch File",
        description: `GitHub returned HTTP ${rawRes.status} for ${resolvedFile}.`,
        content: "",
        allBlobs,
        mdOrder,
        rateLimitedNotice,
        githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${encodeRepoPath(resolvedFile)}`,
      }),
      502
    );
  }

  const isMarkdown = MARKDOWN_EXT_RE.test(resolvedFile);
  const lang = isMarkdown ? "" : detectCodeLanguage(resolvedFile) || "plaintext";
  const meta = isMarkdown
    ? extractMarkdownMeta(rawRes.text, buildFriendlyTitle(resolvedFile))
    : {
        title: resolvedFile.split("/").pop() || resolvedFile,
        description: `Source file ${resolvedFile} in ${GITHUB_OWNER}/${repo}.`,
        readingMinutes: 1,
      };

  return htmlResponse(
    renderReaderPage({
      repo,
      branch,
      filePath: resolvedFile,
      mode: isMarkdown ? "markdown" : "code",
      title: meta.title,
      description: meta.description,
      content: rawRes.text,
      lang,
      readingMinutes: meta.readingMinutes,
      rawUrl: rawRes.rawUrl,
      githubUrl: `https://github.com/${GITHUB_OWNER}/${encodeURIComponent(repo)}/blob/${encodeURIComponent(branch)}/${encodeRepoPath(resolvedFile)}`,
      allBlobs,
      mdOrder,
      rateLimitedNotice,
    }),
    200
  );
}

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      const pathname = url.pathname;
      const method = request.method.toUpperCase();
      const bypassCache = url.searchParams.get("refresh") === "1";

      if (method === "OPTIONS" && pathname.startsWith("/api/")) {
        return new Response(null, { status: 204, headers: getCorsHeaders(request) });
      }

      if (pathname === "/api/health" && (method === "GET" || method === "HEAD")) {
        let dbOk = false;
        try {
          const r = await env.DB.prepare("SELECT 1 AS ok").first();
          dbOk = Boolean(r && r.ok === 1);
        } catch (err) {
          console.error(JSON.stringify({ event: "health_db_error", error: err instanceof Error ? err.message : String(err) }));
        }
        const res = jsonResponse({ ok: dbOk, service: "atit-notes", db: dbOk }, dbOk ? 200 : 503, request);
        return method === "HEAD" ? new Response(null, { status: res.status, headers: res.headers }) : res;
      }

      if (pathname === "/api/feed" && (method === "GET" || method === "HEAD")) {
        const feed = await fetchNotesFeedData(env, ctx, bypassCache);
        const res = jsonResponse(feed, 200, request, {
          "Cache-Control": bypassCache ? "no-store" : "public, max-age=60",
        });
        return method === "HEAD" ? new Response(null, { status: res.status, headers: res.headers }) : res;
      }

      if (pathname === "/api/subscribe" && method === "POST") {
        return handleSubscribe(request, env);
      }

      if (pathname === "/favicon.ico" || pathname === "/favicon.svg") {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0F172A"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FAFBFD" font-family="Georgia, 'Times New Roman', serif" font-size="27" font-weight="600">AB</text><circle cx="49" cy="49" r="4.2" fill="#6C63FF"/></svg>`;
        return new Response(method === "HEAD" ? null : svg, {
          status: 200,
          headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" },
        });
      }

      if (pathname === "/robots.txt") {
        return new Response(method === "HEAD" ? null : "User-agent: *\nAllow: /\n", {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" },
        });
      }

      if (method !== "GET" && method !== "HEAD") {
        return jsonResponse({ ok: false, error: "Method not allowed." }, 405, request);
      }

      if (pathname === "/" || pathname === "") {
        const feed = await fetchNotesFeedData(env, ctx, bypassCache);
        const res = htmlResponse(renderHubPage(feed), 200, {
          "Cache-Control": bypassCache ? "no-store" : "public, max-age=30",
        });
        return method === "HEAD" ? new Response(null, { status: res.status, headers: res.headers }) : res;
      }

      const rawSegs = pathname.split("/").filter(Boolean);
      const repo = decodeURIComponent(rawSegs[0] || "");
      const restPath = rawSegs
        .slice(1)
        .map((s) => {
          try {
            return decodeURIComponent(s);
          } catch {
            return s;
          }
        })
        .join("/");

      const res = await handleRepoRoute(repo, restPath, env, ctx, bypassCache);
      return method === "HEAD" ? new Response(null, { status: res.status, headers: res.headers }) : res;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error(JSON.stringify({ event: "unhandled_worker_error", path: request.url, error: message }));
      return jsonResponse({ ok: false, error: "Internal server error" }, 500, request);
    }
  },
};
