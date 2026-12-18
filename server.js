/**
 * CraftStatus — Zero-Dependency Minecraft Status API  v3.12.0
 * ------------------------------------------------------------------
 * Changelog v3.12.0 (کش هوشمند + حفاظت بار):
 *  - ادغام درخواست‌های هم‌زمان یکسان (in-flight coalescing): ۱۰۰ درخواست هم‌زمان = ۱ ping واقعی
 *  - refresh=1 حداقل REFRESH_MIN_MS (پیش‌فرض ۵s) از چک قبلی فاصله دارد؛ X-Cache: THROTTLE
 *  - سقف چک‌های واقعی هم‌زمان MAX_CONCURRENT_CHECKS (پیش‌فرض ۶۰) → 503 + Retry-After
 *  - هر هاست در batch یک واحد از rate limit مصرف می‌کند
 *  - status / batch / badge همگی از همین کش مشترک استفاده می‌کنند
 * Changelog v3.11.3 (رفع باگ):
 *  - پیام اشتباه IPV6_NOT_ALLOWED برای host:abc → خطای فرمت
 *  - پورت سخت‌گیرانه: فقط رقم (1e3 / 0x10 دیگر قبول نمی‌شود)
 *  - هدر Host خراب دیگر 500 نمی‌دهد؛ /api/status/ با اسلش انتهایی هم کار می‌کند
 *  - دامنه‌ی یونیکد (فارسی/IDN) به punycode تبدیل می‌شود؛ نقطه‌ی انتهایی حذف می‌شود
 *  - players/version نامعتبر از سرور ماینکرفت دیگر NaN/شیء خام نمی‌دهد
 *  - keepAliveTimeout=65s برای جلوگیری از 502 پراکنده روی Render؛ بستن اتصال‌های idle هنگام shutdown
 *  - حذف detail از خطای 500 (نشت اطلاعات داخلی)
 * Changelog v3.11.2:
 *  - 10.x و 100.x (از جمله 100.64/10) و 26.x دیگر بلاک نیستند؛ STRICT_PRIVATE=1 برای بلاک مجدد 10.x و 100.64/10
 *  - همچنان بلاک: localhost، 127.x، 192.168.x، 172.16-31.x، 169.254.x، 0.x، multicast/رزرو، IPv6
 * Changelog v3.11.1:
 *  - SEC: IPv6 کامل بلاک شد (خام، [::1]، zone id)؛ کد خطا IPV6_NOT_ALLOWED. فقط IPv4 عمومی و رکورد A
 *  - /api/dns دیگر AAAA نمی‌پرسد (فیلد aaaa حذف شد)
 *  - localhost / 127.x / 10.x / 192.168.x / 172.16-31.x / 100.64/10 همچنان بلاک‌اند
 * Changelog v3.11.0:
 *  - REFACTOR: صفحه‌ی وب از server.js جدا شد → public/index.html + style.css + app.js
 *  - اگر public/ کنار server.js نباشد، API کار می‌کند و هشدار چاپ می‌شود
 * Changelog v3.10.0:
 *  - NEW: تب «مستندات API» در صفحه‌ی اصلی (پارامترها، نمونه پاسخ، خطاها، نمونه کد، دکمه‌ی امتحان)
 *  - صفحه دو تب دارد: بررسی سرور / مستندات (لینک مستقیم: /#api)
 * Changelog v3.9.1:
 *  - NEW: لوگوی اختصاصی (بلوک پیکسلی) — /icon.svg /icon.png /icon-192.png /apple-touch-icon.png
 *  - NEW: تصویر اشتراک‌گذاری /og.png (پیش‌نمایش لینک در تلگرام/دیسکورد/توییتر) + متاتگ‌های OG
 *  - NEW: /manifest.webmanifest (نصب روی صفحه‌ی اصلی گوشی) و /robots.txt
 *  - تمام تصویرها با کد خالص + zlib ساخته می‌شوند؛ بدون dependency
 * Changelog v3.9.0:
 *  - NEW: /api/badge?host=... → badge SVG (README/دیسکورد/سایت)
 *  - NEW: آیکون inline، تم پیش‌فرض بر اساس سیستم، نسخه‌ی فوتر از VERSION
 *  - FIX: نشان LIVE روی بج «آنلاین» می‌افتاد
 *  - FIX: پاسخ کهنه‌ی check() روی پاسخ جدید می‌نشست؛ خطای غیر-JSON (502) پیام روشن می‌دهد
 *  - FIX: سقف حافظه‌ی کش (۲۴MB) به‌خاطر favicon؛ /favicon.ico دیگر ۴۰۴/rate-limit نمی‌شود
 *  - SEC: X-Content-Type-Options؛ retry_after در پاسخ ۴۲۹
 * Changelog v3.8.3:
 *  - FIX (Termux/Android): اگر resolver سیستم خالی/loopback بود، 1.1.1.1 و 8.8.8.8 ست می‌شود
 *    (وگرنه SRV و /api/dns کار نمی‌کردند)؛ قابل تنظیم با DNS_SERVERS
 *  - FIX: خطای موقت DNS دیگر به‌عنوان «SRV ندارد» کش نمی‌شود
 * Changelog v3.8.2:
 *  - FIX: SRV رکورد Java دیگر روی Bedrock / پورت صریح / fallback اعمال نمی‌شود (IP اشتباه)
 *  - FIX: استایل کامپوننت‌های JSON در MOTD به sibling بعدی نشت نمی‌کند
 *  - FIX: Java ping وقتی status آمده ولی pong نیامده، آفلاین نشان نمی‌دهد
 *  - FIX: Bedrock ping با retry (UDP loss) و ping دقیق از timestamp پاسخ
 *  - FIX: "host:port" و "http://host/" در فیلد آدرس پذیرفته می‌شود
 *  - FIX: /api/dns آدرس‌های داخلی را resolve نمی‌کند؛ batch با IPv6 خام درست parse می‌شود
 *  - FIX: HEAD برای / و /api/health (مانیتورهای uptime)
 *  - FIX: tooltip نمودار پینگ با نقاط downsample‌شده هماهنگ است
 *  - NEW: TRUST_PROXY_HOPS اختیاری (جلوگیری از جعل X-Forwarded-For)
 * Changelog v3.8.1:
 *  - FIX: Light theme complete overhaul (all components)
 *  - FIX: Sparkline cleaner (auto-downsample to 40pts, thicker lines)
 *  - FIX: LIVE countdown stable (prevents overlapping refreshes)
 *  - FIX: Progress bar visible in both themes
 *  - FIX: Sample players readable in light theme
 *  - FIX: Software hides when equals version
 *  - FIX: Unique SVG gradient IDs (BOTH mode safe)
 *  - IMPROVED: Theme toggle smaller + rotate on hover
 *  - KEPT: v3.8.0 (advanced sparkline, custom interval)
 */

"use strict";

const http  = require("http");
const net   = require("net");
const dgram = require("dgram");
const zlib  = require("zlib");
const dns   = require("dns").promises;
const fs    = require("fs");
const nodePath = require("path");

// =====================================================================
// Version + Config
// =====================================================================
const VERSION = "3.12.0";

const PORT         = Number.isFinite(Number(process.env.PORT)) ? Number(process.env.PORT) : 3000;
const BIND         = process.env.BIND || "0.0.0.0";
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || "*";
const TRUST_PROXY  = process.env.TRUST_PROXY === "1";
// اختیاری: تعداد proxyهای مورد اعتماد. اگر تنظیم شود، IP از «انتهای» X-Forwarded-For
// خوانده می‌شود (جعل‌شدنی نیست). اگر تنظیم نباشد، اولین مقدار خوانده می‌شود.
const TRUST_PROXY_HOPS = Math.max(0, parseInt(process.env.TRUST_PROXY_HOPS, 10) || 0);
const CACHE_TTL    = Math.max(0, Number(process.env.CACHE_TTL) || 15000);
const CACHE_MAX    = 500;
// حداقل فاصله‌ی «چک تازه» برای یک هاست (refresh=1 نمی‌تواند زودتر از این کش را دور بزند)
const REFRESH_MIN_MS = Math.max(0, Number(process.env.REFRESH_MIN_MS) || 5000);
// سقف چک‌های واقعی هم‌زمان (TCP/UDP)؛ بیشتر از آن 503 + Retry-After
const MAX_CONCURRENT_CHECKS = Math.max(1, parseInt(process.env.MAX_CONCURRENT_CHECKS, 10) || 60);
const SRV_TTL      = 5 * 60 * 1000;
const SRV_CACHE_MAX = 500;

const DEFAULT_TIMEOUT      = 5000;
const MIN_TIMEOUT          = 1000;
const MAX_TIMEOUT          = 10000;
const DEFAULT_JAVA_PORT    = 25565;
const DEFAULT_BEDROCK_PORT = 19132;

const RATE_WINDOW      = 60 * 1000;
const RATE_MAX         = 120;
const RATE_MAX_BUCKETS = 10000;

const FAVICON_MAX_BYTES = 256 * 1024;
const SAMPLE_MAX        = 20;
const BATCH_MAX_HOSTS   = 10;

const DNS_TIMEOUT_MS      = 4000;
const JAVA_RECV_BUF_MAX   = 1024 * 1024;
const POST_BODY_MAX_BYTES = 8 * 1024;

const EDITIONS = ["java", "bedrock", "auto", "both"];

// =====================================================================
// Metrics
// =====================================================================
const metrics = {
  startedAt: Date.now(),
  totalRequests: 0,
  statusRequests: 0,
  batchRequests: 0,
  dnsRequests: 0,
  cacheHits: 0,
  cacheMisses: 0,
  coalesced: 0,
  refreshThrottled: 0,
  busyRejected: 0,
  rateLimited: 0,
  errors: 0,
  byEdition: { java: 0, bedrock: 0, auto: 0, both: 0 }
};

