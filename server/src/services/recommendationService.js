import User from "../models/User.js";

export const getRecommendationsFromAI = async (userId) => {
  const allUsers = await User.find().select("-passwordHash");
  const response = await fetch(`${process.env.AI_SERVICE_URL}/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId,
      users: allUsers.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        skills: u.skills,
        interests: u.interests,
        goals: u.goals,
        eventId: u.eventId?.toString(),
      })),
    }),
  });

  if (!response.ok) throw new Error("AI service request failed");
  return response.json();
};
