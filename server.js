
import http from "node:http";
import net from "node:net";
import dns from "node:dns/promises";
import crypto from "node:crypto";
import { WebSocketServer } from "ws";

// CYBER TROJAN RENDER V1.1
// PERSONAL DASHBOARD EDITION

const PORT = Number(process.env.PORT || 10000);
const PASSWORD = "465fffa3-9009-4970-957a-d1fa6ec60d93";
const PATH = "/cybertrojan";
const START_TIME = Date.now();

const HASH = Buffer.from(
  crypto.createHash("sha224")
    .update(PASSWORD)
    .digest("hex")
);

const BLOCKED = new Set([25, 465, 587]);

// DOMAIN DETECTION

function getHost(req) {
  const host = String(req.headers.host || "")
    .split(":")[0].toLowerCase();

  if (
    host.length <= 253 &&
    /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(host)
  ) {
    return host;
  }

  return "cyber-trojan-render.onrender.com";
}

// TROJAN CONFIG GENERATOR

function makeConfig(host) {
  const params = new URLSearchParams({
    security: "tls",
    sni: host,
    type: "ws",
    host: host,
    path: PATH
  });

  return `trojan://${encodeURIComponent(PASSWORD)}@${host}:443?${params}#CYBER-TROJAN-RENDER`;
}

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// PRIVATE NETWORK PROTECTION

function publicIP(ip) {
  if (net.isIP(ip) !== 4) return false;

  const [a, b, c] = ip.split(".").map(Number);

  return !(
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 168 || b === 0)) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  );
}

async function resolve(host) {
  const addresses = await dns.lookup(host, {
    family: 4,
    all: true
  });

  if (
    !addresses.length ||
    addresses.some(x => !publicIP(x.address))
  ) {
    throw new Error("Blocked destination");
  }

  return addresses[0].address;
}

// TROJAN HEADER PARSER

function parse(data) {
  if (data.length < 60) return null;

  if (!crypto.timingSafeEqual(
    data.subarray(0, 56), HASH
  )) {
    throw new Error("Unauthorized");
  }

  if (
    data.readUInt16BE(56) !== 0x0d0a ||
    data[58] !== 1
  ) {
    throw new Error("Invalid command");
  }

  let i = 60;
  let host;

  if (data[59] === 1) {
    if (data.length < i + 4) return null;

    host = [...data.subarray(i, i + 4)]
      .join(".");

    i += 4;

  } else if (data[59] === 3) {
    if (data.length < i + 1) return null;

    const length = data[i++];

    if (data.length < i + length) return null;

    host = data.subarray(i, i + length)
      .toString("utf8");

    i += length;

  } else {
    throw new Error("Unsupported address");
  }

  if (data.length < i + 4) return null;

  const port = data.readUInt16BE(i);
  i += 2;

  if (
    !host ||
    !port ||
    BLOCKED.has(port) ||
    data.readUInt16BE(i) !== 0x0d0a
  ) {
    throw new Error("Invalid destination");
  }

  return {
    host,
    port,
    payload: data.subarray(i + 2)
  };
}

// PERSONAL CONFIGURATION DASHBOARD

function dashboard(host) {
  const config = escapeHTML(makeConfig(host));
  const domain = escapeHTML(host);
  const password = escapeHTML(PASSWORD);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport"
content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">

<title>CYBER TROJAN V1.1</title>

<style>

*{
  box-sizing:border-box;
}

body{
  margin:0;
  background:#050810;
  color:#dce8ef;
  font-family:Arial,sans-serif;
}

main{
  max-width:650px;
  margin:auto;
  padding:20px;
}

header{
  text-align:center;
  padding:25px 0;
}

.logo{
  width:76px;
  height:76px;
  display:grid;
  place-items:center;
  margin:auto;
  border:1px solid #00eaff;
  border-radius:22px;
  font-size:38px;
  color:#00eaff;
  background:#0b1420;
  box-shadow:0 0 30px #00eaff40;
}

h1{
  color:#00eaff;
  letter-spacing:4px;
  margin-bottom:8px;
}

.subtitle{
  color:#8497aa;
  font-size:11px;
  letter-spacing:3px;
}

.version{
  display:inline-block;
  color:#00ffa3;
  border:1px solid #00ffa340;
  padding:8px 12px;
  border-radius:8px;
  margin-top:14px;
  font-size:10px;
}

.panel{
  background:#0b1420;
  border:1px solid #183a49;
  border-radius:18px;
  padding:20px;
  margin-bottom:16px;
}

h3{
  color:#00eaff;
  font-size:13px;
  letter-spacing:2px;
  margin-top:0;
}

.status{
  color:#00ffa3;
  font-size:12px;
}

.dot{
  display:inline-block;
  width:8px;
  height:8px;
  background:#00ffa3;
  border-radius:50%;
  margin-right:6px;
  box-shadow:0 0 10px #00ffa3;
}

.grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:10px;
}

