
const mongoose = require("mongoose");

const adminActivitySchema = new mongoose.Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true
        },

        action: {
            type: String,
            required: true,
            trim: true
        },

        targetType: {
            type: String,
            enum: ["member", "group", "admin"],
            required: true
        },

        targetId: {
            type: String,
            required: true
        },

        targetName: {
            type: String,
            default: "Not provided"
        },

        description: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "AdminActivity",
    adminActivitySchema
);