// =====================================================================
// Utility
// =====================================================================
function withTimeout(promise, ms, code) {
  return new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      const err = new Error(code || "TIMEOUT");
      err.code = code || "TIMEOUT";
      reject(err);
    }, ms);
    promise.then(
      (v) => { if (!done) { done = true; clearTimeout(timer); resolve(v); } },
      (e) => { if (!done) { done = true; clearTimeout(timer); reject(e); } }
    );
  });
}

// اندروید/Termux فایل /etc/resolv.conf ندارد؛ Node (c-ares) آن‌وقت فقط 127.0.0.1 را
// امتحان می‌کند و dns.resolveSrv / resolve4 با ECONNREFUSED شکست می‌خورند (SRV کار نمی‌کند).
// راه‌حل: اگر resolver سیستم خالی/فقط loopback بود، resolverهای عمومی ست می‌شود.
// با متغیر محیطی می‌شود دستی تعیین کرد:  DNS_SERVERS=1.1.1.1,8.8.8.8
function configureDnsServers() {
  const fromEnv = (process.env.DNS_SERVERS || "").split(",").map(x => x.trim()).filter(Boolean);
  let current = [];
  try { current = dns.getServers(); } catch (_) {}
  const loopbackOnly = current.every(x => x === "127.0.0.1" || x === "::1");
  try {
    if (fromEnv.length) { dns.setServers(fromEnv); return "env: " + fromEnv.join(", "); }
    if (!current.length || loopbackOnly) {
      dns.setServers(["1.1.1.1", "8.8.8.8"]);
      return "fallback: 1.1.1.1, 8.8.8.8";
    }
  } catch (e) {
    console.error("[dns] could not set servers:", e && e.message ? e.message : e);
  }
  return "system: " + current.join(", ");
}
const DNS_MODE = configureDnsServers();

function safeResolveSrv(name) {
  return withTimeout(dns.resolveSrv(name), DNS_TIMEOUT_MS, "DNS_TIMEOUT");
}
function safeResolve4(name) {
  return withTimeout(dns.resolve4(name), DNS_TIMEOUT_MS, "DNS_TIMEOUT");
}
function safeLookup(name) {
  return withTimeout(
    dns.lookup(name, { all: true, family: 4 }),
    DNS_TIMEOUT_MS, "DNS_TIMEOUT"
  );
}

// =====================================================================
// Java protocol helpers
// =====================================================================
function encodeVarInt(value) {
  const bytes = [];
  let v = value >>> 0;
  while (true) {
    if ((v & 0xffffff80) === 0) { bytes.push(v); break; }
    bytes.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  return Buffer.from(bytes);
}

function encodeString(str) {
  const data = Buffer.from(str, "utf8");
  return Buffer.concat([encodeVarInt(data.length), data]);
}

function createPacket(packetId, payload = Buffer.alloc(0)) {
  const body = Buffer.concat([encodeVarInt(packetId), payload]);
  return Buffer.concat([encodeVarInt(body.length), body]);
}

function readVarInt(buffer, offset = 0) {
  let numRead = 0, result = 0, byte;
  do {
    if (offset + numRead >= buffer.length) return null;
    byte = buffer[offset + numRead];
    result |= (byte & 0x7f) << (7 * numRead);
    numRead++;
    if (numRead > 5 || result > 0x0FFFFFFF) return null;
  } while ((byte & 0x80) !== 0);
  return { value: result >>> 0, size: numRead };
}

function parsePacket(buffer) {
  const lenInfo = readVarInt(buffer, 0);
  if (!lenInfo) return null;
  const start = lenInfo.size;
  if (buffer.length < start + lenInfo.value) return null;
  const body = buffer.subarray(start, start + lenInfo.value);
  const idInfo = readVarInt(body, 0);
  if (!idInfo) return null;
  return {
    packetId: idInfo.value,
    payload: body.subarray(idInfo.size),
    totalSize: start + lenInfo.value
  };
}

// =====================================================================
// MOTD helpers
// =====================================================================
function stripColorCodes(text) {
  if (typeof text !== "string") return "";
  let clean = text;
  clean = clean.replace(/&x(?:&[0-9a-fA-F]){6}/gi, "");
  clean = clean.replace(/\u00A7x(?:\u00A7[0-9a-fA-F]){6}/g, "");
  clean = clean.replace(/\u00A7#[0-9a-fA-F]{6}/g, "");
  clean = clean.replace(/&[0-9a-fk-orA-FK-OR]/g, "");
  clean = clean.replace(/\u00A7[0-9a-fk-orA-FK-OR]/g, "");
  clean = clean.replace(/%gradient(?:#[0-9a-fA-F]{6})?(?:#[0-9a-fA-F]{6})?%/g, "");
  return clean.trim();
}

const MC_COLOR_MAP = {
  black: "0", dark_blue: "1", dark_green: "2", dark_aqua: "3",
  dark_red: "4", dark_purple: "5", gold: "6", gray: "7",
  dark_gray: "8", blue: "9", green: "a", aqua: "b",
  red: "c", light_purple: "d", yellow: "e", white: "f"
};

const EMPTY_STYLE = Object.freeze({
  color: null, bold: false, italic: false,
  underline: false, strike: false, obf: false
});

function makeChildStyle(parent, component) {
  const s = {
    color: parent ? parent.color : null,
    bold:  parent ? parent.bold  : false,
    italic: parent ? parent.italic : false,
    underline: parent ? parent.underline : false,
    strike: parent ? parent.strike : false,
    obf:   parent ? parent.obf   : false
  };
  if (!component || typeof component !== "object") return s;
  if (typeof component.color === "string") {
    const c = component.color.toLowerCase();
    if (c === "reset") {
      s.color = null;
      s.bold = s.italic = s.underline = s.strike = s.obf = false;
    } else if (MC_COLOR_MAP[c]) {
      s.color = MC_COLOR_MAP[c];
    } else if (/^#[0-9a-fA-F]{6}$/.test(component.color)) {
      s.color = component.color;
    }
  }
  if (typeof component.bold          === "boolean") s.bold = component.bold;
  if (typeof component.italic        === "boolean") s.italic = component.italic;
  if (typeof component.underlined    === "boolean") s.underline = component.underlined;
  if (typeof component.strikethrough === "boolean") s.strike = component.strikethrough;
  if (typeof component.obfuscated    === "boolean") s.obf = component.obfuscated;
  return s;
}

function styleToCodes(style) {
  if (!style) return "";
  let codes = "";
  if (style.color)   codes += "\u00A7" + style.color;
  if (style.bold)    codes += "\u00A7l";
  if (style.italic)  codes += "\u00A7o";
  if (style.underline) codes += "\u00A7n";
  if (style.strike)  codes += "\u00A7m";
  if (style.obf)     codes += "\u00A7k";
  return codes;
}

function extractText(value, parentStyle) {
  if (value == null) return "";
  if (typeof value === "string") return (parentStyle ? "\u00A7r" : "") + styleToCodes(parentStyle) + value;
  if (Array.isArray(value)) return value.map(v => extractText(v, parentStyle || EMPTY_STYLE)).join("");
  if (typeof value !== "object") return "";

  const style = makeChildStyle(parentStyle || EMPTY_STYLE, value);
  // §r اول هر قطعه: استایل قطعه‌ی قبلی (sibling) به این قطعه نشت نکند
  const codes = "\u00A7r" + styleToCodes(style);
  let out = "";

  if (typeof value.text === "string") {
    out += codes + value.text;
  } else if (typeof value.translate === "string") {
    const t = value.fallback || value.translate;
    out += codes + t;
    if (Array.isArray(value.with) && value.with.length) {
      out += " " + value.with.map(w => extractText(w, style)).join(" ");
    }
  }
  if (value.extra) out += extractText(value.extra, style);
  return out;
}

// =====================================================================
// SRV lookup with bounded cache
// =====================================================================
const srvCache = new Map();

function evictOldest(map, max) {
  while (map.size >= max) {
    const first = map.keys().next().value;
    if (first === undefined) break;
    map.delete(first);
  }
}

const TRANSIENT_SRV_ERROR = Symbol("transient-srv-error");

async function resolveMinecraftSRV(host) {
  if (net.isIP(host)) return null;
  if (!host.includes(".")) return null;
  try {
    const records = await safeResolveSrv("_minecraft._tcp." + host);
    if (!records || !records.length) return null;
    records.sort((a, b) => (a.priority - b.priority) || (b.weight - a.weight));
    const best = records[0];
    if (!best.name || best.name === "." || !best.port) return null;
    return {
      target: best.name.replace(/\.$/, ""),
      port: best.port,
      priority: best.priority,
      weight: best.weight
    };
  } catch (e) {
    // «رکورد وجود ندارد» قطعی است و کش می‌شود؛ خطای موقت resolver نه
    const code = e && e.code;
    if (code === "ENODATA" || code === "ENOTFOUND" || code === "ENOENT") return null;
    return TRANSIENT_SRV_ERROR;
  }
}

async function resolveMinecraftSRVCached(host) {
  const key = host.toLowerCase();
  const e = srvCache.get(key);
  if (e && Date.now() < e.expiresAt) {
    srvCache.delete(key);
    srvCache.set(key, e);
    return e.value;
  }
  const val = await resolveMinecraftSRV(host);
  if (val === TRANSIENT_SRV_ERROR) return null;   // کش نکن؛ دفعه‌ی بعد دوباره تلاش شود
  if (srvCache.size >= SRV_CACHE_MAX) evictOldest(srvCache, SRV_CACHE_MAX);
  srvCache.set(key, { value: val, expiresAt: Date.now() + SRV_TTL });
  return val;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of srvCache) if (v.expiresAt <= now) srvCache.delete(k);
}, 5 * 60 * 1000).unref();

// =====================================================================
// Pinned DNS lookup
// =====================================================================
function createPinnedLookup(addresses) {
  const list = addresses.map(a => ({
    address: a.address,
    family: a.family || (net.isIPv6(a.address) ? 6 : 4)
  }));
  return function pinnedLookup(hostname, options, callback) {
    if (typeof options === "function") { callback = options; options = {}; }
    options = options || {};
    const wantFamily = options.family;
    let candidates = list;
    if (wantFamily === 4 || wantFamily === 6) {
      const filtered = list.filter(a => a.family === wantFamily);
      if (filtered.length) candidates = filtered;
    }
    if (!candidates.length) {
      const err = new Error("No validated address available");
      err.code = "ENOTFOUND";
      return callback(err);
    }
    if (options.all) {
      return callback(null, candidates.map(a => ({ address: a.address, family: a.family })));
    }
    callback(null, candidates[0].address, candidates[0].family);
  };
}

// =====================================================================
// Java Server List Ping
// =====================================================================
function pingJava(host, port, timeout, handshakeHost, lookup) {
  const hsHost = handshakeHost || host;

  return new Promise((resolve) => {
    let socket;
    try {
      const opts = { host, port };
      if (typeof lookup === "function") opts.lookup = lookup;
      socket = net.createConnection(opts);
    } catch (_) {
      return resolve({ success: false, error: "REQUEST_FAILED" });
    }
    socket.setNoDelay(true);
    socket.setTimeout(timeout);

    let finished   = false;
    let recvBuf    = Buffer.alloc(0);
    let phase      = "waiting-status";
    let statusObj  = null;
    let pingSentAt = 0;
    let connectedAt = 0;
    let statusAt    = 0;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      try { socket.setTimeout(0); } catch (_) {}
      try { socket.destroy(); } catch (_) {}
      resolve(result);
    };

    // اگر status دریافت شده ولی pong نیامد (برخی پروکسی‌ها)، نتیجه را موفق حساب کن
    const failOrPartial = (code) => {
      if (statusObj) {
        return finish({
          success: true,
          data: statusObj,
          ping: Math.max(1, (statusAt || Date.now()) - (connectedAt || statusAt || Date.now()))
        });
      }
      finish({ success: false, error: code });
    };

    socket.on("connect", () => {
      connectedAt = Date.now();
      try {
        const portBuf = Buffer.alloc(2);
        portBuf.writeUInt16BE(port, 0);
        const handshakePayload = Buffer.concat([
          encodeVarInt(-1),
          encodeString(hsHost),
          portBuf,
          encodeVarInt(1)
        ]);
        socket.write(createPacket(0x00, handshakePayload));
        socket.write(createPacket(0x00));
      } catch (_) {
        finish({ success: false, error: "REQUEST_FAILED" });
      }
    });

    socket.on("data", (chunk) => {
      recvBuf = recvBuf.length ? Buffer.concat([recvBuf, chunk]) : chunk;
      if (recvBuf.length > JAVA_RECV_BUF_MAX) {
        return finish({ success: false, error: "RESPONSE_TOO_LARGE" });
      }
      while (true) {
        const pkt = parsePacket(recvBuf);
        if (!pkt) break;
        recvBuf = recvBuf.subarray(pkt.totalSize);

        if (pkt.packetId === 0x00 && phase === "waiting-status") {
          try {
            const lenInfo = readVarInt(pkt.payload, 0);
            if (!lenInfo) return finish({ success: false, error: "BAD_STATUS" });
            const jsonStr = pkt.payload
              .subarray(lenInfo.size, lenInfo.size + lenInfo.value)
              .toString("utf8");
            statusObj = JSON.parse(jsonStr);
          } catch (_) {
            return finish({ success: false, error: "INVALID_JSON" });
          }
          pingSentAt = Date.now();
          statusAt = pingSentAt;
          const ts = Buffer.alloc(8);
          ts.writeBigInt64BE(BigInt(pingSentAt), 0);
          socket.write(createPacket(0x01, ts));
          phase = "waiting-pong";
        } else if (pkt.packetId === 0x01 && phase === "waiting-pong") {
          return finish({ success: true, data: statusObj, ping: Date.now() - pingSentAt });
        }
      }
    });

    socket.on("timeout", () => failOrPartial("TIMEOUT"));
    socket.on("error",   () => failOrPartial("CONNECTION_FAILED"));
    socket.on("close",   () => failOrPartial("CONNECTION_CLOSED"));
  });
}

// =====================================================================
// Bedrock RakNet
// =====================================================================
const RAKNET_MAGIC = Buffer.from("00ffff00fefefefefdfdfdfd12345678", "hex");

function pingBedrock(pinnedIp, port, timeout) {
  return new Promise((resolve) => {
    const family = net.isIPv6(pinnedIp) ? "udp6" : "udp4";
    let socket;
    try { socket = dgram.createSocket(family); }
    catch (_) { return resolve({ success: false, error: "SOCKET_ERROR" }); }

    const startedAt = Date.now();
    let finished = false;
    const retryTimers = [];

    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      for (const t of retryTimers) clearTimeout(t);
      try { socket.close(); } catch (_) {}
      resolve(result);
    };

    const timer = setTimeout(
      () => finish({ success: false, error: "TIMEOUT" }),
      timeout
    );

    socket.on("error", () => finish({ success: false, error: "SOCKET_ERROR" }));

    socket.on("message", (msg) => {
      if (msg.length < 35) return;
      if (msg.readUInt8(0) !== 0x1c) return;
      try {
        const strlen = msg.readUInt16BE(33);
        if (35 + strlen > msg.length) return;
        const info = msg.subarray(35, 35 + strlen).toString("utf8");
        const parts = info.split(";");
        // پاسخ، timestamp همان بسته‌ی ارسالی را برمی‌گرداند → ping دقیق حتی با retry
        const now = Date.now();
        let sentAt = Number(msg.readBigInt64BE(1));
        if (!Number.isFinite(sentAt) || sentAt > now || sentAt < startedAt - 5) sentAt = startedAt;
        finish({
          success: true,
          ping: Math.max(1, now - sentAt),
          data: {
            motd:       parts[1] || "",
            protocol:   parseInt(parts[2], 10) || null,
            version:    parts[3] || null,
            online:     parseInt(parts[4], 10) || 0,
            max:        parseInt(parts[5], 10) || 0,
            serverGUID: parts[6] || null,
            motd2:      parts[7] || "",
            gameMode:   parts[8] || null
          }
        });
      } catch (_) {
        finish({ success: false, error: "PARSE_ERROR" });
      }
    });

    const guid = BigInt.asIntN(
      64,
      (BigInt(Date.now()) << 32n) ^ BigInt(Math.floor(Math.random() * 0xffffffff))
    );

    const sendPing = () => {
      if (finished) return;
      const buf = Buffer.alloc(1 + 8 + 16 + 8);
      buf.writeUInt8(0x01, 0);
      buf.writeBigInt64BE(BigInt(Date.now()), 1);
      RAKNET_MAGIC.copy(buf, 9);
      buf.writeBigInt64BE(guid, 25);
      try {
        socket.send(buf, (err) => {
          if (err) finish({ success: false, error: "SEND_FAILED" });
        });
      } catch (_) {
        finish({ success: false, error: "SEND_FAILED" });
      }
    };

    try {
      socket.connect(port, pinnedIp, () => {
        sendPing();
        // UDP ممکن است گم شود؛ دو بار دیگر در بازه‌ی timeout ارسال مجدد
        retryTimers.push(setTimeout(sendPing, Math.floor(timeout / 3)));
        retryTimers.push(setTimeout(sendPing, Math.floor((timeout * 2) / 3)));
      });
    } catch (_) {
      finish({ success: false, error: "SEND_FAILED" });
    }
  });
}

