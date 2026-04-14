const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "name, email, password are required" });
  if (!isEmail(email)) return res.status(400).json({ message: "Invalid email format" });
  if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
  return next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "email and password are required" });
  return next();
};

export const validateSendInterest = (req, res, next) => {
  const { receiverId } = req.body;
  if (!receiverId) return res.status(400).json({ message: "receiverId is required" });
  return next();
};

export const validateSendMessage = (req, res, next) => {
  const { receiverId, content } = req.body;
  if (!receiverId) return res.status(400).json({ message: "receiverId is required" });
  if (!content || !String(content).trim()) return res.status(400).json({ message: "Message content is required" });
  if (String(content).length > 1000) return res.status(400).json({ message: "Message too long" });
  return next();
};
