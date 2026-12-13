
const express = require("express");
const { Readable } = require("stream");
const ExcelJS = require("exceljs");

const GroupMember = require("../models/GroupMember");
const Group = require("../models/Group");
const Member = require("../models/Member");

const { protect } = require("../middleware/auth");
const spreadsheetUpload = require("../middleware/spreadsheetUpload");

const router = express.Router();

// Group account authorization
const groupOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "group") {
        return res.status(403).json({
            success: false,
            message: "Group account access required."
        });
    }

    next();
};

// Check that the group account is active
const getActiveGroup = async (groupId) => {
    const group = await Group.findById(groupId);

    if (!group || group.accountStatus !== "active") {
        return null;
    }

    return group;
};

// Read membership IDs from CSV or Excel
const readMembershipIds = async (file) => {
    const extension = file.originalname
        .toLowerCase()
        .slice(file.originalname.lastIndexOf("."));

    const workbook = new ExcelJS.Workbook();

    if (extension === ".xlsx") {
        // Check the actual Excel file signature.
        if (
            file.buffer.length < 4 ||
            file.buffer[0] !== 0x50 ||
            file.buffer[1] !== 0x4B ||
            file.buffer[2] !== 0x03 ||
            file.buffer[3] !== 0x04
        ) {
            throw new Error("The uploaded Excel file is invalid.");
        }

        await workbook.xlsx.load(file.buffer);

    } else if (extension === ".csv") {
        // Reject binary data disguised as CSV.
        if (file.buffer.includes(0)) {
            throw new Error("The uploaded CSV file is invalid.");
        }

        const csvText = file.buffer
            .toString("utf8")
            .replace(/^\uFEFF/, "");

        if (csvText.includes("\uFFFD")) {
            throw new Error("The CSV file must use UTF-8 text encoding.");
        }

        await workbook.csv.read(
            Readable.from([csvText])
        );

    } else {
        throw new Error("Only CSV and XLSX files are supported.");
    }

    const worksheet = workbook.worksheets[0];

    if (!worksheet || worksheet.rowCount < 2) {
        throw new Error("The spreadsheet contains no member records.");
    }

    if (worksheet.rowCount > 501) {
        throw new Error("A maximum of 500 member records is allowed per upload.");
    }

    // Find the Membership ID column.
    const headerRow = worksheet.getRow(1);

    let membershipIdColumn = 0;

    headerRow.eachCell((cell, columnNumber) => {
        const header = String(cell.text || cell.value || "")
            .trim()
            .toLowerCase()
            .replace(/[\s_-]/g, "");

        if (header === "membershipid") {
            membershipIdColumn = columnNumber;
        }
    });

    if (!membershipIdColumn) {
        throw new Error(
            "The spreadsheet must contain a column named Membership ID."
        );
    }

    const membershipIds = [];

    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
        const cell = worksheet.getRow(rowNumber).getCell(membershipIdColumn);

        const value = String(cell.text || cell.value || "")
            .trim()
            .toUpperCase();

        if (value) {
            membershipIds.push(value);
        }
    }

    if (membershipIds.length === 0) {
        throw new Error("No membership IDs were found in the spreadsheet.");
    }

    return membershipIds;
};

// Add an existing individual member
router.post("/add", protect, groupOnly, async (req, res) => {
    try {
        const { membershipId } = req.body;

        if (
            typeof membershipId !== "string" ||
            !membershipId.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a membership ID."
            });
        }

        const group = await getActiveGroup(req.user.groupId);

        if (!group) {
            return res.status(403).json({
                success: false,
                message: "Active group account required."
            });
        }

        const member = await Member.findOne({
            membershipId: membershipId.trim().toUpperCase(),
            accountStatus: "active"
        });

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Active individual member not found."
            });
        }

        const existingRelationship = await GroupMember.findOne({
            group: group._id,
            member: member._id
        });

        if (existingRelationship) {
            return res.status(409).json({
                success: false,
                message: "This member already belongs to your group."
            });
        }

        await GroupMember.create({
            group: group._id,
            member: member._id
        });

        return res.status(201).json({
            success: true,
            message: "Member added to your group successfully.",
            member: {
                membershipId: member.membershipId,
                fullName: `${member.firstName} ${member.lastName}`
            }
        });

    } catch (error) {
        console.error("Add group member error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This member is already in your group."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to add member."
        });
    }
});

