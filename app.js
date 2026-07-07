require("dotenv").config();
const express = require("express");
const ejs = require("ejs");
const app = express();
const path = require("path");
const helmet = require("helmet");
const limiter = require("./app/utils/limit");
const Session = require("express-session");
const MongoStore = require("connect-mongo").default;
const cookieParser = require("cookie-parser");

//cors
const cors = require("cors");
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

//database connection
const connectDB = require("./app/config/db");
connectDB();

//Limit
app.use(limiter);
//Helmet
app.use(helmet());
//cookie-parser
app.use(cookieParser());

app.use(
  Session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URL,
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    },
  }),
);


//setup ejs
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "app", "views"));
//1st views is mvc views locate
//2nd is the directory

//static folder
// static folder
app.use(express.static("public"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//Routes
const authRoutes = require("./app/routes/authRoutes");
app.use("/auth", authRoutes);
const homeRoutes = require("./app/routes/homeRoutes");
app.use("/home", homeRoutes)

const PORT = process.env.PORT || 4000;

//server
app.listen(PORT, (error) => {
  if (error) {
    console.log(error);
  } else {
    console.log("Server running on", `http://localhost:${PORT}`);
  }
});
