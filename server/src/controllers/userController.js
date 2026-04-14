import User from "../models/User.js";

export const getUsers = async (req, res) => {
  try {
    const { eventId, skills, interests, goals, search, page = 1, limit = 10 } = req.query;
    const pageNumber = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 50);
    const query = {};
    if (eventId) query.eventId = eventId;
    if (skills) query.skills = { $in: skills.split(",").map((v) => v.trim()) };
    if (interests) query.interests = { $in: interests.split(",").map((v) => v.trim()) };
    if (goals) query.goals = { $in: goals.split(",").map((v) => v.trim()) };
    if (search) query.$text = { $search: search };

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-passwordHash")
        .populate("eventId")
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize)
        .sort({ createdAt: -1 }),
      User.countDocuments(query),
    ]);

    return res.json({
      data: users,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-passwordHash").populate("eventId");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
};
