const bcrypt = require("bcryptjs");
const User = require("../models/User");

const seedDefaultAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "admin@tabsy.com").toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== "admin") {
      existing.role = "admin";
      await existing.save();
    }
    return;
  }
  const password = process.env.ADMIN_PASSWORD || "Admin@12345";
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({
    name: process.env.ADMIN_NAME || "Platform Admin",
    email,
    passwordHash,
    role: "admin",
    onboardingComplete: true,
    emailVerified: true,
  });
  console.log(`✅ Default admin created: ${email}`);
};

module.exports = { seedDefaultAdmin };