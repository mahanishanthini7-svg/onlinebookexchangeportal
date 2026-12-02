
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
connectDB();

// Import Routes
const bookRoutes = require("./routes/bookRoutes");
const userRoutes = require("./routes/userRoutes");
const exchangeRoutes = require("./routes/exchangeRoutes");

// Register APIs
app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);
app.use("/api/exchanges", exchangeRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to BookLoop Backend API!");
});

// Test Route
app.get("/api/test", (req, res) => {
    res.json({
        message: "BookLoop API is working successfully!"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`BookLoop Server running on port ${PORT}`);
});
