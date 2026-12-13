
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
    {
        membershipId: {
            type: String,
            required: true,
            unique: true
        },

        firstName: {
            type: String,
            required: true,
            trim: true
        },

        middleName: {
            type: String,
            trim: true
        },

        lastName: {
            type: String,
            required: true,
            trim: true
        },

        gender: {
            type: String,
            required: true
        },

        dateOfBirth: {
            type: Date,
            required: true
        },

        phone: {
            type: String,
            required: true,
            unique: true
        },

        alternativePhone: {
            type: String
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        residentialAddress: {
            type: String,
            required: true
        },

        occupation: {
            type: String,
            required: true
        },

        qualification: {
            type: String
        },

        courseOfStudy: {
            type: String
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

        membershipCategory: {
            type: String,
            required: true
        },

        photograph: {
            type: String
        },

        ninEncrypted: {
            type: String
        },

        vinEncrypted: {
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

module.exports = mongoose.model("Member", memberSchema);
