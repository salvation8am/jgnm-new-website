
const crypto = require("crypto");

const encryptIdentity = (value) => {
    if (!value) {
        return undefined;
    }

    const key = Buffer.from(
        process.env.IDENTITY_ENCRYPTION_KEY,
        "hex"
    );

    if (key.length !== 32) {
        throw new Error(
            "IDENTITY_ENCRYPTION_KEY must be a 32-byte hexadecimal key."
        );
    }

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        "aes-256-gcm",
        key,
        iv
    );

    let encrypted = cipher.update(
        String(value).trim(),
        "utf8",
        "hex"
    );

    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
};

module.exports = encryptIdentity;
