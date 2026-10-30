import express from "express";
import path from "path";
import router from "./routers";
import routerAdmin from "./router-admin";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import cors from "cors";
import { MORGAN_FORMAT } from "./libs/config";
import { Server as SocketIOServer} from "socket.io";
import http from "http";

import session from "express-session";
import ConnectMongoDb from "connect-mongodb-session";
import { T } from "./libs/types/common";

//tcp2
const MongoDbStore = ConnectMongoDb(session);
const store = new MongoDbStore({
  uri: String(process.env.MONGO_URL),
  collection: "sessions",
});

// 1-Enterance
const app = express();
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.static(path.join(__dirname, "public")));
// ... qolgani o'zgarmaydi
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static("./uploads"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan(MORGAN_FORMAT));
app.use(cookieParser());
// 2-sessions
app.use(
  session({
    secret: String(process.env.SECRET_SESSION),
    cookie: {
      maxAge: 1000 * 3600 * 3,
    },
    store: store,
    resave: true,
    saveUninitialized: true,
  }),
);

app.use(function (req, res, next) {
  const sessionInstance = req.session as T;
  res.locals.member = sessionInstance.member;
  next();
});

// 3-views
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
// 4-routes
app.use("/admin", routerAdmin); //SSR EJS
app.use("/", router); //SPA: REACT

const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

let summaryClient = 0;

io.on("connection", (socket) => {
  summaryClient++;
  console.log(`Connection & total [${summaryClient}]`);

  socket.on("disconnect", () => {
    summaryClient--;
    console.log(`Disconnect & total [${summaryClient}]`);
  });
});


export default server;