// =====================================================================
// Cache
// =====================================================================
const cache = new Map();

// سقف حافظه: favicon تا 256KB می‌تواند باشد؛ ۵۰۰ ورودی بدون سقف بایتی روی گوشی/پلن رایگان سنگین است
const CACHE_MAX_BYTES = 24 * 1024 * 1024;
let cacheBytes = 0;

function approxSize(v) {
  try { return JSON.stringify(v).length; } catch (_) { return 4096; }
}

// بدون تغییر ترتیب LRU؛ فقط سن ورودی تازه (منقضی‌نشده) را برمی‌گرداند
function cachePeek(key) {
  const e = cache.get(key);
  if (!e || Date.now() > e.expiresAt) return null;
  return { value: e.value, age: Date.now() - (e.cachedAt || 0) };
}

// ---------------------------------------------------------------------
// کش هوشمند چک‌ها:
//  1) HIT      : نتیجه‌ی تازه در کش
//  2) THROTTLE : refresh=1 ولی کمتر از REFRESH_MIN_MS از چک قبلی گذشته → همان کش
//  3) JOIN     : همین چک هم‌اکنون در حال اجراست → به همان پاسخ می‌پیوندیم (یک ping واقعی)
//  4) MISS     : چک واقعی؛ اگر سقف هم‌زمانی پر باشد BUSY پرتاب می‌شود
// ---------------------------------------------------------------------
const inflight = new Map();
let activeChecks = 0;

async function cachedCheck(key, runner, forceFresh) {
  const peek = cachePeek(key);
  if (peek) {
    if (!forceFresh) { metrics.cacheHits++; return { value: peek.value, state: "HIT" }; }
    if (peek.age < REFRESH_MIN_MS) { metrics.refreshThrottled++; metrics.cacheHits++; return { value: peek.value, state: "THROTTLE" }; }
  }
  const running = inflight.get(key);
  if (running) {
    metrics.coalesced++;
    return { value: await running, state: "JOIN" };
  }
  if (activeChecks >= MAX_CONCURRENT_CHECKS) {
    metrics.busyRejected++;
    const err = new Error("BUSY");
    err.code = "BUSY";
    throw err;
  }
  metrics.cacheMisses++;
  activeChecks++;
  const p = (async () => {
    try {
      const r = await runner();
      if (r) cacheSet(key, r);
      return r;
    } finally {
      activeChecks--;
      inflight.delete(key);
    }
  })();
  inflight.set(key, p);
  return { value: await p, state: forceFresh ? "BYPASS" : "MISS" };
}

function sendBusy(res) {
  res.setHeader("Retry-After", "2");
  return sendJson(res, 503, { success: false, error: "Server is busy. Try again in a few seconds.", code: "BUSY", retry_after: 2 });
}

