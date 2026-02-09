const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const downtimeRoutes = require("./src/routes/downtimeRoutes");
const stoplineRouter = require("./src/routes/stoplineRoutes");
const articleRoutes = require("./src/routes/articleRoutes");
const transcodingRoutes = require("./src/routes/transcodingRoutes");

const { initSocket } = require("./src/sockets/index");
const transcodingSocket = require("./src/sockets/transcodingSocket");

const app = express();
const server = http.createServer(app);

// Socket.io với CORS
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Set Socket.io instance cho scheduler
transcodingSocket.setSocketIO(io);
initSocket(io);

/* ======================
   Utility APIs
====================== */
app.get("/api/get-ip", (req, res) => {
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;

  res.status(200).json({ ip });
});

// Routes
app.use("/api/downtime", downtimeRoutes);
app.use("/api/stopline", stoplineRouter);
app.use("/api/article", articleRoutes);
app.use("/api/transcoding", transcodingRoutes);

// Serve frontend từ thư mục dist
app.use(express.static(path.join(__dirname, "dist")));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Run server
server.listen(4000, "0.0.0.0", () => {
  console.log("Server running on http://192.168.30.165:4000");
});
