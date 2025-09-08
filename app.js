require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");
const {verifyAccess}=require("./app/helper/jwt")

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());


//data base
const database = require("./app/config/db");
database();

app.use((req, res, next) => {
  res.locals.currentUser = null;
  const token = req.cookies?.access_token;
  if (!token) return next();
  try {
    const payload = verifyAccess(token);
    res.locals.currentUser = { _id: payload.userId, email: payload.email, utype: payload.utype };
  } catch (err) {
    // ignore; middleware will attempt refresh when needed
  }
  next();
});

app.use('/', require("./app/routers/authRoutes"));
app.use('/admin', require("./app/routers/adminRoutes"));
app.use('/user', require("./app/routers/userRoutes"));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is runinig http://localhost:${PORT}`);
});
