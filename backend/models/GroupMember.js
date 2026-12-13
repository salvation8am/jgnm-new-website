
const mongoose = require("mongoose");

const groupMemberSchema = new mongoose.Schema(
    {
        group: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Group",
            required: true
        },

        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Member",
            required: true
        },

        dateAdded: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Prevent the same member from being added twice to one group.
groupMemberSchema.index(
    { group: 1, member: 1 },
    { unique: true }
);

module.exports = mongoose.model("GroupMember", groupMemberSchema);
