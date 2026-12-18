"use strict";
var $ = function(id){ return document.getElementById(id); };
var RECENT_KEY = "mcst_recent_v6";
var RECENT_MAX = 6;
var PING_KEY = "mcst_pings_v1";
var PING_MAX = 180;
var SPARK_KEY = "mcst_spark_v1";

var OBF_RUNES = ["█","▓","▒","░","◼","◻"];
var obfCache = new Map();

var ERR_HINTS = {
  PRIVATE_ADDRESS: "این آدرس داخلی/رزرو است و به دلیل امنیت بلاک شده.",
  IPV6_NOT_ALLOWED: "آدرس IPv6 پشتیبانی نمی‌شود؛ IPv4 یا دامنه‌ای با رکورد A وارد کنید.",
  DNS_LOOKUP_FAILED: "دامنه پیدا نشد (یا فقط رکورد IPv6 دارد). املای آدرس را بررسی کنید.",
  DNS_TIMEOUT: "پاسخ DNS به‌موقع نرسید؛ دوباره تلاش کنید.",
  CONNECTION_FAILED: "اتصال برقرار نشد؛ سرور خاموش است یا پورت اشتباه/بسته است.",
  CONNECTION_CLOSED: "سرور اتصال را بدون پاسخ بست.",
  TIMEOUT: "سرور در مهلت مقرر پاسخ نداد.",
  NO_EDITION_ONLINE: "هیچ‌کدام از Java و Bedrock آنلاین نبودند."
};
function errHint(code){
  return ERR_HINTS[code] || "پاسخی از سرور دریافت نشد یا آدرس اشتباه است.";
}
function escapeHtml(v){
  return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
}

var MC_COLORS = {
  "0":"#000000","1":"#0000AA","2":"#00AA00","3":"#00AAAA",
  "4":"#AA0000","5":"#AA00AA","6":"#FFAA00","7":"#AAAAAA",
  "8":"#555555","9":"#5555FF","a":"#55FF55","b":"#55FFFF",
  "c":"#FF5555","d":"#FF55FF","e":"#FFFF55","f":"#FFFFFF"
};
var MC_ADJUST = {
  "0":"#888888","1":"#5c8cff","2":"#44cc44","3":"#44dddd",
  "4":"#ff5555","5":"#dd66ff","6":"#ffcc44","8":"#aaaaaa","9":"#7777ff"
};

function adjustColor(hex){
  for(var k in MC_COLORS){
    if(MC_COLORS[k].toLowerCase() === hex.toLowerCase()){
      return MC_ADJUST[k] || hex;
    }
  }
  return hex;
}

function hex2rgb(h){
  var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
  return m ? {r:parseInt(m[1],16),g:parseInt(m[2],16),b:parseInt(m[3],16)} : null;
}

function renderGradient(text, h1, h2){
  var c1 = hex2rgb(h1), c2 = hex2rgb(h2);
  if(!c1 || !c2) return escapeHtml(text);
  var out = "", len = text.length;
  for(var i = 0; i < len; i++){
    var t = len > 1 ? i / (len - 1) : 0;
    var r = Math.round(c1.r + (c2.r - c1.r) * t);
    var g = Math.round(c1.g + (c2.g - c1.g) * t);
    var b = Math.round(c1.b + (c2.b - c1.b) * t);
    out += '<span style="color:rgb('+r+','+g+','+b+')">' + escapeHtml(text[i]) + '</span>';
  }
  return out;
}