.item{
  background:#050810;
  border:1px solid #183a49;
  border-radius:10px;
  padding:14px;
}

.item small{
  display:block;
  color:#8497aa;
  font-size:10px;
  margin-bottom:8px;
}

.item strong{
  color:#00eaff;
  font-size:13px;
  overflow-wrap:anywhere;
}

label{
  display:block;
  margin:18px 0 8px;
  color:#8497aa;
  font-size:11px;
  letter-spacing:1px;
}

input,textarea{
  width:100%;
  background:#050810;
  color:#b9f7ff;
  border:1px solid #183a49;
  border-radius:8px;
  padding:12px;
  font-size:13px;
}

textarea{
  min-height:115px;
  resize:vertical;
}

button,a{
  display:block;
  width:100%;
  background:#00eaff;
  color:#001014;
  padding:14px;
  border:0;
  border-radius:9px;
  margin-top:10px;
  font-weight:bold;
  font-size:12px;
  text-align:center;
  text-decoration:none;
  cursor:pointer;
}

.outline{
  background:transparent;
  color:#00eaff;
  border:1px solid #00eaff;
}

footer{
  text-align:center;
  color:#60768a;
  font-size:10px;
  line-height:2;
  padding:20px;
}

#toast{
  display:none;
  position:fixed;
  bottom:25px;
  left:50%;
  transform:translateX(-50%);
  background:#00ffa3;
  color:#00140d;
  padding:14px 22px;
  border-radius:10px;
  font-size:12px;
  font-weight:bold;
  white-space:nowrap;
}

</style>
</head>

<body>
<main>

<header>

<div class="logo">&#9889;</div>

<h1>CYBER TROJAN</h1>

<div class="subtitle">
RENDER EDITION
</div>

<div class="version">
V1.1 PERSONAL DASHBOARD
</div>

</header>

<section class="panel">

<h3>SERVER INFORMATION</h3>

<p class="status">
<span class="dot"></span>
CONFIGURATION AVAILABLE
</p>

<div class="grid">

<div class="item">
<small>PROTOCOL</small>
<strong>TROJAN</strong>
</div>

<div class="item">
<small>TRANSPORT</small>
<strong>WEBSOCKET</strong>
</div>

<div class="item">
<small>SECURITY</small>
<strong>TLS</strong>
</div>

<div class="item">
<small>INCOMING PORT</small>
<strong>443</strong>
</div>

<div class="item">
<small>AUTHENTICATION</small>
<strong>PASSWORD</strong>
</div>

<div class="item">
<small>OUTBOUND</small>
<strong>TCP</strong>
</div>

</div>

<label>SERVER DOMAIN</label>
<input readonly value="${domain}">

<label>WEBSOCKET PATH</label>
<input readonly value="${PATH}">

<a class="outline" href="/">
VIEW NETWORK DIAGNOSTICS
</a>

</section>

<section class="panel">

<h3>YOUR CONFIGURATION</h3>

<label>TROJAN PASSWORD / UUID</label>

<input readonly value="${password}">

<button class="outline"
onclick="copyValue(this.previousElementSibling)">
COPY PASSWORD
</button>

<label>TROJAN CONFIGURATION</label>

<textarea readonly>${config}</textarea>

<button
onclick="copyValue(this.previousElementSibling)">
COPY TROJAN CONFIG
</button>

<label>SUBSCRIPTION URL</label>

<input readonly
value="https://${domain}/sub/${password}">

<button class="outline"
onclick="copyValue(this.previousElementSibling)">
COPY SUBSCRIPTION
</button>

<label>PERSONAL ACCESS LINK</label>

<input readonly
value="https://${domain}/${password}">

<button class="outline"
onclick="copyValue(this.previousElementSibling)">
COPY ACCESS LINK
</button>

</section>

<footer>
CYBER VPN &bull; TROJAN RENDER EDITION<br>
WEBSOCKET TLS &bull; NO VPS &bull; NO DATABASE
</footer>

</main>

<div id="toast">
COPIED SUCCESSFULLY
</div>

<script>

let timer;

async function copyValue(el){

  try{

    await navigator.clipboard.writeText(el.value);

    const toast = document.getElementById("toast");

    toast.style.display = "block";

    clearTimeout(timer);

    timer = setTimeout(()=>{
      toast.style.display = "none";
    },2000);

  }catch{

    el.focus();
    el.select();

  }

}

</script>