// Bulk import existing individual members
router.post(
    "/import",
    protect,
    groupOnly,
    (req, res, next) => {
        spreadsheetUpload.single("file")(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message || "Spreadsheet upload failed."
                });
            }

            next();
        });
    },
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a CSV or Excel file."
                });
            }

            const group = await getActiveGroup(req.user.groupId);

            if (!group) {
                return res.status(403).json({
                    success: false,
                    message: "Active group account required."
                });
            }

            const uploadedIds = await readMembershipIds(req.file);

            // Remove repeated IDs inside the uploaded file.
            const uniqueIds = [...new Set(uploadedIds)];

            const duplicateInFileCount =
                uploadedIds.length - uniqueIds.length;

            // Find registered active individual members.
            const members = await Member.find({
                membershipId: { $in: uniqueIds },
                accountStatus: "active"
            }).select("_id membershipId");

            const memberMap = new Map(
                members.map(member => [
                    member.membershipId,
                    member
                ])
            );

            const invalidIds = uniqueIds.filter(
                id => !memberMap.has(id)
            );

            // Find members already linked to this group.
            const memberIds = members.map(member => member._id);

            const existingRelationships = await GroupMember.find({
                group: group._id,
                member: { $in: memberIds }
            }).select("member");

            const existingMemberIds = new Set(
                existingRelationships.map(item => item.member.toString())
            );

            let addedCount = 0;
            let skippedExistingCount = 0;

            const failedIds = [];

            // Add each valid member without changing their account.
            for (const member of members) {
                if (existingMemberIds.has(member._id.toString())) {
                    skippedExistingCount++;
                    continue;
                }

                try {
                    await GroupMember.create({
                        group: group._id,
                        member: member._id
                    });

                    addedCount++;

                } catch (error) {
                    if (error.code === 11000) {
                        skippedExistingCount++;
                    } else {
                        failedIds.push(member.membershipId);
                    }
                }
            }

            return res.status(200).json({
                success: true,
                message: "Bulk import completed.",
                results: {
                    totalRows: uploadedIds.length,
                    addedCount,
                    skippedExistingCount,
                    duplicateInFileCount,
                    invalidCount: invalidIds.length,
                    failedCount: failedIds.length,
                    invalidIds: invalidIds.slice(0, 50),
                    failedIds: failedIds.slice(0, 50)
                }
            });

        } catch (error) {
            console.error("Bulk import error:", error.message);

            return res.status(400).json({
                success: false,
                message: error.message || "Unable to import members."
            });
        }
    }
);

// View members belonging to the logged-in group
router.get("/", protect, groupOnly, async (req, res) => {
    try {
        const group = await getActiveGroup(req.user.groupId);

        if (!group) {
            return res.status(403).json({
                success: false,
                message: "Active group account required."
            });
        }

        const relationships = await GroupMember.find({
            group: group._id
        }).populate({
            path: "member",
            select: "membershipId firstName lastName email phone photograph accountStatus"
        });

        const members = relationships
            .filter(item => item.member)
            .map(item => ({
                membershipId: item.member.membershipId,
                firstName: item.member.firstName,
                lastName: item.member.lastName,
                email: item.member.email,
                phone: item.member.phone,
                photograph: item.member.photograph,
                accountStatus: item.member.accountStatus,
                dateAdded: item.dateAdded
            }));

        return res.status(200).json({
            success: true,
            message: "Group members retrieved successfully.",
            totalMembers: members.length,
            members
        });

    } catch (error) {
        console.error("Get group members error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve members."
        });
    }
});

// Remove an individual member from the logged-in group
router.delete(
    "/remove/:membershipId",
    protect,
    groupOnly,
    async (req, res) => {
        try {
            const membershipId = req.params.membershipId
                .trim()
                .toUpperCase();

            const group = await getActiveGroup(req.user.groupId);

            if (!group) {
                return res.status(403).json({
                    success: false,
                    message: "Active group account required."
                });
            }

            const member = await Member.findOne({
                membershipId,
                accountStatus: "active"
            });

            if (!member) {
                return res.status(404).json({
                    success: false,
                    message: "Active individual member not found."
                });
            }

            const relationship = await GroupMember.findOneAndDelete({
                group: group._id,
                member: member._id
            });

            if (!relationship) {
                return res.status(404).json({
                    success: false,
                    message: "This member does not belong to your group."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Member removed from your group successfully."
            });

        } catch (error) {
            console.error("Remove group member error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to remove member."
            });
        }
    }
);

module.exports = router;
