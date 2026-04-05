import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function findUserByEmail(email) {
    const user = await prisma.AspNetUsers.findFirst({
        where: {
            Email: email
        }
    });

    if (user) {
        user.password = user.PasswordHash;
    }

    return user;
}

export default { findUserByEmail }