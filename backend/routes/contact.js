
const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

router.post("/send", async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please provide your name, email and message."
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof message !== "string" ||
            (phone !== undefined && typeof phone !== "string") ||
            name.length > 100 ||
            email.length > 254 ||
            message.length > 5000 ||
            (phone && phone.length > 30)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please check your submitted information."
            });
        }

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.CONTACT_EMAIL,
                pass: process.env.CONTACT_EMAIL_PASSWORD
            }
        });

        await transporter.sendMail({
            from: `"JGNM Website" <${process.env.CONTACT_EMAIL}>`,
            to: "jamaaganakumovementforapc@gmail.com",
            replyTo: email,
            subject: "New Message from JGNM Website",
            text: `
Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}

Message:
${message}
            `
        });

        res.json({
            success: true,
            message: "Your message has been sent successfully."
        });

    } catch (error) {
        console.error("Contact email error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to send your message right now. Please try again later."
        });
    }
});

module.exports = router;
