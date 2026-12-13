
const express = require("express");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const AdminActivity = require("../models/AdminActivity");
const { protect, superAdminOnly } = require("../middleware/auth");

const router = express.Router();
// Record Super Admin activities
async function recordAdminActivity({
    adminId,
    action,
    targetType,
    targetId,
    targetName,
    description
}) {
    try {
        await AdminActivity.create({
            adminId,
            action,
            targetType,
            targetId,
            targetName,
            description
        });
    } catch (error) {
        console.error(
            "Admin activity log error:",
            error.message
        );
    }
}

// Protect Super Admin login against repeated attempts
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// Super Admin login
router.post("/login", adminLoginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        }).select("+passwordHash");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (admin.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "This Super Admin account is suspended."
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            admin.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                adminId: admin._id,
                role: "superadmin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.json({
            success: true,
            message: "Super Admin login successful.",
            token,
            admin: {
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Super Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
});

// Get Super Admin profile
router.get("/me", protect, superAdminOnly, async (req, res) => {
    try {
        const admin = await Admin.findById(req.user.adminId);

        if (!admin || admin.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Super Admin account is not active."
            });
        }

        return res.json({
            success: true,
            admin: {
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role,
                accountStatus: admin.accountStatus
            }
        });

    } catch (error) {
        console.error("Super Admin profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load Super Admin profile."
        });
    }
});


// Get all individual members
router.get("/members", protect, superAdminOnly, async (req, res) => {
    try {
        const Member = require("../models/Member");

        const search = req.query.search?.trim();

        let filter = {};

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter = {
                $or: [
                    { membershipId: { $regex: safeSearch, $options: "i" } },
                    { firstName: { $regex: safeSearch, $options: "i" } },
                    { middleName: { $regex: safeSearch, $options: "i" } },
                    { lastName: { $regex: safeSearch, $options: "i" } },
                    { email: { $regex: safeSearch, $options: "i" } },
                    { phone: { $regex: safeSearch, $options: "i" } }
                ]
            };
        }

        const members = await Member.find(filter)
            .select(
                "membershipId firstName middleName lastName email phone accountStatus"
            )
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.json({
            success: true,
            count: members.length,
            members
        });

    } catch (error) {
        console.error("Admin members retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve individual members."
        });
    }
});


// Get all registered groups
router.get("/groups", protect, superAdminOnly, async (req, res) => {
    try {
        const Group = require("../models/Group");

        const search = req.query.search?.trim();

        let filter = {};

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter = {
                $or: [
                    { groupId: { $regex: safeSearch, $options: "i" } },
                    { groupName: { $regex: safeSearch, $options: "i" } },
                    { groupType: { $regex: safeSearch, $options: "i" } },
                    { coordinatorName: { $regex: safeSearch, $options: "i" } },
                    { coordinatorEmail: { $regex: safeSearch, $options: "i" } },
                    { coordinatorPhone: { $regex: safeSearch, $options: "i" } }
                ]
            };
        }

        const groups = await Group.find(filter)
            .select(
                "groupId groupName groupType coordinatorName coordinatorEmail coordinatorPhone accountStatus"
            )
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.json({
            success: true,
            count: groups.length,
            groups
        });

    } catch (error) {
        console.error("Admin groups retrieval error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve registered groups."
        });
    }
});


// Get Super Admin dashboard statistics
router.get("/stats", protect, superAdminOnly, async (req, res) => {
    try {
        const Member = require("../models/Member");
        const Group = require("../models/Group");

        const [
            totalMembers,
            totalGroups,
            activeMembers,
            suspendedMembers,
            suspendedGroups,
            totalActivities
        ] = await Promise.all([
            Member.countDocuments(),
            Group.countDocuments(),
            Member.countDocuments({ accountStatus: "active" }),
            Member.countDocuments({ accountStatus: "suspended" }),
            Group.countDocuments({ accountStatus: "suspended" }),
            AdminActivity.countDocuments()
        ]);

        return res.json({
            success: true,
            statistics: {
                totalMembers,
                totalGroups,
                activeMembers,
                suspendedAccounts: suspendedMembers + suspendedGroups,
                totalActivities
            }
        });

    } catch (error) {
        console.error("Admin statistics error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics."
        });
    }
});

// Update registered group account status
router.put("/groups/:id/status", protect, superAdminOnly, async (req, res) => {
    try {
        const Group = require("../models/Group");

        const { accountStatus } = req.body;

        if (!["active", "suspended"].includes(accountStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid account status."
            });
        }

        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        group.accountStatus = accountStatus;

        await group.save();

        await recordAdminActivity({
    adminId: req.user.adminId,
    action: group.accountStatus === "suspended"
        ? "account_suspended"
        : "account_reactivated",
    targetType: "group",
    targetId: group.groupId,
    targetName: group.groupName,
    description: `Super Admin ${
        group.accountStatus === "suspended"
            ? "suspended"
            : "reactivated"
    } group ${group.groupId}.`
});

        return res.json({
            success: true,
            message: `Group account ${accountStatus} successfully.`,
            group: {
                groupId: group.groupId,
                accountStatus: group.accountStatus
            }
        });

    } catch (error) {
        console.error("Group status update error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update group account status."
        });
    }
});


 // Get full details of one registered group
router.get("/groups/:id", protect, superAdminOnly, async (req, res) => {
    try {
        const Group = require("../models/Group");

        const group = await Group.findById(req.params.id)
            .select("-passwordHash");

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        return res.json({
            success: true,
            group
        });

    } catch (error) {
        console.error("Group details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve group details."
        });
    }
});


// Get full details of one registered member
router.get("/members/:id", protect, superAdminOnly, async (req, res) => {
    try {
        const Member = require("../models/Member");

        const member = await Member.findById(req.params.id)
            .select("-passwordHash -ninEncrypted -vinEncrypted");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        return res.json({
            success: true,
            member
        });

    } catch (error) {
        console.error("Member details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve member details."
        });
    }
});


 // Change Super Admin password
router.put("/change-password", protect, superAdminOnly, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide your current and new passwords."
            });
        }

        if (newPassword.length < 12) {
            return res.status(400).json({
                success: false,
                message: "Your new password must contain at least 12 characters."
            });
        }

        const admin = await Admin.findById(req.user.adminId)
            .select("+passwordHash");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Super Admin account not found."
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            admin.passwordHash
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: "Your current password is incorrect."
            });
        }

        admin.passwordHash = await bcrypt.hash(newPassword, 12);

        await admin.save();

await recordAdminActivity({
    adminId: req.user.adminId,
    action: "password_changed",
    targetType: "admin",
    targetId: admin._id.toString(),
    targetName: admin.fullName,
    description: "Super Admin changed the account password."
});

        return res.json({
            success: true,
            message: "Super Admin password changed successfully. Please log in again."
        });

    } catch (error) {
        console.error("Admin password change error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change Super Admin password."
        });
    }
});

// Get Super Admin activity logs
router.get("/activities", protect, superAdminOnly, async (req, res) => {
    try {
        const activities = await AdminActivity.find()
            .populate("adminId", "fullName email")
            .sort({ createdAt: -1 })
            .limit(100);

        res.status(200).json({
            success: true,
            count: activities.length,
            activities
        });

    } catch (error) {
        console.error("Load admin activities error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to load admin activities."
        });
    }
});

module.exports = router;