function cacheSet(key, value) {
  const old = cache.get(key);
  if (old) { cache.delete(key); cacheBytes -= old.size; }
  const size = approxSize(value);
  while (cache.size > 0 && (cache.size >= CACHE_MAX || cacheBytes + size > CACHE_MAX_BYTES)) {
    const k = cache.keys().next().value;
    const e = cache.get(k);
    cache.delete(k);
    if (e) cacheBytes -= e.size;
  }
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL, cachedAt: Date.now(), size });
  cacheBytes += size;
}

// =====================================================================
// Validation + SSRF guard
// =====================================================================
// 10.x و 100.64/10 به‌درخواست مالک پروژه به‌صورت پیش‌فرض مجازند (شبکه‌های خصوصی/VPN مثل 26.x و 100.x).
// نصب عمومی و حساس: STRICT_PRIVATE=1 → این دو بازه هم بلاک می‌شوند.
const STRICT_PRIVATE = process.env.STRICT_PRIVATE === "1";
const BLOCKED_IPV4_PATTERNS = [
  /^0\./,
  ...(STRICT_PRIVATE ? [/^10\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./] : []),
  /^127\./, /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.0\.0\./, /^192\.0\.2\./, /^192\.168\./,
  /^198\.(1[89]|51)\./, /^203\.0\.113\./,
  /^22[4-9]\./, /^23\d\./, /^24\d\./, /^25[0-5]\./
];

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i, /\.local$/i, /\.internal$/i, /\.home$/i, /\.lan$/i
];

function isPrivateIPv4(ip) { return BLOCKED_IPV4_PATTERNS.some(rx => rx.test(ip)); }
// IPv6 به‌طور کامل پشتیبانی/مجاز نیست: هر آدرس شامل ":" (IPv6، [::1]، zone id و …)
// یا IPv6 خام بلاک می‌شود. فقط IPv4 عمومی و دامنه‌هایی که رکورد A دارند کار می‌کنند.
function isIPv6Host(host) {
  const h = String(host || "").trim();
  return h.startsWith("[") || (h.match(/:/g) || []).length >= 2 || net.isIPv6(h);
}

// کد خطای مناسب برای هاست بلاک‌شده
function blockCode(host) {
  return isIPv6Host(host) ? "IPV6_NOT_ALLOWED" : "PRIVATE_ADDRESS";
}
function blockMessage(host) {
  return isIPv6Host(host)
    ? "IPv6 addresses are not supported. Use an IPv4 address or a domain with an A record."
    : "This host is blocked for security reasons (private/reserved address).";
}

function isPrivateHost(host) {
  if (!host) return true;
  const lower = String(host).toLowerCase().trim();
  if (BLOCKED_HOST_PATTERNS.some(rx => rx.test(lower))) return true;
  if (isIPv6Host(lower)) return true;
  if (lower.includes(":")) return true;   // "host:abc" و مشابه؛ توسط validateHost پیشاپیش رد می‌شود
  if (net.isIPv4(lower)) return isPrivateIPv4(lower);
  return false;
}

async function resolveAndValidate(host) {
  if (isPrivateHost(host)) return { ok: false, code: blockCode(host) };
  if (net.isIPv4(host)) {
    return { ok: true, addresses: [{ address: host, family: 4 }] };
  }
  // نکته: SRV اینجا اعمال نمی‌شود؛ فقط checkJava آن را (در صورت لزوم) حل می‌کند
  // و target را به این تابع می‌دهد. وگرنه Bedrock / پورت صریح / fallback به IP اشتباه می‌رفتند.
  let addrs = [];
  try { addrs = await safeLookup(host); } catch (_) {}
  if (!addrs.length) return { ok: false, code: "DNS_LOOKUP_FAILED" };

  // فقط IPv4؛ اگر دامنه فقط AAAA داشته باشد، DNS_LOOKUP_FAILED می‌شود
  addrs = addrs.filter(a => a.family === 4 && net.isIPv4(a.address));
  if (!addrs.length) return { ok: false, code: "DNS_LOOKUP_FAILED" };
  for (const a of addrs) {
    if (isPrivateIPv4(a.address)) return { ok: false, code: "PRIVATE_ADDRESS" };
  }
  return { ok: true, addresses: addrs };
}

// دامنه‌ی یونیکد (مثلاً فارسی) → punycode؛ نقطه‌ی انتهایی حذف می‌شود
const nodeUrl = require("url");
function toAsciiHost(h) {
  let x = String(h || "").trim().replace(/\.+$/, "");
  if (/[^\x00-\x7f]/.test(x)) {
    const a = nodeUrl.domainToASCII(x);
    if (a) x = a;
  }
  return x;
}

