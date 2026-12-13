
const express = require("express");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Member = require("../models/Member");
const encryptIdentity = require("../utils/encryptIdentity");
const generateId = require("../utils/generateId");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Protect member login against repeated attempts
const memberLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// Individual member registration
router.post("/register", upload.single("photograph"), async (req, res) => {
    try {
        const {
            firstName,
            middleName,
            lastName,
            gender,
            dateOfBirth,
            nin,
            vin,
            phone,
            alternativePhone,
            email,
            residentialAddress,
            occupation,
            qualification,
            courseOfStudy,
            state,
            lga,
            ward,
            pollingUnit,
            membershipCategory,
            password,
            confirmPassword
        } = req.body;

        // Check required fields
        const requiredFields = [
            firstName,
            lastName,
            gender,
            dateOfBirth,
            phone,
            email,
            residentialAddress,
            occupation,
            lga,
            ward,
            pollingUnit,
            membershipCategory,
            password,
            confirmPassword
        ];

     if (requiredFields.some(field => !field || !String(field).trim())) {
    return res.status(400).json({
        success: false,
        message: "Please complete all required fields."
    });
}

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Passport photograph is required."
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

        if (state !== "Nasarawa State") {
            return res.status(400).json({
                success: false,
                message: "Registration is restricted to Nasarawa State."
            });
        }

        const dob = new Date(dateOfBirth);

        if (Number.isNaN(dob.getTime()) || dob >= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date of birth."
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
                message: "You must be at least 18 years old to register."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingMember = await Member.findOne({
            $or: [
                { email: normalizedEmail },
                { phone: phone.trim() }
            ]
        });

        if (existingMember) {
            return res.status(409).json({
                success: false,
                message: "This email address or phone number is already registered."
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);
        const ninEncrypted = encryptIdentity(nin);
        const vinEncrypted = encryptIdentity(vin);

        // Upload photograph to Cloudinary
        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "jgnm/members",
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );

            stream.end(req.file.buffer);
        });

        // Generate unique membership ID
        const membershipId = await generateId("member");

        const member = await Member.create({
            membershipId,
            firstName: firstName.trim(),
            middleName: middleName && middleName.trim(),
            lastName: lastName.trim(),
            gender,
            dateOfBirth: dob,
            ninEncrypted,
            vinEncrypted,
            phone: phone.trim(),
            alternativePhone,
            email: normalizedEmail,
            residentialAddress,
            occupation,
            qualification,
            courseOfStudy,
            state,
            lga,
            ward,
            pollingUnit,
            membershipCategory,
            photograph: uploadResult.secure_url,
            passwordHash,
            accountStatus: "active"
        });

       
return res.status(201).json({
    success: true,
    message: "Registration successful. Your JGNM account is active.",

    member: {
        membershipId: member.membershipId,
        firstName: member.firstName,
        middleName: member.middleName,
        lastName: member.lastName,
        email: member.email,
        phone: member.phone,
        alternativePhone: member.alternativePhone,
        residentialAddress: member.residentialAddress,
        occupation: member.occupation,
        qualification: member.qualification,
        courseOfStudy: member.courseOfStudy,
        state: member.state,
        lga: member.lga,
        ward: member.ward,
        pollingUnit: member.pollingUnit,
        membershipCategory: member.membershipCategory,
        gender: member.gender,
        dateOfBirth: member.dateOfBirth,
        photograph: member.photograph,
        accountStatus: member.accountStatus
    }
});

} catch (error) {
    console.error("Membership registration error:", error);

    return res.status(500).json({
        success: false,
        message: "Registration failed. Please try again."
    });
}
});

