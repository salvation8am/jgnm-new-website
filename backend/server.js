
require("dotenv").config();

const dns = require("dns");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");

const membershipRoutes = require("./routes/membership");
const groupRoutes = require("./routes/groups");
const groupMemberRoutes = require("./routes/groupMembers");
const adminRoutes = require("./routes/admin");
const contactRoutes = require("./routes/contact");

const app = express();

// Security and middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "JGNM Membership Management API is running."
    });
});

// Membership routes
app.use("/api/membership", membershipRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/group-members", groupMemberRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/contact", contactRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found."
    });
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`JGNM API running on port ${PORT}`);
        });
   
} catch (error) {
    console.error("MongoDB connection failed:");
    console.error(error);
    console.error("Please check your MONGO_URI and MongoDB Atlas Network Access settings.");

    process.exit(1);
}

};

startServer();
