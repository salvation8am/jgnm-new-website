
const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
    {
        groupId: {
            type: String,
            required: true,
            unique: true
        },

        groupName: {
            type: String,
            required: true,
            trim: true
        },

        groupType: {
            type: String,
            required: true
        },

        coordinatorName: {
            type: String,
            required: true,
            trim: true
        },

        coordinatorDateOfBirth: {
            type: Date,
            required: true
        },

        coordinatorPhone: {
            type: String,
            required: true
        },

        coordinatorEmail: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        contactAddress: {
            type: String,
            required: true
        },

        state: {
            type: String,
            default: "Nasarawa State",
            required: true
        },

        lga: {
            type: String,
            required: true
        },

        ward: {
            type: String,
            required: true
        },

        pollingUnit: {
            type: String,
            required: true
        },

        existingMemberCount: {
            type: Number,
            default: 0,
            min: 0
        },

        groupLogo: {
            type: String
        },

        passwordHash: {
            type: String,
            required: true,
            select: false
        },

        accountStatus: {
            type: String,
            enum: ["active", "suspended"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Group", groupSchema);
