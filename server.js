
import http from "node:http";
import net from "node:net";
import dns from "node:dns/promises";
import crypto from "node:crypto";
import { WebSocketServer } from "ws";

// CYBER TROJAN RENDER V1.0 FIXED

const PORT = Number(process.env.PORT || 10000);
const PASSWORD = "465fffa3-9009-4970-957a-d1fa6ec60d93";
const PATH = "/cybertrojan";

const HASH = Buffer.from(
  crypto.createHash("sha224")
    .update(PASSWORD)
    .digest("hex")
);

const BLOCKED = new Set([25, 465, 587]);
const START_TIME = Date.now();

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

// HTTP DIAGNOSTICS

const server = http.createServer((req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  if (req.url !== "/") {
    res.writeHead(404);
    return res.end(JSON.stringify({
      error: "Invalid access"
    }));
  }

  res.end(JSON.stringify({
    status: "ONLINE",
    service: "CYBER TROJAN RENDER",
    version: "1.0 FIXED",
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

    ip: req.headers["x-forwarded-for"]
      ?.split(",")[0]?.trim() || null,

    uptimeSeconds: Math.floor(
      (Date.now() - START_TIME) / 1000
    ),

    userAgent: req.headers["user-agent"],
    timestamp: new Date().toISOString()

  }, null, 2));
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
  console.log("CYBER TROJAN V1.0 FIXED ONLINE");
  console.log("TROJAN WEBSOCKET ENABLED");
  console.log("SERVER PORT:", PORT);
  console.log("WEBSOCKET PATH:", PATH);
  console.log("==============================");
});
