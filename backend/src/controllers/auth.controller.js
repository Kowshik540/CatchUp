import { sendWelcomeEmail } from "../emails/emailHandlers.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { ENV } from "../lib/env.js";
import cloudinary from "../lib/cloudinary.js";

export const signup = async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const savedUser = await User.create({ fullName, email, password: hashedPassword });
    generateToken(savedUser._id, res);

    res.status(201).json({
      _id: savedUser._id,
      fullName: savedUser.fullName,
      email: savedUser.email,
      profilePic: savedUser.profilePic,
      about: savedUser.about,
      lastSeen: savedUser.lastSeen,
    });

    try { await sendWelcomeEmail(savedUser.email, savedUser.fullName, ENV.CLIENT_URL); } catch (_) {}
  } catch (error) {
    console.error("signup:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    user.lastSeen = null;
    await user.save();
    generateToken(user._id, res);
    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      profilePic: user.profilePic,
      about: user.about,
      lastSeen: user.lastSeen,
    });
  } catch (error) {
    console.error("login:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = async (req, res) => {
  try {
    if (req.cookies.jwt) {
      try {
        const jwt = await import("jsonwebtoken");
        const decoded = jwt.default.verify(req.cookies.jwt, ENV.JWT_SECRET);
        if (decoded?.userId) {
          await User.findByIdAndUpdate(decoded.userId, { lastSeen: new Date() });
        }
      } catch (_) {}
    }
  } catch (_) {}
  res.cookie("jwt", "", { maxAge: 0 });
  res.status(200).json({ message: "Logged out successfully" });
};

export const updateProfile = async (req, res) => {
  try {
    const { profilePic, fullName, about } = req.body;
    const userId = req.user._id;
    const updateData = {};

    if (fullName?.trim().length >= 2) updateData.fullName = fullName.trim();
    if (about !== undefined) updateData.about = about.trim().slice(0, 200);
    if (profilePic) {
      const up = await cloudinary.uploader.upload(profilePic);
      updateData.profilePic = up.secure_url;
    }

    if (!Object.keys(updateData).length) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).select("-password");
    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("updateProfile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/auth/block/:userId
export const blockUser = async (req, res) => {
  try {
    const myId = req.user._id;
    const { userId } = req.params;

    if (myId.toString() === userId) {
      return res.status(400).json({ message: "Cannot block yourself" });
    }

    await User.findByIdAndUpdate(myId, { $addToSet: { blockedUsers: userId } });
    res.status(200).json({ message: "User blocked" });
  } catch (error) {
    console.error("blockUser:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/auth/unblock/:userId
export const unblockUser = async (req, res) => {
  try {
    const myId = req.user._id;
    const { userId } = req.params;
    await User.findByIdAndUpdate(myId, { $pull: { blockedUsers: userId } });
    res.status(200).json({ message: "User unblocked" });
  } catch (error) {
    console.error("unblockUser:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
