
const Counter = require("../models/Counter");

const generateId = async (type) => {
    const formats = {
        member: "JGNM-2027-",
        group: "JGNM-GRP-"
    };

    if (!formats[type]) {
        throw new Error("Invalid ID type.");
    }

    const counterId = `jgnm_${type}`;

    const counter = await Counter.findOneAndUpdate(
        { _id: counterId },
        { $inc: { sequence: 1 } },
        {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true
        }
    );

    return `${formats[type]}${String(counter.sequence).padStart(6, "0")}`;
};

module.exports = generateId;