router.post("/login", memberLoginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email and password."
            });
        }

        const member = await Member.findOne({
            email: email.trim().toLowerCase()
        }).select("+passwordHash");

        if (!member) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (member.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            member.passwordHash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                memberId: member._id,
                membershipId: member.membershipId,
                role: "member"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            member: {
                membershipId: member.membershipId,
                firstName: member.firstName,
                lastName: member.lastName,
                email: member.email,
                photograph: member.photograph,
                accountStatus: member.accountStatus
            }
        });

    } catch (error) {
        console.error("Member login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});


// Get the logged-in member's profile
router.get("/me", protect, async (req, res) => {
    try {
        if (req.user.role !== "member") {
            return res.status(403).json({
                success: false,
                message: "Member access required."
            });
        }

        const member = await Member.findById(req.user.memberId);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member account not found."
            });
        }

        if (member.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        return res.status(200).json({
            success: true,
            member: {
                membershipId: member.membershipId,
                firstName: member.firstName,
                lastName: member.lastName,
                email: member.email,
                photograph: member.photograph,
                accountStatus: member.accountStatus
            }
        });

    } catch (error) {
        console.error("Member profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve member profile."
        });
    }
});


// Public membership verification
router.get("/verify/:membershipId", async (req, res) => {
    try {
        const membershipId = req.params.membershipId.trim().toUpperCase();

        const member = await Member.findOne({
            membershipId: membershipId
        }).select("membershipId firstName lastName accountStatus");

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Membership ID not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Membership record found.",
            member: {
                membershipId: member.membershipId,
                fullName: `${member.firstName} ${member.lastName}`,
                accountStatus: member.accountStatus
            }
        });

    } catch (error) {
        console.error("Membership verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify membership at this time."
        });
    }
});

// Update individual member profile
router.put("/profile", protect, async (req, res) => {
    try {
        if (req.user.role !== "member") {
            return res.status(403).json({
                success: false,
                message: "Member access required."
            });
        }

        const member = await Member.findById(req.user.memberId);

        if (!member || member.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your member account is not active."
            });
        }

        const {
            firstName,
            middleName,
            lastName,
            phone,
            alternativePhone,
            residentialAddress,
            occupation,
            qualification,
            courseOfStudy
        } = req.body;

        if (
            !firstName ||
            !lastName ||
            !phone ||
            !residentialAddress
        ) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required profile fields."
            });
        }

        const duplicatePhone = await Member.findOne({
            phone: phone.trim(),
            _id: { $ne: member._id }
        });

        if (duplicatePhone) {
            return res.status(409).json({
                success: false,
                message: "This phone number is already registered."
            });
        }

        member.firstName = firstName.trim();
        member.middleName = middleName ? middleName.trim() : "";
        member.lastName = lastName.trim();
        member.phone = phone.trim();
        member.alternativePhone = alternativePhone
            ? alternativePhone.trim()
            : "";
        member.residentialAddress = residentialAddress.trim();
        member.occupation = occupation ? occupation.trim() : "";
        member.qualification = qualification
            ? qualification.trim()
            : "";
        member.courseOfStudy = courseOfStudy
            ? courseOfStudy.trim()
            : "";

        await member.save();

        res.json({
            success: true,
            message: "Your profile has been updated successfully.",
            member: {
                membershipId: member.membershipId,
                firstName: member.firstName,
                middleName: member.middleName,
                lastName: member.lastName,
                email: member.email,
                phone: member.phone,
                alternativePhone: member.alternativePhone,
                residentialAddress: member.residentialAddress,
                occupation: member.occupation,
                qualification: member.qualification,
                courseOfStudy: member.courseOfStudy,
                accountStatus: member.accountStatus
            }
        });

    } catch (error) {
        console.error("Member profile update error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update your profile."
        });
    }
});


// Change individual member password
router.put("/change-password", protect, async (req, res) => {
    try {
        if (req.user.role !== "member") {
            return res.status(403).json({
                success: false,
                message: "Member access required."
            });
        }

        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please complete all password fields."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Your new password must contain at least 8 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "The new passwords do not match."
            });
        }

        const member = await Member.findById(req.user.memberId)
            .select("+passwordHash");

        if (!member || member.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your member account is not active."
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            member.passwordHash
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: "Your current password is incorrect."
            });
        }

        member.passwordHash = await bcrypt.hash(newPassword, 12);

        await member.save();

        return res.json({
            success: true,
            message: "Your password has been changed successfully."
        });

    } catch (error) {
        console.error("Member password change error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to change your password."
        });
    }
});

module.exports = router;