function validateHost(host) {
  if (!host || typeof host !== "string") return { ok: false, error: "host is required" };
  const h = host.trim();
  if (h.length < 1 || h.length > 253) return { ok: false, error: "host length invalid" };
  if (/[\s<>"'`;|&$\\]/.test(h)) return { ok: false, error: "host contains illegal characters" };
  // یک ":" باقی‌مانده (مثل host:abc) یعنی فرمت نامعتبر؛ IPv6 (چند ":") جداگانه با IPV6_NOT_ALLOWED رد می‌شود
  const colons = (h.match(/:/g) || []).length;
  if (colons === 1 && !/^[a-z][a-z0-9+.-]*:\/\//i.test(h) && !/^[^:]+:\d{1,5}$/.test(h)) {
    return { ok: false, error: "host format is invalid (expected host or host:port)" };
  }
  return { ok: true, value: h };
}

// "xcraft.ir:25565" یا "http://xcraft.ir/" را به host و port جدا می‌کند
// (IPv6 خام که چند colon دارد دست‌نخورده می‌ماند)
function splitHostPort(h) {
  let x = String(h).trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").replace(/[\/?#].*$/, "");
  const m = /^([^:]+):(\d{1,5})$/.exec(x);
  if (m) return { host: toAsciiHost(m[1]), port: m[2] };
  return { host: toAsciiHost(x), port: null };
}

function validatePort(port) {
  if (port === undefined || port === null || port === "") return { ok: true, value: null };
  const p = /^\d{1,5}$/.test(String(port).trim()) ? Number(port) : NaN;
  if (!Number.isInteger(p) || p < 1 || p > 65535) {
    return { ok: false, error: "port must be an integer between 1 and 65535" };
  }
  return { ok: true, value: p };
}

function clampTimeout(t) {
  const n = Number(t);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_TIMEOUT;
  return Math.min(Math.max(Math.floor(n), MIN_TIMEOUT), MAX_TIMEOUT);
}

// =====================================================================
// Rate limiter
// =====================================================================
const buckets = new Map();

function pruneBuckets() {
  const now = Date.now();
  for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
}

setInterval(pruneBuckets, 60 * 1000).unref();

function getClientIp(req) {
  if (TRUST_PROXY) {
    const raw = req.headers["x-forwarded-for"];
    const xff = Array.isArray(raw) ? raw.join(",") : (typeof raw === "string" ? raw : "");
    const entries = xff.split(",").map(x => x.trim()).filter(Boolean);
    if (entries.length) {
      if (TRUST_PROXY_HOPS > 0 && entries.length >= TRUST_PROXY_HOPS) {
        return entries[entries.length - TRUST_PROXY_HOPS];
      }
      return entries[0];
    }
  }
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

function rateLimit(ip) {
  const now = Date.now();
  if (buckets.size >= RATE_MAX_BUCKETS) pruneBuckets();
  if (buckets.size >= RATE_MAX_BUCKETS) {
    const first = buckets.keys().next().value;
    if (first !== undefined) buckets.delete(first);
  }
  let b = buckets.get(ip);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + RATE_WINDOW };
    buckets.set(ip, b);
  }
  b.count++;
  if (b.count > RATE_MAX) {
    return { allowed: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

// =====================================================================
// Software detection
// =====================================================================
function detectSoftware(versionName) {
  if (!versionName) return null;
  const v = String(versionName).toLowerCase();
  if (v.includes("paper"))    return "Paper";
  if (v.includes("purpur"))   return "Purpur";
  if (v.includes("spigot"))   return "Spigot";
  if (v.includes("bukkit"))   return "Bukkit";
  if (v.includes("forge"))    return "Forge";
  if (v.includes("fabric"))   return "Fabric";
  if (v.includes("velocity")) return "Velocity";
  if (v.includes("bungee"))   return "BungeeCord";
  if (v.includes("vanilla"))  return "Vanilla";
  return null;
}

// =====================================================================
// Result builders
// =====================================================================
const FAVICON_PREFIX_REGEX = /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]/;

function sanitizeFavicon(fav) {
  if (typeof fav !== "string") return null;
  if (fav.length === 0 || fav.length > FAVICON_MAX_BYTES) return null;
  if (!FAVICON_PREFIX_REGEX.test(fav)) return null;
  return fav;
}

function sanitizeSample(sample) {
  if (!Array.isArray(sample)) return null;
  if (!sample.length) return null;
  return sample.slice(0, SAMPLE_MAX).map(p => {
    const rawName = (p && p.name != null) ? p.name : "";
    const name = (typeof rawName === "string") ? rawName : extractText(rawName);
    return {
      name: String(name).slice(0, 512),
      id:   String((p && p.id) || "").slice(0, 64)
    };
  });
}

function safeInt(v) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function buildJavaResult(host, port, r, checkedAt, srvInfo) {
  if (!r.success) return buildOfflineResult(host, port, "java", r.error, checkedAt);
  const d = r.data || {};
  const motdRaw = typeof d.description === "string" ? d.description : extractText(d.description);
  const versionName = (d.version && typeof d.version.name === "string") ? d.version.name.slice(0, 200) : null;

  return {
    success: true,
    online: true,
    edition: "java",
    host,
    port: srvInfo ? srvInfo.port : port,
    queried_host: host,
    queried_port: port,
    srv: srvInfo ? {
      target: srvInfo.target,
      port: srvInfo.port,
      priority: srvInfo.priority,
      weight: srvInfo.weight
    } : null,
    version: d.version
      ? { name: versionName || null, protocol: Number.isFinite(Number(d.version.protocol)) ? Number(d.version.protocol) : null }
      : null,
    software: detectSoftware(versionName),
    motd: stripColorCodes(motdRaw),
    motd_raw: motdRaw,
    players: {
      online: safeInt(d.players?.online),
      max:    safeInt(d.players?.max),
      sample: sanitizeSample(d.players?.sample)
    },
    ping: r.ping,
    latency: r.ping,
    favicon: sanitizeFavicon(d.favicon),
    checked_at: checkedAt
  };
}

function buildBedrockResult(host, port, r, checkedAt) {
  if (!r.success) return buildOfflineResult(host, port, "bedrock", r.error, checkedAt);
  const d = r.data;
  const line1 = d.motd || "";
  const line2 = d.motd2 || "";
  const motdRaw = line2 ? (line1 + "\n" + line2) : line1;

  return {
    success: true,
    online: true,
    edition: "bedrock",
    host, port,
    version: d.version,
    protocol: d.protocol,
    motd: stripColorCodes(motdRaw),
    motd_raw: motdRaw,
    players: { online: d.online, max: d.max, sample: null },
    gameType: d.gameMode || null,
    serverId: d.serverGUID || null,
    favicon: null,
    ping: r.ping,
    latency: r.ping,
    checked_at: checkedAt
  };
}

function buildOfflineResult(host, port, edition, error, checkedAt) {
  return {
    success: true,
    online: false,
    edition,
    host, port,
    ping: null,
    error,
    checked_at: checkedAt
  };
}

// =====================================================================
// High-level checks
// =====================================================================
async function checkJava(host, port, timeout, opts) {
  const noFallback = !!(opts && opts.noFallback);
  const checkedAt = new Date().toISOString();
  const effectivePort = port || DEFAULT_JAVA_PORT;

  let srvInfo = null;
  let targetHost = host;
  let targetPort = effectivePort;

  if (!port || port === DEFAULT_JAVA_PORT) {
    srvInfo = await resolveMinecraftSRVCached(host);
    if (srvInfo) {
      targetHost = srvInfo.target;
      targetPort = srvInfo.port;
    }
  }

  let v = await resolveAndValidate(targetHost);
  if (!v.ok && v.code === "DNS_LOOKUP_FAILED" && srvInfo) {
    // target رکورد SRV resolve نشد → مستقیم روی خود host تلاش کن
    srvInfo = null;
    targetHost = host;
    targetPort = effectivePort;
    v = await resolveAndValidate(host);
  }
  if (!v.ok) {
    return buildOfflineResult(host, effectivePort, "java", v.code, checkedAt);
  }
  const lookup = createPinnedLookup(v.addresses);

  const r = await pingJava(targetHost, targetPort, timeout, host, lookup);

  const shouldFallback =
    !r.success &&
    srvInfo &&
    !noFallback &&
    (r.error === "CONNECTION_FAILED" || r.error === "CONNECTION_CLOSED");

  if (shouldFallback) {
    const v2 = await resolveAndValidate(host);
    if (v2.ok && !isPrivateHost(host)) {
      const lookup2 = createPinnedLookup(v2.addresses);
      const fallback = await pingJava(host, effectivePort, timeout, host, lookup2);
      if (fallback.success) {
        return buildJavaResult(host, effectivePort, fallback, checkedAt, null);
      }
    }
  }

  return buildJavaResult(host, effectivePort, r, checkedAt, srvInfo);
}

async function checkBedrock(host, port, timeout) {
  const checkedAt = new Date().toISOString();
  const effectivePort = port || DEFAULT_BEDROCK_PORT;

  const v = await resolveAndValidate(host);
  if (!v.ok) {
    return buildOfflineResult(host, effectivePort, "bedrock", v.code, checkedAt);
  }
  const pinnedIp = v.addresses[0].address;

  const r = await pingBedrock(pinnedIp, effectivePort, timeout);
  return buildBedrockResult(host, effectivePort, r, checkedAt);
}

async function autoDetect(host, port, timeout, prefer) {
  // تعیین اولویت: prefer صریح > حدس از پورت > java
  let preferred;
  if (prefer === "bedrock" || prefer === "java") {
    preferred = prefer;
  } else if (port === DEFAULT_BEDROCK_PORT) {
    preferred = "bedrock";
  } else if (port === DEFAULT_JAVA_PORT) {
    preferred = "java";
  } else {
    preferred = "java";
  }
  const secondary = (preferred === "java") ? "bedrock" : "java";

  // تعیین پورت هر نسخه در حالت auto:
  // - اگر پورت صریح داده شده و با پورت پیش‌فرض آن نسخه فرق دارد،
  //   فقط نسخه‌ای که پورت به آن «تعلق» دارد از پورت صریح استفاده می‌کند.
  // - نسخه دیگر روی پورت پیش‌فرض خودش چک می‌شود (یا اگر prefer صریح باشد، اصلاً چک نمی‌شود).
  const hasExplicitPort = port !== null && port !== undefined;
  const isStandardJavaPort    = port === DEFAULT_JAVA_PORT;
  const isStandardBedrockPort = port === DEFAULT_BEDROCK_PORT;

  function portFor(edition) {
    if (!hasExplicitPort) return null; // null → پیش‌فرض خودش
    if (edition === "bedrock") {
      // اگر پورت صریح bedrock است یا پورت غیراستاندارد است → همان پورت
      if (isStandardBedrockPort || (!isStandardJavaPort && !isStandardBedrockPort)) return port;
      // اگر پورت صریح java است → bedrock روی پورت پیش‌فرض خودش
      return null;
    }
    if (edition === "java") {
      if (isStandardJavaPort || (!isStandardJavaPort && !isStandardBedrockPort)) return port;
      return null;
    }
    return port;
  }

  // اگر کاربر prefer صریح داده و پورت هم صریح است، فقط همان نسخه را چک کن
  // (چون پورت صریح + prefer صریح یعنی کاربر می‌داند چه می‌خواهد)
  const skipSecondary =
    (prefer === "java" || prefer === "bedrock") && hasExplicitPort;

  // وقتی فقط یک نسخه چک می‌شود، همان پورت صریح کاربر بدون تغییر استفاده می‌شود
  const effPort = (ed) => skipSecondary ? port : portFor(ed);
  const runCheck = (ed) => ed === "java"
    ? checkJava(host, effPort("java"), timeout, { noFallback: true })
    : checkBedrock(host, effPort("bedrock"), timeout);

  let prefResult, secResult = null;
  try {
    if (skipSecondary) {
      prefResult = await runCheck(preferred);
    } else {
      [prefResult, secResult] = await Promise.all([
        runCheck(preferred),
        runCheck(secondary)
      ]);
    }
  } catch (err) {
    return {
      success: true,
      online: false,
      edition: "auto",
      host,
      port: port || null,
      ping: null,
      error: "CHECK_FAILED",
      attempts: [],
      checked_at: new Date().toISOString()
    };
  }

  const attempts = [
    {
      edition: preferred,
      online:  !!prefResult.online,
      error:   prefResult.online ? null : (prefResult.error || null),
      ping:    prefResult.ping ?? null
    }
  ];
  if (secResult) {
    attempts.push({
      edition: secondary,
      online:  !!secResult.online,
      error:   secResult.online ? null : (secResult.error || null),
      ping:    secResult.ping ?? null
    });
  }

  if (prefResult.online) {
    prefResult.attempts = attempts;
    return prefResult;
  }
  if (secResult && secResult.online) {
    secResult.attempts = attempts;
    return secResult;
  }

  return {
    success: true,
    online: false,
    edition: "auto",
    host,
    port: port || null,
    ping: null,
    error: attempts[0]?.error || "NO_EDITION_ONLINE",
    attempts,
    checked_at: new Date().toISOString()
  };
}

async function checkBoth(host, port, timeout) {
  const [javaRes, bedrockRes] = await Promise.all([
    checkJava(host, port, timeout, { noFallback: true }),
    checkBedrock(host, port, timeout)
  ]);

  return {
    success: true,
    edition: "both",
    host,
    port: port || null,
    online: !!(javaRes.online || bedrockRes.online),
    java: javaRes,
    bedrock: bedrockRes,
    checked_at: new Date().toISOString()
  };
}

// =====================================================================
// HTTP helpers
// =====================================================================
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": ALLOW_ORIGIN,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
}

function sendJson(res, status, obj, extraHeaders) {
  const body = JSON.stringify(obj);
  const headers = Object.assign({
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  }, corsHeaders(), extraHeaders || {});
  res.writeHead(status, headers);
  res.end(body);
}

function sendHtml(res, html) {
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(html),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(html);
}

function sendPreflight(res) {
  res.writeHead(204, corsHeaders());
  res.end();
}

function rejectIfBodyTooLarge(req, res) {
  const len = Number(req.headers["content-length"] || 0);
  if (Number.isFinite(len) && len > POST_BODY_MAX_BYTES) {
    sendJson(res, 413, { success: false, error: "Payload too large" });
    return true;
  }
  return false;
}

// =====================================================================
// Brand assets (zero-dependency): icon.svg / icon*.png / og.png / manifest
// لوگو یک «بلوک» پیکسلی سبز با نقطه‌ی وضعیت است (طرح اختصاصی). همه چیز از یک ASCII-art ساخته می‌شود.
// =====================================================================

const LOGO_PALETTE = {
  ".": null,
  o: [8, 24, 14],       // outline
  H: [134, 239, 172],   // highlight
  g: [74, 222, 128],    // main green
  m: [34, 197, 94],     // mid green
  d: [21, 128, 61],     // dark green
  D: [20, 83, 45],      // deep green
  w: [236, 253, 245],   // white dot
  c: [74, 237, 217]     // cyan dot
};
const LOGO_ART = [
  "................",
  "..oooooooooooo..",
  ".oHHHHHHHHHHHHo.",
  ".oHggmgggmgggdo.",
  ".oHgmgggdgggmdo.",
  ".oHggggmgggdgdo.",
  ".oHgdggggmggmdo.",
  ".oHggggmgggddDo.",
  ".oHmgggggdgmdDo.",
  ".oHgggdggggdDDo.",
  ".oHggmgggmgdDDo.",
  ".oHgggggggdDDoo.",
  ".oHgmgdgmdDDo...",
  ".oddddddDDDo....",
  "..oooooooooo....",
  "................"
];

function crcTable() {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
}
const CRC_T = crcTable();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_T[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}

class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.buf = Buffer.alloc(w * h * 4); }
  px(x, y, c, a) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    const al = (a === undefined ? 255 : a) / 255;
    if (al >= 1) { this.buf[i] = c[0]; this.buf[i+1] = c[1]; this.buf[i+2] = c[2]; this.buf[i+3] = 255; return; }
    const ba = this.buf[i+3] / 255, oa = al + ba * (1 - al);
    if (oa <= 0) return;
    for (let k = 0; k < 3; k++) this.buf[i+k] = Math.round((c[k] * al + this.buf[i+k] * ba * (1 - al)) / oa);
    this.buf[i+3] = Math.round(oa * 255);
  }
  rect(x, y, w, h, c, a) {
    for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++)
      for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) this.px(xx, yy, c, a);
  }
  art(rows, palette, x, y, s) {
    for (let r = 0; r < rows.length; r++)
      for (let q = 0; q < rows[r].length; q++) {
        const c = palette[rows[r][q]];
        if (c) this.rect(x + q * s, y + r * s, s, s, c);
      }
  }
  text(str, x, y, s, c) {
    let cx = x;
    for (const ch of str) {
      const g = FONT[ch];
      if (g) for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++)
        if (g[r][q] === "1") this.rect(cx + q * s, y + r * s, s, s, c);
      cx += 6 * s;
    }
  }
  png() { return encodePng(this.w, this.h, this.buf); }
}