function renderStyleCodes(str){
  var parts = str.split(/(\u00A7(?:#[0-9a-fA-F]{6}|[0-9a-fk-orA-FK-OR]))/);
  var out = "";
  var color = null, bold = false, italic = false,
      underline = false, strike = false, obf = false;

  for(var i = 0; i < parts.length; i++){
    var part = parts[i];
    if(!part) continue;

    if(part.length >= 2 && part.charCodeAt(0) === 0xA7){
      var body = part.slice(1);
      if(body.charAt(0) === "#" && body.length === 7){
        color = body; bold = italic = underline = strike = obf = false;
        continue;
      }
      var c = body.charAt(0).toLowerCase();
      if(MC_COLORS[c]){
        color = adjustColor(MC_COLORS[c]);
        bold = italic = underline = strike = obf = false;
        continue;
      }
      if(c === "l"){ bold = true; continue; }
      if(c === "o"){ italic = true; continue; }
      if(c === "n"){ underline = true; continue; }
      if(c === "m"){ strike = true; continue; }
      if(c === "k"){ obf = true; continue; }
      if(c === "r"){ color = null; bold = italic = underline = strike = obf = false; continue; }
      continue;
    }

    var text = part;
    if(obf){
      var key = text;
      var cached = obfCache.get(key);
      if(!cached){
        cached = text.replace(/[^\s]/g, function(){
          return OBF_RUNES[Math.floor(Math.random()*OBF_RUNES.length)];
        });
        if(obfCache.size > 500) obfCache.clear();
        obfCache.set(key, cached);
      }
      text = cached;
    }

    var safe = escapeHtml(text);
    var st = "";
    if(color)     st += "color:" + color + ";";
    if(bold)      st += "font-weight:900;";
    if(italic)    st += "font-style:italic;";
    if(underline && strike) st += "text-decoration:underline line-through;";
    else if(underline) st += "text-decoration:underline;";
    else if(strike)    st += "text-decoration:line-through;";
    out += st ? '<span style="'+st+'">'+safe+'</span>' : safe;
  }
  return out;
}

function renderMOTD(raw){
  if(raw == null) return "";
  var str = String(raw);
  if(!str) return "";

  str = str.replace(/&x((?:&[0-9a-fA-F]){6})/gi, function(_, h){
    return "\u00A7#" + h.replace(/&/g, "");
  });
  str = str.replace(/\u00A7x((?:\u00A7[0-9a-fA-F]){6})/g, function(_, h){
    return "\u00A7#" + h.replace(/\u00A7/g, "");
  });
  str = str.replace(/&([0-9a-fk-orA-FK-OR])/g, "\u00A7$1");

  // سرورها برای وسط‌چین کردن در کلاینت ماینکرفت از space اول/آخر خط استفاده می‌کنند؛
  // اینجا با text-align:center وسط‌چین می‌شود، پس این فاصله‌ها را (بدون حذف کدهای رنگ) حذف می‌کنیم.
  var codeRun = "(?:\\s|\u00A7[0-9a-fk-orA-FK-OR]|\u00A7#[0-9a-fA-F]{6})+";
  var lead = new RegExp("^" + codeRun), trail = new RegExp(codeRun + "$");
  var stripWs = function(m){ return m.replace(/\s+/g, ""); };
  str = str.split("\n").map(function(line){
    return line.replace(lead, stripWs).replace(trail, stripWs);
  }).join("\n");

  var gp = /%gradient(?:#([0-9a-fA-F]{6}))?(?:#([0-9a-fA-F]{6}))?%(.*?)(?:%gradient%|$)/g;
  var out = "", last = 0, m;
  while((m = gp.exec(str)) !== null){
    if(m.index > last) out += renderStyleCodes(str.slice(last, m.index));
    out += renderGradient(m[3], m[1], m[2]);
    last = gp.lastIndex;
  }
  if(last < str.length) out += renderStyleCodes(str.slice(last));
  return out;
}

var tTimer;
function toast(msg){
  var t = $("toast");
  t.textContent = msg; t.classList.add("on");
  clearTimeout(tTimer);
  tTimer = setTimeout(function(){ t.classList.remove("on"); }, 1800);
}

function copy(text){
  if(!text) return;
  var done = function(){ toast("کپی شد ✓"); };
  if(navigator.clipboard && window.isSecureContext){
    navigator.clipboard.writeText(text).then(done).catch(function(){ fallbackCopy(text, done); });
  } else { fallbackCopy(text, done); }
}
function fallbackCopy(text, cb){
  var ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); cb && cb(); } catch(_) {}
  document.body.removeChild(ta);
}

// ============ THEME ============
var THEME_KEY = "mcst_theme_v1";
function applyTheme(theme){
  document.documentElement.setAttribute("data-theme", theme);
  var btn = $("themeBtn");
  if(btn) btn.textContent = theme === "light" ? "☀️" : "🌙";
  var meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.setAttribute("content", theme === "light" ? "#eef1f5" : "#0f0f0f");
}
(function initTheme(){
  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch(_){}
  if(saved !== "light" && saved !== "dark"){
    saved = "dark";
    try { if(window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) saved = "light"; } catch(_){}
  }
  applyTheme(saved);
})();

// ============ SPARK PREFERENCES ============
function loadSparkPrefs(){
  var prefs = { mode: "line", smooth: false, grid: true, window: 30 };
  try {
    var raw = JSON.parse(localStorage.getItem(SPARK_KEY) || "null");
    if(raw && typeof raw === "object"){
      if(["line","area","bars"].indexOf(raw.mode) !== -1) prefs.mode = raw.mode;
      prefs.smooth = !!raw.smooth;
      prefs.grid = !!raw.grid;
      if([15,30,60,120,180].indexOf(raw.window) !== -1) prefs.window = raw.window;
    }
  } catch(_){}
  return prefs;
}
function saveSparkPrefs(p){
  try { localStorage.setItem(SPARK_KEY, JSON.stringify(p)); } catch(_){}
}
var sparkPrefs = loadSparkPrefs();

// ============ PING HISTORY ============
function pingKey(host, port, edition){
  return (host||"").toLowerCase() + "|" + (port||"auto") + "|" + (edition||"auto");
}
function loadPings(){
  try { return JSON.parse(localStorage.getItem(PING_KEY) || "{}"); }
  catch(_){ return {}; }
}
function savePings(obj){
  try { localStorage.setItem(PING_KEY, JSON.stringify(obj)); } catch(_){}
}
function pushPing(host, port, edition, ping){
  if(ping == null || !isFinite(ping)) return;
  var key = pingKey(host, port, edition);
  var all = loadPings();
  var arr = Array.isArray(all[key]) ? all[key] : [];
  arr.push({ t: Date.now(), v: Math.round(ping) });
  if(arr.length > PING_MAX) arr = arr.slice(arr.length - PING_MAX);
  all[key] = arr;
  savePings(all);
}
function getPings(host, port, edition, max){
  var all = loadPings();
  var arr = all[pingKey(host, port, edition)];
  if(!Array.isArray(arr)) return [];
  if(max && arr.length > max) return arr.slice(arr.length - max);
  return arr;
}

// ============ SPARKLINE ============
function fmtTime(ms){
  var d = new Date(ms);
  var hh = String(d.getHours()).padStart(2, "0");
  var mm = String(d.getMinutes()).padStart(2, "0");
  var ss = String(d.getSeconds()).padStart(2, "0");
  return hh + ":" + mm + ":" + ss;
}

function downsamplePings(arr){
  var MAX_POINTS = 40;
  if(arr.length <= MAX_POINTS) return arr;
  var step = arr.length / MAX_POINTS;
  var sampled = [];
  for(var s = 0; s < MAX_POINTS; s++){
    var startIdx = Math.floor(s * step);
    var endIdx = Math.max(startIdx + 1, Math.min(arr.length, Math.floor((s + 1) * step)));
    var sum = 0, cnt = 0;
    for(var k = startIdx; k < endIdx; k++){ sum += arr[k].v; cnt++; }
    var avgBucket = cnt > 0 ? Math.round(sum / cnt) : 0;
    var midIdx = Math.min(arr.length - 1, Math.floor((startIdx + endIdx) / 2));
    sampled.push({ t: arr[midIdx].t, v: avgBucket });
  }
  return sampled;
}

function renderSparkline(host, port, edition, currentPing, flash){
  var p = sparkPrefs;
  var arr = getPings(host, port, edition, p.window);
  var wrapCls = "spark-wrap" + (flash ? " flash" : "");
  var wrapAttrs = ' data-host="'+escapeHtml(host)+'" data-port="'+escapeHtml(port==null?"":port)+'" data-ed="'+escapeHtml(edition)+'"';

  var toolbar =
    '<div class="spark-controls">' +
      '<button class="spark-btn'+(p.mode==="line"?" on":"")+'" data-spark="mode" data-value="line">LINE</button>' +
      '<button class="spark-btn'+(p.mode==="area"?" on":"")+'" data-spark="mode" data-value="area">AREA</button>' +
      '<button class="spark-btn'+(p.mode==="bars"?" on":"")+'" data-spark="mode" data-value="bars">BARS</button>' +
      '<button class="spark-btn'+(p.smooth?" on":"")+'" data-spark="toggle" data-key="smooth" title="نرم">∿</button>' +
      '<button class="spark-btn'+(p.grid?" on":"")+'" data-spark="toggle" data-key="grid" title="شبکه">▦</button>' +
      '<button class="spark-btn" data-spark="window" title="تعداد نمونه">' + p.window + '</button>' +
    '</div>';

  if(!arr.length){
    return '<div class="'+wrapCls+'"'+wrapAttrs+'>' +
      '<div class="spark-head">' +
        '<span class="spark-title">📈 PING HISTORY</span>' +
        toolbar +
      '</div>' +
      '<div class="spark-empty">داده‌ای برای نمایش نیست — اولین چک را انجام بده</div>' +
      '</div>';
  }

  var sampled = downsamplePings(arr);

  var values = sampled.map(function(x){ return x.v; });
  var min = Math.min.apply(null, values);
  var max = Math.max.apply(null, values);
  var avg = values.reduce(function(a,b){ return a+b; }, 0) / values.length;
  var last = values[values.length - 1];

  var realMax = max;   // مقدار واقعی برای نمایش؛ max فقط برای مقیاس محور تغییر می‌کند
  if(max === min){ max = min + 10; }
  var pad = (max - min) * 0.25 || 5;
  var lo = Math.max(0, min - pad);
  var hi = max + pad;

  var W = 320, H = 80, P = 10;
  var innerH = H - 2 * P;
  var stepX = values.length > 1 ? (W - 2*P) / (values.length - 1) : 0;

  function xAt(i){ return P + i * stepX; }
  function yAt(v){
    var t = (v - lo) / (hi - lo);
    return (H - P) - t * innerH;
  }

  // Build path
  var pathD = "";
  if(p.smooth && values.length > 2){
    pathD = "M" + xAt(0).toFixed(2) + " " + yAt(values[0]).toFixed(2);
    for(var i = 0; i < values.length - 1; i++){
      var x0 = xAt(i),     y0 = yAt(values[i]);
      var x1 = xAt(i + 1), y1 = yAt(values[i + 1]);
      var cx = (x0 + x1) / 2;
      pathD += " C" + cx.toFixed(2) + " " + y0.toFixed(2) +
               ", " + cx.toFixed(2) + " " + y1.toFixed(2) +
               ", " + x1.toFixed(2) + " " + y1.toFixed(2);
    }
  } else {
    for(var j = 0; j < values.length; j++){
      pathD += (j === 0 ? "M" : " L") + xAt(j).toFixed(2) + " " + yAt(values[j]).toFixed(2);
    }
  }

  var areaD = pathD + " L" + xAt(values.length - 1).toFixed(2) + " " + (H - P) +
              " L" + xAt(0).toFixed(2) + " " + (H - P) + " Z";

  var curCls = last < 80 ? "good" : last < 200 ? "warn" : "bad";
  var curColor = curCls === "good" ? "var(--accent)" :
                 curCls === "warn" ? "var(--warn)" :
                 "var(--danger)";

  // Grid
  var gridSvg = "";
  if(p.grid){
    var levels = [0.25, 0.5, 0.75];
    for(var gi = 0; gi < levels.length; gi++){
      var yg = P + innerH * levels[gi];
      gridSvg += '<line x1="'+P+'" y1="'+yg.toFixed(2)+'" x2="'+(W-P)+'" y2="'+yg.toFixed(2)+'" class="spark-grid-line"/>';
    }
  }

  // Average line
  var avgY = yAt(avg);
  gridSvg += '<line x1="'+P+'" y1="'+avgY.toFixed(2)+'" x2="'+(W-P)+'" y2="'+avgY.toFixed(2)+
    '" stroke="var(--accent-2)" stroke-width="1" stroke-dasharray="4 3" opacity=".6"/>';

  // Chart
  var gradId = "spkGrad_" + Math.random().toString(36).slice(2, 9);
  var chart = "";
  if(p.mode === "bars"){
    var barW = values.length > 0 ? Math.max(2, (W - 2*P) / values.length - 1.5) : 4;
    for(var bi = 0; bi < values.length; bi++){
      var xb = xAt(bi) - barW / 2;
      var yb = yAt(values[bi]);
      var hb = (H - P) - yb;
      var col = values[bi] < 80 ? "var(--accent)" : values[bi] < 200 ? "var(--warn)" : "var(--danger)";
      chart += '<rect x="'+xb.toFixed(2)+'" y="'+yb.toFixed(2)+
               '" width="'+barW.toFixed(2)+'" height="'+hb.toFixed(2)+
               '" rx="1" fill="'+col+'" opacity="0.85"/>';
    }
  } else if(p.mode === "area"){
    chart =
      '<defs>' +
        '<linearGradient id="'+gradId+'" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="currentColor" stop-opacity="0.5"/>' +
          '<stop offset="100%" stop-color="currentColor" stop-opacity="0.05"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<path d="'+areaD+'" fill="url(#'+gradId+')"/>' +
      '<path d="'+pathD+'" fill="none" stroke="currentColor" stroke-width="2.2" ' +
        'stroke-linejoin="round" stroke-linecap="round"/>';
  } else {
    chart =
      '<path d="'+pathD+'" fill="none" stroke="currentColor" stroke-width="2.2" ' +
        'stroke-linejoin="round" stroke-linecap="round"/>';
  }

  // Dots on key points
  var dots = "";
  if(p.mode !== "bars"){
    var peaks = [];
    for(var pi = 0; pi < values.length; pi++) peaks.push({ i: pi, v: values[pi] });
    peaks.sort(function(a,b){ return b.v - a.v; });
    var topPeaks = peaks.slice(0, Math.min(2, peaks.length));
    var botPeaks = peaks.slice(-Math.min(2, peaks.length));

    var marked = {};
    for(var mi = 0; mi < topPeaks.length; mi++) marked[topPeaks[mi].i] = "high";
    for(var ni = 0; ni < botPeaks.length; ni++) marked[botPeaks[ni].i] = "low";
    marked[values.length - 1] = "last";

    for(var key in marked){
      var ki = parseInt(key, 10);
      var kind = marked[key];
      var kr = kind === "last" ? 3.2 : 2.4;
      var kop = kind === "last" ? 1 : 0.7;
      var kfill = kind === "last" ? "currentColor" :
                  kind === "high" ? "var(--danger)" : "var(--accent)";
      dots += '<circle cx="'+xAt(ki).toFixed(2)+'" cy="'+yAt(values[ki]).toFixed(2)+
              '" r="'+kr+'" fill="'+kfill+'" opacity="'+kop+'"/>';
    }
  }

  var firstT = sampled[0] && sampled[0].t ? fmtTime(sampled[0].t) : "—";
  var lastT  = sampled[sampled.length-1] && sampled[sampled.length-1].t ? fmtTime(sampled[sampled.length-1].t) : "—";

  var stats =
    '<div class="spark-stats">' +
      '<span class="spark-stat good"><span class="k">min</span><span class="v">'+min+'ms</span></span>' +
      '<span class="spark-stat avg"><span class="k">avg</span><span class="v">'+Math.round(avg)+'ms</span></span>' +
      '<span class="spark-stat warn"><span class="k">max</span><span class="v">'+realMax+'ms</span></span>' +
      '<span class="spark-stat"><span class="k">now</span><span class="v" style="color:'+curColor+'">'+last+'ms</span></span>' +
      '<span class="spark-stat"><span class="k">n</span><span class="v">'+arr.length+'</span></span>' +
    '</div>';

  var chartBlock =
    '<div class="spark-chart" data-spark-chart="1" data-host="'+escapeHtml(host)+'" data-port="'+escapeHtml(port||"")+'" data-ed="'+escapeHtml(edition)+'">' +
      '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="color:'+curColor+'" data-spark-svg="1">' +
        gridSvg +
        chart +
        dots +
      '</svg>' +
      '<div class="spark-tooltip" id="sparkTip"></div>' +
    '</div>';

  var legend =
    '<div class="spark-legend">' +
      '<span>' + firstT + ' → ' + lastT + '</span>' +
      '<span class="dots">' +
        '<span class="leg"><span class="dot-l good"></span> &lt;80</span>' +
        '<span class="leg"><span class="dot-l avg"></span> avg</span>' +
        '<span class="leg"><span class="dot-l bad"></span> &gt;200</span>' +
      '</span>' +
      '<span>' + Math.round(lo) + '–' + Math.round(hi) + 'ms</span>' +
    '</div>';

  return '<div class="'+wrapCls+'"'+wrapAttrs+'>' +
    '<div class="spark-head">' +
      '<span class="spark-title">📈 PING HISTORY <span class="count">'+arr.length+'</span></span>' +
      toolbar +
    '</div>' +
    stats +
    chartBlock +
    legend +
    '</div>';
}

// ============ SPARK TOOLTIP ============
document.addEventListener("mousemove", function(e){
  var chart = e.target.closest("[data-spark-chart]");
  if(!chart){ hideSparkTooltip(); return; }
  handleSparkHover(chart, e.clientX, e.clientY);
});
document.addEventListener("touchmove", function(e){
  var chart = e.target.closest("[data-spark-chart]");
  if(!chart){ hideSparkTooltip(); return; }
  var t = e.touches && e.touches[0];
  if(!t) return;
  handleSparkHover(chart, t.clientX, t.clientY);
}, { passive: true });
document.addEventListener("mouseleave", hideSparkTooltip);
document.addEventListener("touchend", hideSparkTooltip);

function hideSparkTooltip(){
  var tip = $("sparkTip");
  if(tip) tip.classList.remove("on");
}

function handleSparkHover(chartEl, clientX, clientY){
  var host = chartEl.getAttribute("data-host");
  var port = chartEl.getAttribute("data-port");
  var ed = chartEl.getAttribute("data-ed");
  var arr = downsamplePings(getPings(host, port, ed, sparkPrefs.window));
  if(!arr.length) return;

  var svg = chartEl.querySelector("svg");
  var tip = chartEl.querySelector(".spark-tooltip");
  if(!svg || !tip) return;

  var rect = svg.getBoundingClientRect();
  var relX = clientX - rect.left;
  var ratio = Math.max(0, Math.min(1, relX / rect.width));

  var idx = Math.round(ratio * (arr.length - 1));
  idx = Math.max(0, Math.min(arr.length - 1, idx));
  var sample = arr[idx];
  if(!sample) return;

  var pctX = arr.length > 1 ? idx / (arr.length - 1) : 0.5;

  tip.innerHTML =
    '<span class="t">#'+(idx + 1)+' · '+fmtTime(sample.t)+'</span>' +
    '<span class="v">'+sample.v+'ms</span>';
  tip.style.left = (pctX * 100) + "%";
  tip.style.top = "0";
  tip.classList.add("on");
}

// ============ LIVE ============
var LIVE_KEY = "mcst_live_v3";
var LIVE_INT_KEY = "mcst_live_int_v2";
var liveTimer = null;
var countdownTimer = null;
var liveEnabled = false;
var liveIntervalSec = 10;
var nextRefreshAt = 0;
var refreshInFlight = false;

function loadLivePrefs(){
  var en = "0", iv = "10";
  try {
    en = localStorage.getItem(LIVE_KEY) || "0";
    iv = localStorage.getItem(LIVE_INT_KEY) || "10";
  } catch(_){}
  liveEnabled = en === "1";
  var n = parseInt(iv, 10);
  liveIntervalSec = (n >= 1 && n <= 3600) ? n : 10;
}

function saveLivePrefs(){
  try {
    localStorage.setItem(LIVE_KEY, liveEnabled ? "1" : "0");
    localStorage.setItem(LIVE_INT_KEY, String(liveIntervalSec));
  } catch(_){}
}

function updateLiveLabel(){
  var lbl = $("liveLabel");
  if(!lbl) return;
  lbl.textContent = liveEnabled ? "LIVE ON" : "LIVE OFF";
}

function updateCountdown(){
  var el = $("nextRefresh");
  if(!el) return;
  if(!liveEnabled){
    el.style.display = "none";
    el.textContent = "";
    return;
  }
  el.style.display = "inline-block";
  var remain = Math.max(0, Math.ceil((nextRefreshAt - Date.now()) / 1000));
  if(remain <= 3) el.classList.add("counting");
  else el.classList.remove("counting");

  var txt;
  if(remain < 60) txt = remain + "s";
  else if(remain < 3600){
    var m = Math.floor(remain / 60);
    var s = remain % 60;
    txt = m + "m" + (s > 0 ? " " + s + "s" : "");
  } else {
    var h = Math.floor(remain / 3600);
    var m2 = Math.floor((remain % 3600) / 60);
    txt = h + "h" + (m2 > 0 ? " " + m2 + "m" : "");
  }
  el.textContent = "⟳ " + txt;
}

function startCountdown(){
  if(countdownTimer) clearInterval(countdownTimer);
  nextRefreshAt = Date.now() + liveIntervalSec * 1000;
  updateCountdown();
  countdownTimer = setInterval(updateCountdown, 200);
}

function stopCountdown(){
  if(countdownTimer){ clearInterval(countdownTimer); countdownTimer = null; }
  var el = $("nextRefresh");
  if(el){ el.style.display = "none"; }
}

function tickLive(){
  if(!$("out").querySelector(".live-indicator")){
    startCountdown();
    return;
  }
  if(refreshInFlight){
    return;
  }
  refreshInFlight = true;
  startCountdown();
  Promise.resolve(check(true)).then(function(){ refreshInFlight = false; })
                               .catch(function(){ refreshInFlight = false; });
}

function setLive(enabled){
  liveEnabled = enabled;
  saveLivePrefs();
  var btn = $("liveBtn");
  if(btn){
    if(enabled) btn.classList.add("on");
    else btn.classList.remove("on");
  }
  updateLiveLabel();
  if(liveTimer){ clearInterval(liveTimer); liveTimer = null; }
  if(enabled){
    startCountdown();
    liveTimer = setInterval(tickLive, liveIntervalSec * 1000);
  } else {
    stopCountdown();
  }
}

function setLiveInterval(sec){
  liveIntervalSec = sec;
  saveLivePrefs();
  if(liveEnabled){
    if(liveTimer){ clearInterval(liveTimer); liveTimer = null; }
    startCountdown();
    liveTimer = setInterval(tickLive, liveIntervalSec * 1000);
  } else {
    updateCountdown();
  }
}

function reflectIntervalInUI(){
  var sel = $("liveInterval");
  var cust = $("liveCustom");
  if(!sel || !cust) return;
  var presetVals = ["1","3","5","10","15","30","60","300"];
  if(presetVals.indexOf(String(liveIntervalSec)) !== -1){
    sel.value = String(liveIntervalSec);
    cust.style.display = "none";
    cust.value = "";
  } else {
    sel.value = "custom";
    cust.style.display = "inline-block";
    cust.value = String(liveIntervalSec);
  }
}

(function initLive(){
  loadLivePrefs();
  reflectIntervalInUI();
  var btn = $("liveBtn");
  if(btn && liveEnabled) btn.classList.add("on");
  updateLiveLabel();
  if(liveEnabled){
    startCountdown();
    liveTimer = setInterval(tickLive, liveIntervalSec * 1000);
  }
})();

// ============ RECENT ============
function loadRecent(){ try { return JSON.parse(localStorage.getItem(RECENT_KEY)||"[]"); } catch(_){ return []; } }
function saveRecent(l){ try { localStorage.setItem(RECENT_KEY, JSON.stringify(l.slice(0,RECENT_MAX))); } catch(_){} }

function pushRecent(h, p, chosenEd, detectedEd){
  var k = h+":"+(p||"auto")+":"+chosenEd;
  var l = loadRecent().filter(function(x){ return x.k !== k; });
  l.unshift({ k:k, h:h, p:p||"", e:chosenEd, d:detectedEd||chosenEd });
  saveRecent(l); renderRecent();
}

function renderRecent(){
  var l = loadRecent(), el = $("recent");
  if(!l.length){ el.innerHTML = ""; return; }
  el.innerHTML = l.map(function(x){
    var label = escapeHtml(x.h) + (x.p ? ":"+escapeHtml(x.p) : "");
    var tag = escapeHtml((x.e||"").toUpperCase());
    var tagCls = x.e === "both" ? "tag both" : "tag";
    var det = "";
    if(x.e === "auto" && x.d && x.d !== "auto"){
      det = '<span class="det">→'+escapeHtml(x.d.toUpperCase())+'</span>';
    }
    return '<button class="chip" data-h="'+escapeHtml(x.h)+'" data-p="'+escapeHtml(x.p)+'" data-e="'+escapeHtml(x.e)+'">'+
      '<span class="'+tagCls+'">'+tag+'</span>'+label+det+'</button>';
  }).join("");
}

function pingCls(ms){ if(ms==null) return ""; return ms < 80 ? "good" : ms < 200 ? "ok" : "bad"; }
function pingTxt(ms){ return ms == null ? "—" : ms + "ms"; }

function renderSample(sample){
  if(!Array.isArray(sample) || !sample.length) return "";
  var items = sample.slice(0, 20).map(function(p){
    var raw = (p && p.name) ? String(p.name) : "?";
    return '<span class="smp-item"><bdi>' + renderMOTD(raw) + '</bdi></span>';
  }).join("");
  return '<div class="smp">' +
    '<div class="smp-ttl">▸ نمونه بازیکنان ('+sample.length+')</div>' +
    '<div class="smp-list">'+items+'</div>' +
    '</div>';
}

function renderBothCard(edition, r){
  if(!r) return "";
  var title = edition.toUpperCase();
  var icon  = edition === "bedrock" ? "🟦" : "⛏";
  var cls   = r.online ? "on" : "off";
  var head, body;

  if(r.online){
    var p = r.players || {};
    var v = r.version;
    var ver = typeof v === "string" ? v : (v && v.name ? v.name : "—");
    var proto = (v && typeof v === "object") ? v.protocol : r.protocol;
    var motdHtml = renderMOTD(r.motd_raw || r.motd || "");

    head = '<span class="ed-ico">'+icon+'</span>' +
           '<span class="ed-name">'+title+'</span>' +
           '<span class="status-badge on"><span class="dt"></span>آنلاین</span>';

    body =
      '<div class="both-stat">' +
        '<span class="k">PLAYERS</span>' +
        '<span class="v big">'+escapeHtml(p.online||0)+'/'+escapeHtml(p.max||0)+'</span>' +
      '</div>' +
      '<div class="both-stat">' +
        '<span class="k">VERSION</span>' +
        '<span class="v">'+escapeHtml(ver)+'</span>' +
      '</div>' +
      '<div class="both-stat">' +
        '<span class="k">PING</span>' +
        '<span class="v">'+pingTxt(r.ping)+'</span>' +
      '</div>' +
      (motdHtml ? '<div class="both-motd"><bdi>'+motdHtml+'</bdi></div>' : '');
  } else {
    head = '<span class="ed-ico">'+icon+'</span>' +
           '<span class="ed-name">'+title+'</span>' +
           '<span class="status-badge off"><span class="dt"></span>آفلاین</span>';
    body = '<div class="both-err"><div>در دسترس نیست</div>' +
           (r.error ? '<div class="code">'+escapeHtml(r.error)+'</div>' : '') + '</div>';
  }

  return '<div class="both-card '+cls+'">' +
    '<div class="both-head">'+head+'</div>' +
    body +
  '</div>';
}

function render(data){
  var el = $("out");

  // === BOTH MODE ===
  if(data.edition === "both"){
    var anyOnline = !!data.online;
    var headLabel = anyOnline ? "حداقل یکی آنلاین" : "هر دو آفلاین";
    var cacheBadge = data.cached ? '<span class="cache-badge">⚡ cache</span>' : '';
    var liveInd = liveEnabled ? '<div class="live-indicator"><span class="dt"></span>LIVE</div>' : '';
    el.innerHTML =
      '<div class="srv">' +
        liveInd +
        '<div class="head">' +
          '<div class="badges">' +
            '<div class="status-badge '+(anyOnline?'on':'off')+'">' +
              '<span class="dt"></span>'+headLabel+
            '</div>' +
            cacheBadge +
          '</div>' +
        '</div>' +
        '<div class="both-grid">' +
          renderBothCard("java", data.java) +
          renderBothCard("bedrock", data.bedrock) +
        '</div>' +
        '<div class="actions">' +
          '<button class="primary" data-cv="'+escapeHtml(JSON.stringify(data,null,2))+'">📋 JSON</button>' +
          '<button data-refresh="1">🔄 بروزرسانی</button>' +
          '<button data-share="1">📤 اشتراک</button>' +
        '</div>' +
        '<details><summary>پاسخ JSON</summary><pre>'+escapeHtml(JSON.stringify(data,null,2))+'</pre></details>' +
      '</div>';
    return;
  }

  // === SINGLE EDITION ===
  if(data.online === true){
    var p = data.players || {};
    var v = data.version;
    var ver = typeof v === "string" ? v : (v && v.name ? v.name : "—");
    var proto = (v && typeof v === "object") ? v.protocol : data.protocol;
    var pct = p.max > 0 ? Math.min(100, Math.round(p.online / p.max * 100)) : 0;
    var motdHtml = renderMOTD(data.motd_raw || data.motd || "");

    var motdBlock = motdHtml
      ? '<div class="motd"><bdi>' + motdHtml + '</bdi></div>'
      : '<div class="motd motd-empty">— بدون MOTD —</div>';

    // Hide software if equals version
    var softwareClean = data.software;
    if (softwareClean && ver && softwareClean.toLowerCase() === ver.toLowerCase()) {
      softwareClean = null;
    }

    var addr = (data.queried_host || data.host || "") + (data.port ? ":"+data.port : "");
    var srvHtml = data.srv
      ? '<div class="srv-rec">SRV → ' + escapeHtml(data.srv.target) + ':' + data.srv.port + '</div>'
      : '';
    var iconHtml = (data.edition === "java" && data.favicon)
      ? '<img class="icon" src="'+escapeHtml(data.favicon)+'" alt="icon">'
      : '<div class="icon">'+(data.edition === "bedrock" ? "🟦" : "⛏")+'</div>';
    var cacheBadge = data.cached ? '<span class="cache-badge">⚡ cache</span>' : '';
    var liveInd = liveEnabled ? '<div class="live-indicator"><span class="dt"></span>LIVE</div>' : '';

    var hostKey = data.queried_host || data.host || "";
    var portKey = data.queried_port || data.port;
    var edKey   = data.edition || "java";
    var hadPings = getPings(hostKey, portKey, edKey).length > 0;
    // پاسخ کش‌شده، پینگ قدیمی را تکرار می‌کند؛ فقط وقتی ثبتش کن که تاریخچه‌ی این سرور هنوز خالی است
    if(!data.cached || !getPings(hostKey, portKey, edKey, PING_MAX).length) pushPing(hostKey, portKey, edKey, data.ping);
    var shouldFlash = hadPings || liveEnabled;
    var sparklineBlock = renderSparkline(hostKey, portKey, edKey, data.ping, shouldFlash);

    el.innerHTML =
      '<div class="srv">'+
        liveInd +
        '<div class="head">'+
          '<div class="badges">'+
            '<div class="status-badge on"><span class="dt"></span>آنلاین</div>'+
            cacheBadge+
          '</div>'+
          (data.ping != null ? '<div class="ping '+pingCls(data.ping)+'">'+pingTxt(data.ping)+'</div>' : '')+
        '</div>'+
        '<div class="srv-id">'+
          iconHtml+
          '<div class="host-line">'+
            '<span class="ed">'+escapeHtml((data.edition||"").toUpperCase())+'</span>'+
            '<span class="ad">'+escapeHtml(addr)+'</span>'+
            '<button class="copy-ic" data-cv="'+escapeHtml(addr)+'">📋</button>'+
          '</div>'+
          srvHtml+
        '</div>'+
        '<div class="players">'+
          '<div class="ttl-row">'+
            '<div class="lbl">▸ بازیکنان آنلاین</div>'+
            '<div class="cnt">'+escapeHtml(p.online)+'<span class="mx">/'+escapeHtml(p.max)+'</span></div>'+
          '</div>'+
          '<div class="bar"><div class="bar-fill" style="width:'+pct+'%"></div></div>'+
          renderSample(p.sample)+
        '</div>'+
        sparklineBlock +
        '<div class="stats">'+
          '<div class="st"><div class="lbl">VERSION</div><div class="val">'+escapeHtml(ver)+'</div></div>'+
          '<div class="st"><div class="lbl">SOFTWARE</div><div class="val">'+escapeHtml(softwareClean||"—")+'</div></div>'+
          '<div class="st"><div class="lbl">PROTOCOL</div><div class="val mono">'+escapeHtml(proto!=null?proto:"—")+'</div></div>'+
          '<div class="st"><div class="lbl">LATENCY</div><div class="val mono">'+pingTxt(data.ping)+'</div></div>'+
        '</div>'+
        motdBlock+
        '<div class="actions">'+
          '<button class="primary" data-cv="'+escapeHtml(JSON.stringify(data,null,2))+'">📋 JSON</button>'+
          '<button data-refresh="1">🔄 بروزرسانی</button>'+
          '<button data-share="1">📤 اشتراک</button>'+
        '</div>'+
        '<details><summary>پاسخ JSON</summary><pre>'+escapeHtml(JSON.stringify(data,null,2))+'</pre></details>'+
      '</div>';
  } else {
    var attempts = "";
    if(Array.isArray(data.attempts) && data.attempts.length){
      attempts = '<div class="smp"><div class="smp-ttl">▸ تلاش‌ها</div><div class="smp-list">'+
        data.attempts.map(function(a){
          return '<span class="smp-item">'+escapeHtml((a.edition||"").toUpperCase())+' — '+escapeHtml(a.error||"—")+'</span>';
        }).join("")+'</div></div>';
    }
    var addr2 = (data.host||"")+(data.port?":"+data.port:"");
    el.innerHTML =
      '<div class="srv">'+
        '<div class="head"><div class="badges"><div class="status-badge off"><span class="dt"></span>آفلاین</div></div></div>'+
        '<div class="srv-id">'+
          '<div class="icon">'+(data.edition==="bedrock"?"🟦":"⛏")+'</div>'+
          '<div class="host-line">'+
            '<span class="ed">'+escapeHtml((data.edition||"").toUpperCase())+'</span>'+
            '<span class="ad">'+escapeHtml(addr2)+'</span>'+
          '</div>'+
        '</div>'+
        '<div class="offline">'+
          '<div class="ico">✕</div>'+
          '<div class="ttl">سرور در دسترس نیست</div>'+
          '<div class="dsc">'+escapeHtml(errHint(data.error))+'</div>'+
          (data.error ? '<div class="code">'+escapeHtml(data.error)+'</div>' : '')+
        '</div>'+
        attempts+
        '<details><summary>پاسخ JSON</summary><pre>'+escapeHtml(JSON.stringify(data,null,2))+'</pre></details>'+
      '</div>';
  }
}

function showLoading(){
  $("out").innerHTML =
    '<div class="srv"><div class="skel">'+
    '<div class="sk big"></div><div class="sk mid"></div>'+
    '<div class="sk"></div><div class="sk"></div><div class="sk"></div>'+
    '</div></div>';
}
function showEmpty(){
  $("out").innerHTML =
    '<div class="card"><div class="state">'+
    '<div class="ico">⛏</div>'+
    '<div class="ttl">آماده بررسی</div>'+
    '<div class="dsc">آدرس سرور رو وارد کن و دکمه بررسی رو بزن.</div>'+
    '</div></div>';
}
function showError(msg){
  $("out").innerHTML =
    '<div class="card"><div class="state">'+
    '<div class="ico">✕</div>'+
    '<div class="ttl">خطا</div>'+
    '<div class="dsc">'+escapeHtml(msg)+'</div>'+
    '</div></div>';
}

var checkSeq = 0;
var checkAbort = null;

async function check(force){
  var host = $("host").value.trim();
  var port = $("port").value.trim();
  var ed = $("edition").value;
  if(!host){ toast("آدرس سرور رو وارد کن"); return; }

  var isLiveRefresh = force && liveEnabled && !!$("out").querySelector(".live-indicator");
  var btn = $("go");

  if(isLiveRefresh){
    btn.classList.add("live-pulse");
    btn.querySelector("span:last-child").textContent = "⟳";
  } else {
    btn.classList.add("loading");
    btn.querySelector("span:last-child").textContent = "در حال بررسی...";
    showLoading();
  }

  var params = new URLSearchParams({ host: host, edition: ed });
  if(port) params.set("port", port);
  if(force) params.set("refresh", "1");

  // درخواست قبلی که هنوز در راه است لغو می‌شود تا پاسخ کهنه روی جدید ننشیند
  var mySeq = ++checkSeq;
  if(checkAbort){ try { checkAbort.abort(); } catch(_){} }
  checkAbort = (typeof AbortController !== "undefined") ? new AbortController() : null;

  try {
    var r = await fetch("/api/status?" + params.toString(), checkAbort ? { signal: checkAbort.signal } : undefined);
    var data = null;
    try { data = await r.json(); } catch(_){}
    if(mySeq !== checkSeq) return;
    if(data === null){
      showError("پاسخ نامعتبر از سرور (HTTP " + r.status + ")");
    } else if(!r.ok && data && data.error){
      showError(data.error + (data.detail ? " — " + data.detail : "") +
        (r.status === 429 && data.retry_after ? " (" + data.retry_after + "s)" : ""));
    } else {
      render(data);
      if(data.online) pushRecent(host, port, ed, data.edition || ed);
    }
    try {
      var up = new URLSearchParams();
      up.set("host", host);
      up.set("edition", ed);
      if(port) up.set("port", port);
      history.replaceState(null, "", "?" + up.toString());
    } catch(_){}
  } catch(e){
    if(e && e.name === "AbortError") return;
    showError(e.message || "خطای شبکه");
  } finally {
    if(mySeq === checkSeq){
      btn.classList.remove("loading");
      btn.classList.remove("live-pulse");
      btn.querySelector("span:last-child").textContent = "بررسی سرور";
      refreshInFlight = false;
      if(liveEnabled) startCountdown();
    }
  }
}

// ============ EVENTS ============

$("go").addEventListener("click", function(){ check(false); });
$("host").addEventListener("keydown", function(e){ if(e.key === "Enter") check(false); });
$("port").addEventListener("keydown", function(e){ if(e.key === "Enter") check(false); });

$("themeBtn").addEventListener("click", function(){
  var current = document.documentElement.getAttribute("data-theme") || "dark";
  var next = current === "light" ? "dark" : "light";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch(_){}
  toast(next === "light" ? "☀️ حالت روشن" : "🌙 حالت تاریک");
});

$("liveBtn").addEventListener("click", function(){
  setLive(!liveEnabled);
  if(liveEnabled){
    toast("🔄 LIVE روشن ("+liveIntervalSec+"s)");
    var h = $("host").value.trim();
    if(h && $("out").querySelector(".live-indicator")){
      check(true);
    }
  } else {
    toast("⏸️ LIVE خاموش");
  }
});

$("liveInterval").addEventListener("change", function(){
  var v = this.value;
  var cust = $("liveCustom");
  if(v === "custom"){
    cust.style.display = "inline-block";
    cust.focus();
    var n = parseInt(cust.value, 10);
    if(Number.isFinite(n) && n >= 1 && n <= 3600){
      setLiveInterval(n);
      toast("⏱️ بازه: " + n + "s");
    }
  } else {
    cust.style.display = "none";
    var sec = parseInt(v, 10);
    if(Number.isFinite(sec) && sec >= 1){
      setLiveInterval(sec);
      toast("⏱️ بازه: " + sec + "s");
    }
  }
});

$("liveCustom").addEventListener("change", function(){
  var n = parseInt(this.value, 10);
  if(!Number.isFinite(n) || n < 1){ n = 1; }
  if(n > 3600) n = 3600;
  this.value = String(n);
  setLiveInterval(n);
  toast("⏱️ بازه دلخواه: " + n + "s");
});
$("liveCustom").addEventListener("keydown", function(e){
  if(e.key === "Enter") this.blur();
});

document.addEventListener("click", function(e){
  var btn = e.target.closest("[data-spark]");
  if(btn){
    var action = btn.getAttribute("data-spark");
    if(action === "mode"){
      var val = btn.getAttribute("data-value");
      if(["line","area","bars"].indexOf(val) !== -1){
        sparkPrefs.mode = val;
        saveSparkPrefs(sparkPrefs);
        rerenderSparkline();
      }
    } else if(action === "toggle"){
      var key = btn.getAttribute("data-key");
      if(key === "smooth" || key === "grid"){
        sparkPrefs[key] = !sparkPrefs[key];
        saveSparkPrefs(sparkPrefs);
        rerenderSparkline();
      }
    } else if(action === "window"){
      var windows = [15, 30, 60, 120, 180];
      var idx = windows.indexOf(sparkPrefs.window);
      var next = windows[(idx + 1) % windows.length];
      sparkPrefs.window = next;
      saveSparkPrefs(sparkPrefs);
      rerenderSparkline();
      toast("نمونه‌ها: " + next);
    }
    return;
  }

  var chip = e.target.closest(".chip");
  if(chip){
    $("host").value = chip.dataset.h;
    $("port").value = chip.dataset.p;
    $("edition").value = chip.dataset.e;
    check(false);
    return;
  }
  var cv = e.target.closest("[data-cv]");
  if(cv){ copy(cv.dataset.cv); return; }
  var refresh = e.target.closest("[data-refresh]");
  if(refresh){
    check(true);
    if(liveEnabled) setLive(true);
    return;
  }
  var share = e.target.closest("[data-share]");
  if(share){
    var h = $("host").value.trim();
    var pt = $("port").value.trim();
    var edd = $("edition").value;
    var up = new URLSearchParams();
    up.set("host", h);
    up.set("edition", edd);
    if(pt) up.set("port", pt);
    var url = location.origin + location.pathname + "?" + up.toString();
    if(navigator.share){
      navigator.share({
        title: "CraftStatus — " + h,
        text: "وضعیت سرور " + h,
        url: url
      }).then(function(){ toast("اشتراک گذاشته شد ✓"); })
        .catch(function(){});
    } else {
      copy(url);
    }
    return;
  }
  var doc = e.target.closest(".doc");
  if(doc){ copy(location.origin + doc.dataset.copy); return; }
});

function rerenderSparkline(){
  var wrap = document.querySelector(".spark-wrap");
  if(!wrap) return;
  var srv = wrap.closest(".srv");
  if(!srv) return;

  var pingBadge = srv.querySelector(".ping");
  var curPing = null;
  if(pingBadge){
    var m = /(\d+)ms/.exec(pingBadge.textContent);
    if(m) curPing = parseInt(m[1], 10);
  }

  var h = wrap.getAttribute("data-host") || "";
  var pt = wrap.getAttribute("data-port") || "";
  var e2 = wrap.getAttribute("data-ed") || "java";
  var newSpark = renderSparkline(h, pt, e2, curPing, true);
  wrap.outerHTML = newSpark;
}

renderRecent();
showEmpty();

(function loadFromUrl(){
  try {
    var p = new URLSearchParams(location.search);
    var h = p.get("host");
    var pt = p.get("port");
    var e = p.get("edition");
    if(h){
      $("host").value = h;
      if(pt) $("port").value = pt;
      if(e && ["auto","java","bedrock","both"].indexOf(e) !== -1){
        $("edition").value = e;
      }
      setTimeout(function(){ check(false); }, 250);
    }
  } catch(_){}
})();

/* ===== Tabs + API docs ===== */
(function(){
  var tabs = document.querySelectorAll(".tab");
  function showTab(name, push){
    for(var i=0;i<tabs.length;i++){
      var on = tabs[i].getAttribute("data-tab") === name;
      tabs[i].classList.toggle("on", on);
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
    }
    $("tab-check").hidden = name !== "check";
    $("tab-api").hidden = name !== "api";
    if(push){
      try { history.replaceState(null, "", name === "api" ? "#api" : location.pathname + location.search); } catch(e){}
    }
  }
  for(var i=0;i<tabs.length;i++){
    tabs[i].addEventListener("click", function(){ showTab(this.getAttribute("data-tab"), true); window.scrollTo(0, 0); });
  }
  if(location.hash === "#api") showTab("api", false);
  window.addEventListener("hashchange", function(){ showTab(location.hash === "#api" ? "api" : "check", false); });

  var base = location.origin;
  var bases = document.querySelectorAll(".baseurl");
  for(var b=0;b<bases.length;b++) bases[b].textContent = base;
  var pres = document.querySelectorAll("#tab-api pre");
  for(var p=0;p<pres.length;p++) pres[p].textContent = pres[p].textContent.split("https://YOUR-SITE").join(base);

  $("tab-api").addEventListener("click", function(e){
    var g = e.target.closest("[data-goto]");
    if(g){
      var el = $(g.getAttribute("data-goto"));
      if(el) el.scrollIntoView({behavior:"smooth", block:"start"});
      return;
    }
    var cc = e.target.closest("[data-cc]");
    if(cc){
      var pre = cc.parentNode.querySelector("pre");
      if(pre) copy(pre.textContent);
      return;
    }
    var tr = e.target.closest("[data-try]");
    if(tr){
      var path = tr.getAttribute("data-try");
      var out = tr.nextElementSibling;
      if(!out || !out.classList.contains("tryout")) return;
      out.textContent = "";
      if(path.indexOf("/api/badge") === 0){
        var img = document.createElement("img");
        img.alt = "badge";
        img.src = path + "&_=" + Date.now();
        out.appendChild(img);
        return;
      }
      tr.disabled = true;
      out.textContent = "...";
      fetch(path).then(function(r){ return r.text(); }).then(function(t){
        var s = t;
        try { s = JSON.stringify(JSON.parse(t), function(k, v){
          return (typeof v === "string" && v.length > 120) ? v.slice(0, 40) + "…" : v;
        }, 2); } catch(_){}
        out.textContent = "";
        var box = document.createElement("div"); box.className = "codeblk";
        var pr = document.createElement("pre"); pr.textContent = s;
        box.appendChild(pr); out.appendChild(box);
      }).catch(function(){ out.textContent = "خطا در ارتباط"; })
        .then(function(){ tr.disabled = false; });
    }
  });
})();
