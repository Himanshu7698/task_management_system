require('dotenv').config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const app = express();
const connectDB = require("./config/db");
const path = require('path');
connectDB();

const server = http.createServer(app)
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.urlencoded());
app.use(express.json());
app.use(helmet());

// serve uploads folder
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Api
app.use('/api', require('./routes/routes'));

//Not Found
app.use((req, res) => {
    res.status(404).json({ message: "Not Found" });
});

// process.on("uncaughtException", (e) => console.error(e));

server.listen(port, () => {
    console.log(`Server is running on port : ${port}`);
    console.log("Date : ", new Date().toLocaleString());
})