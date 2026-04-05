import crypto from "crypto";
import { promisify } from "util";

const pbkdf2Promise = promisify(crypto.pbkdf2);

/**
 * Verifies an ASP.NET Identity V3 password hash.
 * @param {string} hashedPassword - The Base64 encoded hash string from the database.
 * @param {string} password - The plain text password from the user.
 * @returns {Promise<boolean>}
 */
export async function verify(hashedPassword, password) {
    if (!hashedPassword || !password) return false;

    try {
        const buffer = Buffer.from(hashedPassword, "base64");

        // Format: 0x01 | PRF (4) | Iteration Count (4) | Salt Size (4) | Salt | Hash
        if (buffer[0] !== 0x01) {
            console.error("Unknown password hash version");
            return false;
        }

        const prf = buffer.readInt32BE(1); // 0 = HMACSHA1, 1 = HMACSHA256, 2 = HMACSHA512
        const iterations = buffer.readInt32BE(5);
        const saltSize = buffer.readInt32BE(9);
        const salt = buffer.subarray(13, 13 + saltSize);
        const subkey = buffer.subarray(13 + saltSize);

        // Determine PRF algorithm
        let algorithm = "sha1";
        if (prf === 1) algorithm = "sha256";
        else if (prf === 2) algorithm = "sha512";

        const derivedSubkey = await pbkdf2Promise(
            password,
            salt,
            iterations,
            subkey.length,
            algorithm
        );

        return crypto.timingSafeEqual(subkey, derivedSubkey);

    } catch (error) {
        console.error("Password verification error:", error);
        return false;
    }
}