const FONT = (() => {
  const g = {
    A: "01110 10001 10001 11111 10001 10001 10001", B: "11110 10001 10001 11110 10001 10001 11110",
    C: "01110 10001 10000 10000 10000 10001 01110", D: "11110 10001 10001 10001 10001 10001 11110",
    E: "11111 10000 10000 11110 10000 10000 11111", F: "11111 10000 10000 11110 10000 10000 10000",
    G: "01110 10001 10000 10111 10001 10001 01111", H: "10001 10001 10001 11111 10001 10001 10001",
    I: "01110 00100 00100 00100 00100 00100 01110", J: "00111 00010 00010 00010 00010 10010 01100",
    K: "10001 10010 10100 11000 10100 10010 10001", L: "10000 10000 10000 10000 10000 10000 11111",
    M: "10001 11011 10101 10101 10001 10001 10001", N: "10001 11001 10101 10011 10001 10001 10001",
    O: "01110 10001 10001 10001 10001 10001 01110", P: "11110 10001 10001 11110 10000 10000 10000",
    R: "11110 10001 10001 11110 10100 10010 10001", S: "01111 10000 10000 01110 00001 00001 11110",
    T: "11111 00100 00100 00100 00100 00100 00100", U: "10001 10001 10001 10001 10001 10001 01110",
    V: "10001 10001 10001 10001 10001 01010 00100", W: "10001 10001 10001 10101 10101 11011 10001",
    X: "10001 10001 01010 00100 01010 10001 10001", Y: "10001 10001 01010 00100 00100 00100 00100",
    Z: "11111 00001 00010 00100 01000 10000 11111", "+": "00000 00100 00100 11111 00100 00100 00000",
    "-": "00000 00000 00000 11111 00000 00000 00000", " ": "00000 00000 00000 00000 00000 00000 00000"
  };
  const out = {};
  for (const k in g) out[k] = g[k].split(" ");
  return out;
})();

function roundedMask(cv, radius) {
  const w = cv.w, h = cv.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = Math.max(radius - x, 0, x - (w - 1 - radius));
    const dy = Math.max(radius - y, 0, y - (h - 1 - radius));
    if (dx * dx + dy * dy > radius * radius) cv.buf[(y * w + x) * 4 + 3] = 0;
  }
}

// آیکون مربعی: پس‌زمینه‌ی تیره + بلوک + نقطه‌ی وضعیت
function drawIcon(size, rounded) {
  const cv = new Canvas(size, size);
  cv.rect(0, 0, size, size, [15, 20, 17]);
  const s = Math.floor(size / 16);
  const off = Math.floor((size - s * 16) / 2);
  cv.art(LOGO_ART, LOGO_PALETTE, off, off, s);
  // نقطه‌ی وضعیت (گوشه‌ی پایین-راست)
  const cx = off + s * 12, cy = off + s * 12, r = Math.round(s * 2.1);
  for (let y = -r - s; y <= r + s; y++) for (let x = -r - s; x <= r + s; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d <= r + s) cv.px(cx + x, cy + y, [15, 20, 17]);
    if (d <= r) cv.px(cx + x, cy + y, d <= r * 0.45 ? LOGO_PALETTE.w : LOGO_PALETTE.c);
  }
  if (rounded) roundedMask(cv, Math.round(size * 0.2));
  return cv;
}

function buildOgPng() {
  const W = 1200, H = 630;
  const cv = new Canvas(W, H);
  cv.rect(0, 0, W, H, [15, 15, 15]);
  // شبکه‌ی پیکسلی محو
  for (let y = 0; y < H; y += 30) for (let x = 0; x < W; x += 30) if (((x / 30) + (y / 30)) % 2 === 0) cv.rect(x, y, 30, 30, [20, 22, 21]);
  // نوار پایین
  cv.rect(0, H - 18, W, 18, [34, 197, 94]);
  cv.rect(0, H - 18, 400, 18, [74, 237, 217]);
  // لوگو
  const icon = drawIcon(320, true);
  for (let y = 0; y < 320; y++) for (let x = 0; x < 320; x++) {
    const i = (y * 320 + x) * 4;
    if (icon.buf[i + 3]) cv.px(90 + x, 150 + y, [icon.buf[i], icon.buf[i+1], icon.buf[i+2]], icon.buf[i + 3]);
  }
  // متن
  cv.text("CRAFT", 470, 175, 9, [236, 253, 245]);
  cv.text("STATUS", 470 + 5 * 54, 175, 9, [74, 222, 128]);
  cv.text("MINECRAFT SERVER STATUS", 472, 290, 5, [148, 163, 184]);
  cv.text("JAVA + BEDROCK", 472, 350, 5, [74, 237, 217]);
  // میله‌های پینگ
  const bars = [26, 46, 66, 92, 66, 46, 76, 108];
  bars.forEach((b, i) => cv.rect(472 + i * 40, 560 - b, 28, b, i % 3 === 2 ? [250, 204, 21] : [74, 222, 128]));
  return cv.png();
}

function buildIconSvg() {
  let rects = "";
  for (let r = 0; r < 16; r++) {
    let q = 0;
    while (q < 16) {
      const ch = LOGO_ART[r][q];
      if (!LOGO_PALETTE[ch]) { q++; continue; }
      let e = q;
      while (e + 1 < 16 && LOGO_ART[r][e + 1] === ch) e++;
      const c = LOGO_PALETTE[ch];
      rects += '<rect x="' + q + '" y="' + r + '" width="' + (e - q + 1) + '" height="1" fill="rgb(' + c.join(",") + ')"/>';
      q = e + 1;
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
    '<rect width="16" height="16" rx="3" fill="#0f1411"/>' + rects +
    '<circle cx="12" cy="12" r="2.8" fill="#0f1411"/><circle cx="12" cy="12" r="2.1" fill="#4aedd9"/><circle cx="12" cy="12" r="0.9" fill="#ecfdf5"/></svg>';
}


// ---- مسیرهای استاتیک (lazy؛ یک‌بار ساخته و در حافظه نگه داشته می‌شود)
let _assets = null;
function getAssets() {
  if (_assets) return _assets;
  _assets = {};
  try {
    const manifest = {
      name: "CraftStatus", short_name: "CraftStatus",
      description: "Minecraft Java & Bedrock server status",
      start_url: "/", display: "standalone", lang: "fa", dir: "rtl",
      background_color: "#0f0f0f", theme_color: "#0f0f0f",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "/icon.png",     sizes: "512x512", type: "image/png", purpose: "any" }
      ]
    };
    _assets["/icon.svg"]             = { type: "image/svg+xml; charset=utf-8", body: Buffer.from(buildIconSvg()) };
    _assets["/icon.png"]             = { type: "image/png", body: drawIcon(512, true).png() };
    _assets["/icon-192.png"]         = { type: "image/png", body: drawIcon(192, true).png() };
    _assets["/apple-touch-icon.png"] = { type: "image/png", body: drawIcon(180, false).png() };
    _assets["/og.png"]               = { type: "image/png", body: buildOgPng() };
    _assets["/manifest.webmanifest"] = { type: "application/manifest+json; charset=utf-8", body: Buffer.from(JSON.stringify(manifest)) };
    _assets["/robots.txt"]           = { type: "text/plain; charset=utf-8", body: Buffer.from("User-agent: *\nAllow: /\nDisallow: /api/\nAllow: /api/badge\n") };
  } catch (e) {
    console.error("[brand] asset generation failed:", e && e.message ? e.message : e);
  }
  return _assets;
}

// آدرس مطلق سایت برای og:image (Host فقط در صورت معتبر بودن؛ صفحه no-store است پس کش مسموم نمی‌شود)
function originFor(req) {
  const host = String(req.headers.host || "");
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return "";
  const xfp = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  const proto = (xfp === "https" || xfp === "http") ? xfp : (req.socket && req.socket.encrypted ? "https" : "http");
  return proto + "://" + host;
}

// =====================================================================
// Landing page HTML
// =====================================================================
// ------------------------------------------------------------------
// صفحه‌ی وب: public/index.html + style.css + app.js
// فقط همین سه فایل با نام ثابت خوانده می‌شوند (path traversal ممکن نیست).
// ------------------------------------------------------------------
const PUBLIC_DIR = nodePath.join(__dirname, "public");
let LANDING_HTML = null;
const PUBLIC_FILES = {};

