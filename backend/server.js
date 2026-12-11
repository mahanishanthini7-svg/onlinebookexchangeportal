
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// Make uploaded book images accessible
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Connect MongoDB
connectDB();

// Routes
const bookRoutes = require("./routes/bookRoutes");
const userRoutes = require("./routes/userRoutes");
const exchangeRoutes = require("./routes/exchangeRoutes");

app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);
app.use("/api/exchanges", exchangeRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to BookLoop Backend API!");
});

// Test route
app.get("/api/test", (req, res) => {
    res.json({
        message: "BookLoop API is working successfully!"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`BookLoop Server running on port ${PORT}`);
});
