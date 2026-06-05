const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");

const listUsers = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const search = req.query.search || "";

  const query = {
    role: "sales_officer",
    $or: [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { employeeId: { $regex: search, $options: "i" } },
    ],
  };

  const [items, total] = await Promise.all([
    User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(query),
  ]);

  res.json({
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, employeeId, password, role = "sales_officer" } = req.body;

  if (!name || !email || !employeeId || !password) {
    res.status(400);
    throw new Error("Name, email, employee ID and password are required");
  }

  if (!["admin", "sales_officer"].includes(role)) {
    res.status(400);
    throw new Error("Invalid role");
  }

  const existing = await User.findOne({
    $or: [{ email: email.toLowerCase() }, { employeeId }],
  });

  if (existing) {
    res.status(409);
    throw new Error("User with this email or employee ID already exists");
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    employeeId,
    password,
    role,
  });

  res.status(201).json({
    id: user._id,
    name: user.name,
    email: user.email,
    employeeId: user.employeeId,
    role: user.role,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { name, email, employeeId, role } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (email && email.toLowerCase() !== user.email) {
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      res.status(409);
      throw new Error("Email already in use");
    }
  }

  if (employeeId && employeeId !== user.employeeId) {
    const existingEmployee = await User.findOne({ employeeId });
    if (existingEmployee) {
      res.status(409);
      throw new Error("Employee ID already in use");
    }
  }

  user.name = name ?? user.name;
  user.email = email ? email.toLowerCase() : user.email;
  user.employeeId = employeeId ?? user.employeeId;
  if (role && ["admin", "sales_officer"].includes(role)) {
    user.role = role;
  }

  const updated = await user.save();

  res.json({
    id: updated._id,
    name: updated.name,
    email: updated.email,
    employeeId: updated.employeeId,
    role: updated.role,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (req.user.id === req.params.id) {
    res.status(400);
    throw new Error("You cannot delete your own account");
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  await user.deleteOne();
  res.json({ message: "User deleted successfully" });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    res.status(400);
    throw new Error("New password must be at least 6 characters");
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.password = password;
  await user.save();

  res.json({ message: "Password reset successfully" });
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  resetPassword,
};