function loadPublic() {
  const read = (name) => fs.readFileSync(nodePath.join(PUBLIC_DIR, name), "utf8").split("__VERSION__").join(VERSION);
  try {
    LANDING_HTML = read("index.html");
    PUBLIC_FILES["/style.css"] = { type: "text/css; charset=utf-8",           body: Buffer.from(read("style.css"), "utf8") };
    PUBLIC_FILES["/app.js"]    = { type: "application/javascript; charset=utf-8", body: Buffer.from(read("app.js"), "utf8") };
  } catch (e) {
    LANDING_HTML = null;
    console.error("[WARN] پوشه‌ی public/ (index.html, style.css, app.js) کنار server.js پیدا نشد: " + e.message);
    console.error("[WARN] API کار می‌کند ولی صفحه‌ی وب سرو نمی‌شود.");
  }
}
loadPublic();

const NO_PAGE_HTML = "<!DOCTYPE html><meta charset=utf-8><title>CraftStatus</title>" +
  "<body style=\"font-family:sans-serif;padding:24px\"><h3>CraftStatus API</h3>" +
  "<p>public/ folder not found next to server.js. API: <code>/api/status?host=...</code></p>";

// =====================================================================
// Cache key normalization
// =====================================================================
function normalizePort(port, edition) {
  if (port === null || port === undefined) return "auto";
  if (edition === "java"    && port === DEFAULT_JAVA_PORT)    return "auto";
  if (edition === "bedrock" && port === DEFAULT_BEDROCK_PORT) return "auto";
  return String(port);
}

function makeCacheKey(host, port, edition, prefer) {
  return edition + "|" + (prefer || "") + "|" + host.toLowerCase() + "|" + normalizePort(port, edition);
}

// =====================================================================
// Status handler
// =====================================================================
async function handleStatus(req, res, url, forcedEdition) {
  metrics.statusRequests++;
  metrics.totalRequests++;

  const query      = Object.fromEntries(url.searchParams.entries());
  const hostRaw    = query.host;
  const portRaw    = query.port;
  const timeoutRaw = query.timeout;
  const preferRaw  = (query.prefer || "").toLowerCase().trim();
  const edition    = String(forcedEdition || query.edition || "auto").toLowerCase().trim();

  const hostCheck = validateHost(hostRaw);
  if (!hostCheck.ok) return sendJson(res, 400, { success: false, error: hostCheck.error });
  const hp = splitHostPort(hostCheck.value);
  const hostRecheck = validateHost(hp.host);
  if (!hostRecheck.ok) return sendJson(res, 400, { success: false, error: hostRecheck.error });
  const host = hostRecheck.value;

  if (!EDITIONS.includes(edition)) {
    return sendJson(res, 400, { success: false, error: "edition must be one of: " + EDITIONS.join(", ") });
  }
  const prefer = ["java", "bedrock"].includes(preferRaw) ? preferRaw : null;

  const portCheck = validatePort((portRaw === undefined || portRaw === "") ? hp.port : portRaw);
  if (!portCheck.ok) return sendJson(res, 400, { success: false, error: portCheck.error });
  const port = portCheck.value;
  const hasPort = port !== null;

  const timeout = clampTimeout(timeoutRaw);

  if (metrics.byEdition[edition] === undefined) metrics.byEdition[edition] = 0;
  metrics.byEdition[edition]++;

  const skipCache = query.refresh === "1";
  const cacheKey = makeCacheKey(host, port, edition, prefer);

  if (isPrivateHost(host)) {
    return sendJson(res, 400, {
      success: false,
      error: blockMessage(host),
      code: blockCode(host)
    });
  }

  const runner = () => {
    const p = hasPort ? port : null;
    if (edition === "auto")    return autoDetect(host, p, timeout, prefer);
    if (edition === "java")    return checkJava(host, p, timeout);
    if (edition === "bedrock") return checkBedrock(host, p, timeout);
    return checkBoth(host, p, timeout);
  };

  try {
    const { value, state } = await cachedCheck(cacheKey, runner, skipCache);
    const cached = state === "HIT" || state === "THROTTLE";
    sendJson(res, 200, cached ? Object.assign({}, value, { cached: true }) : value, { "X-Cache": state });
  } catch (err) {
    if (err && err.code === "BUSY") return sendBusy(res);
    metrics.errors++;
    sendJson(res, 500, {
      success: false,
      error: "Internal error while checking server status"
    });
  }
}

