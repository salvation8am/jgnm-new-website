
require("dotenv").config();

const dns = require("dns");

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

async function createSuperAdmin() {
    try {
        const fullName = process.env.SUPER_ADMIN_NAME;
        const email = process.env.SUPER_ADMIN_EMAIL;
        const password = process.env.SUPER_ADMIN_PASSWORD;

        if (!fullName || !email || !password) {
            throw new Error(
                "Please configure the Super Admin environment variables."
            );
        }

        if (password.length < 12) {
            throw new Error(
                "The Super Admin password must contain at least 12 characters."
            );
        }

        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await Admin.findOne({
            role: "superadmin"
        });

        if (existingAdmin) {
            console.log("A Super Admin account already exists.");
            return;
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await Admin.create({
            fullName,
            email: email.trim().toLowerCase(),
            passwordHash,
            role: "superadmin",
            accountStatus: "active"
        });

        console.log("Super Admin account created successfully.");

    } catch (error) {
        console.error("Super Admin setup error:", error.message);

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
}

createSuperAdmin();