</body>
</html>`;
}

// HTTP SERVER

const server = http.createServer((req, res) => {

  const host = getHost(req);

  const url = new URL(
    req.url,
    "https://localhost"
  );

  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");

  // JSON DIAGNOSTICS

  if (url.pathname === "/") {

    res.setHeader(
      "Content-Type",
      "application/json; charset=utf-8"
    );

    return res.end(JSON.stringify({

      status: "ONLINE",
      service: "CYBER TROJAN RENDER",
      version: "1.1",
      edition: "PERSONAL DASHBOARD",
      hostname: host,
      protocol: "Trojan",
      transport: "WebSocket",
      security: "TLS",
      websocketPath: PATH,
      incomingPort: 443,
      internalPort: PORT,
      authentication: "Password",
      outboundPorts: "1-65535",
      blockedPorts: [...BLOCKED],
      tcpSupport: true,
      udpSupport: false,
      privateNetworkProtection: true,
      destinationIPv4Only: true,
      dashboardEnabled: true,
      subscriptionEnabled: true,

      ip: req.headers["x-forwarded-for"]
        ?.split(",")[0]?.trim() || null,

      uptimeSeconds: Math.floor(
        (Date.now() - START_TIME) / 1000
      ),

      userAgent: req.headers["user-agent"],
      timestamp: new Date().toISOString()

    }, null, 2));
  }

  // PERSONAL DASHBOARD

  if (url.pathname === "/" + PASSWORD) {

    res.setHeader(
      "Content-Type",
      "text/html; charset=utf-8"
    );

    return res.end(dashboard(host));
  }

  // BASE64 SUBSCRIPTION

  if (url.pathname === "/sub/" + PASSWORD) {

    res.setHeader(
      "Content-Type",
      "text/plain; charset=utf-8"
    );

    return res.end(
      Buffer.from(makeConfig(host))
        .toString("base64")
    );
  }

  // INVALID ACCESS

  res.writeHead(404, {
    "Content-Type": "application/json"
  });

  res.end(JSON.stringify({
    error: "Invalid access link"
  }));

});

// WEBSOCKET SERVER

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 1024 * 1024,
  perMessageDeflate: false
});

server.on("upgrade", (req, socket, head) => {

  if (
    req.url !== PATH ||
    wss.clients.size >= 100
  ) {
    return socket.destroy();
  }

  wss.handleUpgrade(req, socket, head, ws => {
    wss.emit("connection", ws);
  });

});

// TROJAN TCP TUNNEL

wss.on("connection", ws => {

  let socket;
  let buffer = Buffer.alloc(0);
  let closed = false;
  let queue = Promise.resolve();
  let pending = 0;

  const timer = setTimeout(cleanup, 15000);

  function cleanup() {

    if (closed) return;

    closed = true;

    clearTimeout(timer);

    socket?.destroy();

    ws.terminate();
  }

  ws.on("message", (data, binary) => {

    if (closed || !binary) {
      return cleanup();
    }

    const chunk = Buffer.from(data);

    pending += chunk.length;

    if (pending > 4194304) {
      return cleanup();
    }

    queue = queue.then(async () => {

      if (closed) return;

      if (socket) {

        if (
          socket.writableLength + chunk.length
          > 4194304
        ) {
          return cleanup();
        }

        socket.write(chunk);

        return;
      }

      buffer = Buffer.concat([buffer, chunk]);

      const header = parse(buffer);

      if (!header) {

        if (buffer.length > 4096) {
          cleanup();
        }

        return;
      }

      const address = await resolve(header.host);

      if (closed) return;

      socket = net.createConnection({
        host: address,
        port: header.port,
        family: 4
      });

      socket.setTimeout(120000);

      socket.on("connect", () => {
        clearTimeout(timer);
      });

      socket.on("error", cleanup);
      socket.on("close", cleanup);
      socket.on("timeout", cleanup);

      socket.on("data", data => {

        if (
          ws.readyState !== 1 ||
          ws.bufferedAmount + data.length
          > 4194304
        ) {
          return cleanup();
        }

        ws.send(data, {
          binary: true
        });

      });

      if (header.payload.length) {
        socket.write(header.payload);
      }

      buffer = Buffer.alloc(0);

    }).catch(cleanup).finally(() => {
      pending -= chunk.length;
    });

  });

  ws.on("close", cleanup);
  ws.on("error", cleanup);

});

// START SERVER

server.listen(PORT, "0.0.0.0", () => {

  console.log("==============================");
  console.log("CYBER TROJAN V1.1 ONLINE");
  console.log("PERSONAL DASHBOARD ENABLED");
  console.log("SUBSCRIPTION ENABLED");
  console.log("SERVER PORT:", PORT);
  console.log("WEBSOCKET PATH:", PATH);
  console.log("==============================");

});
