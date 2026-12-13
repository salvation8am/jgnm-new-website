
const jwt = require("jsonwebtoken");

const Member = require("../models/Member");
const Group = require("../models/Group");
const Admin = require("../models/Admin");

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check individual member
        if (decoded.role === "member") {
            const member = await Member.findById(decoded.memberId);

            if (!member || member.accountStatus !== "active") {
                return res.status(403).json({
                    success: false,
                    message: "Your member account is not active."
                });
            }
        }

        // Check group account
        else if (decoded.role === "group") {
            const group = await Group.findById(decoded.groupId);

            if (!group || group.accountStatus !== "active") {
                return res.status(403).json({
                    success: false,
                    message: "Your group account is not active."
                });
            }
        }

        // Check Super Admin account
        else if (decoded.role === "superadmin") {
            const admin = await Admin.findById(decoded.adminId);

            if (!admin || admin.accountStatus !== "active") {
                return res.status(403).json({
                    success: false,
                    message: "Super Admin account is not active."
                });
            }
        }

        else {
            return res.status(403).json({
                success: false,
                message: "Invalid account role."
            });
        }

        req.user = decoded;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};

// Super Admin access restriction
const superAdminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "superadmin") {
        return res.status(403).json({
            success: false,
            message: "Super Admin access required."
        });
    }

    next();
};

module.exports = {
    protect,
    superAdminOnly
};