function xmlEscape(v) {
  return String(v).replace(/[<>&"']/g, c =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderBadge(label, message, color) {
  const lw = Math.round(label.length * 6.4 + 14);
  const mw = Math.round(message.length * 6.4 + 14);
  const w = lw + mw;
  const L = xmlEscape(label), M = xmlEscape(message);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="20" role="img" aria-label="' + L + ': ' + M + '">' +
    '<title>' + L + ': ' + M + '</title>' +
    '<clipPath id="r"><rect width="' + w + '" height="20" rx="3"/></clipPath>' +
    '<g clip-path="url(#r)"><rect width="' + lw + '" height="20" fill="#555"/>' +
    '<rect x="' + lw + '" width="' + mw + '" height="20" fill="' + color + '"/></g>' +
    '<g fill="#fff" text-anchor="middle" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11">' +
    '<text x="' + (lw / 2) + '" y="14">' + L + '</text>' +
    '<text x="' + (lw + mw / 2) + '" y="14">' + M + '</text></g></svg>';
}

function badgeFromResult(result) {
  if (result && result.online) {
    const p = result.players || {};
    const msg = (p.max != null) ? (p.online || 0) + "/" + p.max : "online";
    return { message: msg, color: "#2ea44f" };
  }
  return { message: "offline", color: "#d73a49" };
}

async function handleBadge(req, res, url) {
  metrics.totalRequests++;
  const q = url.searchParams;
  const send = (label, message, color, maxAge) => {
    const svg = renderBadge(label, message, color);
    res.writeHead(200, Object.assign({
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Length": Buffer.byteLength(svg),
      "Cache-Control": "public, max-age=" + maxAge,
      "X-Content-Type-Options": "nosniff"
    }, corsHeaders()));
    res.end(svg);
  };

  const hc = validateHost(q.get("host"));
  if (!hc.ok) return send("minecraft", "invalid host", "#9ca3af", 60);
  const hp = splitHostPort(hc.value);
  const hc2 = validateHost(hp.host);
  if (!hc2.ok) return send("minecraft", "invalid host", "#9ca3af", 60);
  const host = hc2.value;

  const edRaw = String(q.get("edition") || "auto").toLowerCase();
  const edition = ["java", "bedrock", "auto"].includes(edRaw) ? edRaw : "auto";
  const pc = validatePort(q.get("port") || hp.port);
  if (!pc.ok) return send("minecraft", "invalid port", "#9ca3af", 60);
  const port = pc.value;
  if (isPrivateHost(host)) return send("minecraft", isIPv6Host(host) ? "no ipv6" : "blocked", "#9ca3af", 60);

  const label = (q.get("label") || host).replace(/[^\p{L}\p{N} ._:@-]/gu, "").slice(0, 32) || host;
  const key = makeCacheKey(host, port, edition, null);
  const timeout = clampTimeout(q.get("timeout"));
  const runner = () => edition === "java"    ? checkJava(host, port, timeout)
                     : edition === "bedrock" ? checkBedrock(host, port, timeout)
                     :                         autoDetect(host, port, timeout, null);
  let result;
  try {
    result = (await cachedCheck(key, runner, false)).value;
  } catch (e) {
    if (e && e.code === "BUSY") return send(label, "busy", "#9ca3af", 5);
    metrics.errors++;
    return send(label, "error", "#9ca3af", 30);
  }
  const b = badgeFromResult(result);
  send(label, b.message, b.color, Math.max(15, Math.round(CACHE_TTL / 1000)));
}

// =====================================================================
// /api/status/batch
// =====================================================================
async function handleBatch(req, res, url) {
  metrics.batchRequests++;
  metrics.totalRequests++;

  const raw = url.searchParams.get("hosts");
  if (!raw) {
    return sendJson(res, 400, { success: false, error: "hosts query parameter is required" });
  }

  const parts = raw.split(",").map(s => s.trim()).filter(Boolean);
  if (!parts.length) {
    return sendJson(res, 400, { success: false, error: "hosts list is empty" });
  }
  if (parts.length > BATCH_MAX_HOSTS) {
    return sendJson(res, 400, { success: false, error: "too many hosts (max " + BATCH_MAX_HOSTS + ")" });
  }

  const edition = (url.searchParams.get("edition") || "auto").toLowerCase().trim();
  if (!EDITIONS.includes(edition)) {
    return sendJson(res, 400, { success: false, error: "edition must be one of: " + EDITIONS.join(", ") });
  }
  const timeout = clampTimeout(url.searchParams.get("timeout"));

  // هر هاست اضافه در batch هم یک واحد از rate limit مصرف می‌کند (جلوگیری از تقویت)
  if (parts.length > 1) {
    const ip = getClientIp(req);
    for (let k = 1; k < parts.length; k++) {
      const rl = rateLimit(ip);
      if (!rl.allowed) {
        metrics.rateLimited++;
        res.setHeader("Retry-After", String(rl.retryAfter));
        return sendJson(res, 429, { success: false, error: "Too many requests. Try again later.", retry_after: rl.retryAfter });
      }
    }
  }
  metrics.byEdition[edition]++;

  const items = parts.map(spec => {
    const idx = spec.lastIndexOf(":");
    let hostPart = spec, portPart = null;
    if (idx > -1 && idx === spec.indexOf(":") && /^\d+$/.test(spec.slice(idx + 1))) {
      hostPart = spec.slice(0, idx);
      portPart = Number(spec.slice(idx + 1));
    }
    return { host: toAsciiHost(hostPart), port: portPart };
  });

  const results = await Promise.all(items.map(async (item) => {
    const hc = validateHost(item.host);
    if (!hc.ok) return { success: false, host: item.host, error: hc.error };
    const pc = validatePort(item.port);
    if (!pc.ok) return { success: false, host: hc.value, port: item.port, error: pc.error };

    try {
      const key = makeCacheKey(hc.value, pc.value, edition, null);
      const p = pc.value;
      const runner = () => {
        if (edition === "auto")    return autoDetect(hc.value, p, timeout, null);
        if (edition === "java")    return checkJava(hc.value, p, timeout);
        if (edition === "bedrock") return checkBedrock(hc.value, p, timeout);
        return checkBoth(hc.value, p, timeout);
      };
      const { value, state } = await cachedCheck(key, runner, false);
      return (state === "HIT" || state === "THROTTLE") ? Object.assign({}, value, { cached: true }) : value;
    } catch (e) {
      if (e && e.code === "BUSY") return { success: false, host: hc.value, error: "BUSY" };
      return { success: false, host: hc.value, error: "CHECK_FAILED" };
    }
  }));

  sendJson(res, 200, {
    success: true,
    count: results.length,
    edition,
    results
  });
}

// =====================================================================
// /api/dns
// =====================================================================
async function handleDns(req, res, url) {
  metrics.dnsRequests++;
  metrics.totalRequests++;

  const hostRaw = url.searchParams.get("host");
  const hostCheck = validateHost(hostRaw);
  if (!hostCheck.ok) return sendJson(res, 400, { success: false, error: hostCheck.error });
  const host = splitHostPort(hostCheck.value).host;
  if (isPrivateHost(host)) {
    return sendJson(res, 400, {
      success: false,
      error: blockMessage(host),
      code: blockCode(host)
    });
  }

  const out = { success: true, host, srv: null, a: [], errors: {} };

  try {
    const records = await safeResolveSrv("_minecraft._tcp." + host);
    out.srv = records.map(r => ({
      priority: r.priority, weight: r.weight,
      port: r.port, target: r.name.replace(/\.$/, "")
    }));
  } catch (e) { out.errors.srv = e.code || e.message; }

  try { out.a = await safeResolve4(host); }
  catch (e) { out.errors.a = e.code || e.message; }

  if (out.srv && out.srv.length && !out.a.length) {
    out.srv.sort((a,b) => (a.priority - b.priority) || (b.weight - a.weight));
    const srvTarget = out.srv[0].target;
    try { out.srv_target_a = await safeResolve4(srvTarget); }
    catch (e) { out.errors.srv_target_a = e.code || e.message; }
  }

  if (out.srv && out.srv.length) {
    out.srv.sort((a,b) => (a.priority - b.priority) || (b.weight - a.weight));
    out.best_srv = out.srv[0];
  }

  sendJson(res, 200, out);
}

// =====================================================================
// /api/metrics
// =====================================================================
function handleMetrics(req, res) {
  metrics.totalRequests++;
  const totalLookups = metrics.cacheHits + metrics.cacheMisses;
  sendJson(res, 200, {
    success: true,
    version: VERSION,
    uptime_seconds: Math.floor(process.uptime()),
    started_at: new Date(metrics.startedAt).toISOString(),
    requests: {
      total: metrics.totalRequests,
      status: metrics.statusRequests,
      batch: metrics.batchRequests,
      dns: metrics.dnsRequests,
      rate_limited: metrics.rateLimited,
      errors: metrics.errors
    },
    by_edition: Object.assign({}, metrics.byEdition),
    load: {
      active_checks: activeChecks,
      max_concurrent_checks: MAX_CONCURRENT_CHECKS,
      busy_rejected: metrics.busyRejected
    },
    cache: {
      size: cache.size,
      max: CACHE_MAX,
      bytes: cacheBytes,
      max_bytes: CACHE_MAX_BYTES,
      ttl_ms: CACHE_TTL,
      hits: metrics.cacheHits,
      misses: metrics.cacheMisses,
      coalesced: metrics.coalesced,
      refresh_throttled: metrics.refreshThrottled,
      refresh_min_ms: REFRESH_MIN_MS,
      hit_ratio: totalLookups > 0 ? Number((metrics.cacheHits / totalLookups).toFixed(4)) : 0,
      srv_size: srvCache.size,
      srv_max: SRV_CACHE_MAX,
      srv_ttl_ms: SRV_TTL
    },
    rate_limiter: {
      bucket_count: buckets.size,
      bucket_max: RATE_MAX_BUCKETS,
      window_ms: RATE_WINDOW,
      max_per_window: RATE_MAX
    }
  });
}

// =====================================================================
// HTTP server
// =====================================================================
const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") return sendPreflight(res);
    if (rejectIfBodyTooLarge(req, res)) return;

    // مرورگرها خودکار /favicon.ico می‌خواهند؛ بی‌صدا ۲۰۴ (آیکون اصلی inline در صفحه است)
    if (req.url === "/favicon.ico") {
      res.writeHead(204, { "Cache-Control": "public, max-age=86400" });
      return res.end();
    }

    // لوگو/آیکون/تصویر اشتراک‌گذاری/manifest/robots: ارزان و بدون rate-limit
    if (req.method === "GET" || req.method === "HEAD") {
      const assetPath = String(req.url).split("?")[0];
      const asset = getAssets()[assetPath] || PUBLIC_FILES[assetPath];
      if (asset) {
        res.writeHead(200, {
          "Content-Type": asset.type,
          "Content-Length": asset.body.length,
          "Cache-Control": "public, max-age=86400",
          "X-Content-Type-Options": "nosniff"
        });
        return res.end(req.method === "HEAD" ? undefined : asset.body);
      }
    }

    const ip = getClientIp(req);
    const rl = rateLimit(ip);
    if (!rl.allowed) {
      metrics.rateLimited++;
      res.setHeader("Retry-After", String(rl.retryAfter));
      return sendJson(res, 429, {
        success: false,
        error: "Too many requests. Try again later.",
        retry_after: rl.retryAfter
      });
    }

    const isHead = req.method === "HEAD";
    if (req.method !== "GET" && !isHead) {
      return sendJson(res, 405, { success: false, error: "Method not allowed" });
    }

    const url = new URL(req.url, "http://localhost");
    let path = url.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.replace(/\/+$/, "") || "/";

    // HEAD فقط برای صفحه‌ی اصلی و health (مانیتورهایی مثل UptimeRobot)
    if (isHead && path !== "/" && path !== "/index.html" && path !== "/api/health") {
      return sendJson(res, 405, { success: false, error: "Method not allowed" });
    }

    if (path === "/" || path === "/index.html") return sendHtml(res, LANDING_HTML ? LANDING_HTML.replace(/__ORIGIN__/g, originFor(req)) : NO_PAGE_HTML);

    if (path === "/api/health") {
      return sendJson(res, 200, {
        success: true, status: "ok",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
        version: VERSION,
        cache_size: cache.size,
        srv_cache_size: srvCache.size,
        cache_ttl_ms: CACHE_TTL
      });
    }

    if (path === "/api/metrics")          return handleMetrics(req, res);
    if (path === "/api/dns")              return handleDns(req, res, url);
    if (path === "/api/badge")            return handleBadge(req, res, url);
    if (path === "/api/status/batch")     return handleBatch(req, res, url);
    if (path === "/api/status")           return handleStatus(req, res, url, null);
    if (path === "/api/status/java")      return handleStatus(req, res, url, "java");
    if (path === "/api/status/bedrock")   return handleStatus(req, res, url, "bedrock");
    if (path === "/api/status/both")      return handleStatus(req, res, url, "both");

    return sendJson(res, 404, { success: false, error: "Not found" });
  } catch (err) {
    metrics.errors++;
    try { return sendJson(res, 500, { success: false, error: "Internal server error" }); }
    catch (_) { try { res.destroy(); } catch (__) {} }
  }
});

// پشت پروکسی‌هایی مثل Render، keepAlive پیش‌فرض Node (۵ ثانیه) باعث 502 پراکنده می‌شود
server.keepAliveTimeout = 65 * 1000;
server.headersTimeout   = 66 * 1000;

server.on("connection", (socket) => { try { socket.setNoDelay(true); } catch(_) {} });

// =====================================================================
// Process-level error handling + graceful shutdown
// =====================================================================
let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("\n[" + signal + "] Shutting down...");
  server.close(() => { console.log("HTTP server closed."); process.exit(0); });
  try { server.closeIdleConnections && server.closeIdleConnections(); } catch (_) {}
  setTimeout(() => process.exit(1), 8000).unref();
}

process.on("uncaughtException", (e) => {
  try { console.error("[uncaughtException]", e && e.stack ? e.stack : e); } catch (_) {}
  shutdown("uncaughtException");
});
process.on("unhandledRejection", (e) => {
  try { console.error("[unhandledRejection]", e); } catch (_) {}
});

process.on("SIGINT",  () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

server.listen(PORT, BIND, () => {
  console.log("");
  console.log("==============================================");
  console.log("  ⛏  CraftStatus  v" + VERSION);
  console.log("  Minecraft Java (TCP+SRV) + Bedrock (RakNet)");
  console.log("  Editions: AUTO | JAVA | BEDROCK | BOTH");
  console.log("  Sparkline: line/area/bars · smooth · grid · hover");
  console.log("  Live: 1s → 3600s custom · countdown · pulse");
  console.log("  Theme: dark · light (full override)");
  console.log("==============================================");
  console.log("  DNS    : " + DNS_MODE);
  console.log("  Local  : http://127.0.0.1:" + PORT);
  console.log("  Status : http://127.0.0.1:" + PORT + "/api/status?host=...&edition=auto");
  console.log("  Both   : http://127.0.0.1:" + PORT + "/api/status?host=...&edition=both");
  console.log("  Batch  : http://127.0.0.1:" + PORT + "/api/status/batch?hosts=...");
  console.log("  DNS    : http://127.0.0.1:" + PORT + "/api/dns?host=...");
  console.log("  Metrics: http://127.0.0.1:" + PORT + "/api/metrics");
  console.log("  Health : http://127.0.0.1:" + PORT + "/api/health");
  console.log("==============================================");
  console.log("");
});

server.on("error", (err) => {
  console.error("Server error:", err && err.message ? err.message : err);
});
