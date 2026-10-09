import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma/client.js";
import { sendVerificationEmail } from "../prisma/email.js";

export const registerUser = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }

    await prisma.verificationCode.deleteMany({ where: { email } });

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await prisma.verificationCode.create({
      data: {
        email,
        code,
        expiresAt: new Date(Date.now() + 1000 * 60 * 10), // 10 minutes
      },
    });

    return res.status(201).json({ message: "Verification code sent" });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({ message: "Error starting registration" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    console.log("LOGIN BODY:", req.body);

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const accessToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" },
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    return res.json({ message: "Logged in" });
  } catch (err) {
    return res.status(500).json({ message: "Error logging in" });
  }
};
export const getMe = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        verified: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
  } catch (error) {
    console.error("GET ME ERROR:", error);
    return res.status(500).json({ message: "Error fetching profile" });
  }
};

export const changePassword = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { oldPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid)
      return res.status(400).json({ message: "password doesnt match" });

    const hashed = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update password" });
  }
};

export const sendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ message: "User not found" });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await prisma.verificationCode.deleteMany({ where: { email } });

    await prisma.verificationCode.create({
      data: {
        email,
        code,
        expiresAt: new Date(Date.now() + 1000 * 60 * 10),
      },
    });

    const result = await sendVerificationEmail(email, code);

    if (!result.success) {
      return res.status(500).json({ message: "Error sending email" });
    }

    res.json({ message: "Verification code sent" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending verification" });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, name, password } = req.body;

    /* const record = await prisma.verificationCode.findFirst({
      where: { email, code },
    });
    if (!record) return res.status(400).json({ message: "Invalid code" });
    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "Code expired already" });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }
*/
    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashed, name, verified: true },
    });

    //await prisma.verificationCode.deleteMany({ where: { email } });

    return res.json({
      message: "Email verified and user created",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error verifying email" });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await prisma.user.findUnique({ where: { email: email } });
    if (email !== user.email) {
      return res.json({ message: "invalid credentials" });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await prisma.passwordResetCode.create({
      data: {
        email,
        code,
        expiresAt: new Date(Date.now() + 1000 * 60 * 10),
      },
    });

    const sentEmail = await sendVerificationEmail(email, code);
    if (!sentEmail.success) {
      return res.json({ message: "error sending reset code" });
    }
    res.json({ message: "Reset code sent" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error sente reset password" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return res.json({ message: "incorrect email address" });
    }

    const record = await prisma.passwordResetCode.findFirst({
      where: { email, code },
    });
    if (!record) return res.status(400).json({ message: "Invalid code" });
    if (record.expiresAt < new Date())
      return res.status(400).json({ message: "Code expired already" });

    const hashed = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { email },
      data: { password: hashed },
    });
    await prisma.passwordResetCode.deleteMany({ where: { email } });

    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error resetting password" });
  }
};

export async function seedInitialUser() {
  try {
    const email = "limprevil35@gmail.com";

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.log("Seed user already exists, skipping...");
      return;
    }

    const hashed = await bcrypt.hash("23Leomessi#23", 10);

    await prisma.user.create({
      data: {
        email,
        password: hashed,
        name: "Admin",
        verified: true,
      },
    });

    console.log("Seed user created successfully");
  } catch (err) {
    console.error("Error seeding initial user:", err);
  }
}

export async function devLoginSeedUser(req, res) {
  try {
    const email = "limprevil35@gmail.com";

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(400).json({ message: "Seed user not found" });
    }

    const accessToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" },
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });

    return res.json({ message: "Seed user logged in", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error logging in seed user" });
  }
}
