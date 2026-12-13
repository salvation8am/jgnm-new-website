
const express = require("express");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Group = require("../models/Group");
const generateId = require("../utils/generateId");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Protect group login against repeated attempts
const groupLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// Group registration
router.post("/register", async (req, res) => {
    try {
        const {
            groupName,
            groupType,
            coordinatorName,
            coordinatorDateOfBirth,
            coordinatorPhone,
            coordinatorEmail,
            contactAddress,
            state,
            lga,
            ward,
            pollingUnit,
            existingMemberCount,
            password,
            confirmPassword
        } = req.body;

        const requiredFields = [
            groupName,
            groupType,
            coordinatorName,
            coordinatorDateOfBirth,
            coordinatorPhone,
            coordinatorEmail,
            contactAddress,
            lga,
            ward,
            pollingUnit,
            password,
            confirmPassword
        ];

        if (requiredFields.some(field => !field || !String(field).trim())) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        if (state !== "Nasarawa State") {
            return res.status(400).json({
                success: false,
                message: "Group registration is restricted to Nasarawa State."
            });
        }

        const dob = new Date(coordinatorDateOfBirth);

        if (Number.isNaN(dob.getTime()) || dob >= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid coordinator date of birth."
            });
        }

        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();

        const birthdayHasPassed =
            today.getMonth() > dob.getMonth() ||
            (
                today.getMonth() === dob.getMonth() &&
                today.getDate() >= dob.getDate()
            );

        if (!birthdayHasPassed) age--;

        if (age < 18) {
            return res.status(400).json({
                success: false,
                message: "The group coordinator must be at least 18 years old."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = coordinatorEmail.trim().toLowerCase();
        const normalizedPhone = coordinatorPhone.trim();

        const existingGroup = await Group.findOne({
            $or: [
                { coordinatorEmail: normalizedEmail },
                { coordinatorPhone: normalizedPhone }
            ]
        });

        if (existingGroup) {
            return res.status(409).json({
                success: false,
                message: "This coordinator email or phone is already registered."
            });
        }

        const memberCount = Number(existingMemberCount || 0);

        if (!Number.isSafeInteger(memberCount) || memberCount < 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid existing member count."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const groupId = await generateId("group");

        const group = await Group.create({
            groupId,
            groupName: groupName.trim(),
            groupType,
            coordinatorName: coordinatorName.trim(),
            coordinatorDateOfBirth: dob,
            coordinatorPhone: normalizedPhone,
            coordinatorEmail: normalizedEmail,
            contactAddress,
            state,
            lga,
            ward,
            pollingUnit,
            existingMemberCount: memberCount,
            passwordHash,
            accountStatus: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Group registration successful. Your account is active.",
            group: {
                groupId: group.groupId,
                groupName: group.groupName,
                coordinatorName: group.coordinatorName,
                coordinatorEmail: group.coordinatorEmail,
                accountStatus: group.accountStatus
            }
        });

    } catch (error) {
        console.error("Group registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Group registration failed. Please try again."
        });
    }
});


// Group login
router.post("/login", groupLoginLimiter, async (req, res) => {
    try {
        const { coordinatorEmail, password } = req.body;

        if (!coordinatorEmail || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email and password."
            });
        }

        const group = await Group.findOne({
            coordinatorEmail: coordinatorEmail.trim().toLowerCase()
        }).select("+passwordHash");

        if (!group) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (group.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your group account is not active."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            group.passwordHash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                groupId: group._id,
                registeredGroupId: group.groupId,
                role: "group"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Group login successful.",
            token,
            group: {
                groupId: group.groupId,
                groupName: group.groupName,
                coordinatorName: group.coordinatorName,
                coordinatorEmail: group.coordinatorEmail,
                accountStatus: group.accountStatus
            }
        });

    } catch (error) {
        console.error("Group login error:", error);

        return res.status(500).json({
            success: false,
            message: "Group login failed. Please try again."
        });
    }
});

// Get logged-in group profile
router.get("/me", protect, async (req, res) => {
    try {
        if (req.user.role !== "group") {
            return res.status(403).json({
                success: false,
                message: "Group account access required."
            });
        }

        const group = await Group.findById(req.user.groupId);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group account not found."
            });
        }

        if (group.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your group account is not active."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Group profile retrieved successfully.",
            group: {
                groupId: group.groupId,
                groupName: group.groupName,
                groupType: group.groupType,
                coordinatorName: group.coordinatorName,
                coordinatorPhone: group.coordinatorPhone,
                coordinatorEmail: group.coordinatorEmail,
                contactAddress: group.contactAddress,
                state: group.state,
                lga: group.lga,
                ward: group.ward,
                pollingUnit: group.pollingUnit,
                existingMemberCount: group.existingMemberCount,
                accountStatus: group.accountStatus
            }
        });

    } catch (error) {
        console.error("Group profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve group profile."
        });
    }
});


// Update logged-in group profile
router.put("/profile", protect, async (req, res) => {
    try {
        if (req.user.role !== "group") {
            return res.status(403).json({
                success: false,
                message: "Group account access required."
            });
        }

        const {
            groupName,
            groupType,
            coordinatorName,
            coordinatorPhone,
            contactAddress
        } = req.body;

        const fields = {
            groupName,
            groupType,
            coordinatorName,
            coordinatorPhone,
            contactAddress
        };

        for (const [field, value] of Object.entries(fields)) {
            if (
                typeof value !== "string" ||
                !value.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Please provide a valid ${field}.`
                });
            }

            if (value.trim().length > 200) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is too long.`
                });
            }
        }

        const group = await Group.findById(req.user.groupId);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group account not found."
            });
        }

        if (group.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your group account is not active."
            });
        }

        const normalizedPhone = coordinatorPhone.trim();

        const existingPhone = await Group.findOne({
            coordinatorPhone: normalizedPhone,
            _id: { $ne: group._id }
        });

        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "This phone number is already registered."
            });
        }

        group.groupName = groupName.trim();
        group.groupType = groupType.trim();
        group.coordinatorName = coordinatorName.trim();
        group.coordinatorPhone = normalizedPhone;
        group.contactAddress = contactAddress.trim();

        await group.save();

        return res.status(200).json({
            success: true,
            message: "Group profile updated successfully.",
            group: {
                groupId: group.groupId,
                groupName: group.groupName,
                groupType: group.groupType,
                coordinatorName: group.coordinatorName,
                coordinatorPhone: group.coordinatorPhone,
                coordinatorEmail: group.coordinatorEmail,
                contactAddress: group.contactAddress
            }
        });

    } catch (error) {
        console.error("Group profile update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update group profile."
        });
    }
});

// Change group account password
router.put("/change-password", protect, async (req, res) => {
    try {
        if (req.user.role !== "group") {
            return res.status(403).json({
                success: false,
                message: "Group account access required."
            });
        }

        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please complete all password fields."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New passwords do not match."
            });
        }

        const group = await Group.findById(req.user.groupId)
            .select("+passwordHash");

        if (!group || group.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Active group account not found."
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            group.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        group.passwordHash = await bcrypt.hash(newPassword, 12);

        await group.save();

        return res.status(200).json({
            success: true,
            message: "Group password changed successfully."
        });

    } catch (error) {
        console.error("Group password change error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change group password."
        });
    }
});

module.exports = router;
