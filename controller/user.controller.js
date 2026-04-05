import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import { verify } from "../utils/passwordHasher.js";

async function login(req, res) {
    const { email, password } = req.body;
    const user = await userModel.findUserByEmail(email);

    if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
    }

    const isPasswordValid = await verify(user.password, password);
    if (!isPasswordValid) {
        return res.status(401).json({ success: false, message: "Invalid password" });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

    res.cookie('token', token, {
        httpOnly: false, // Set to true for better security, false if scripts need to see it
        secure: false, // Set true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 1 day 
    });

    res.status(200).json({ success: true, message: "Login successful", token });
}

async function logout(req, res) {
    res.clearCookie('token');
    res.redirect("/admin/login");
}


export default { login, logout };

