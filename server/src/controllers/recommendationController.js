import { getRecommendationsFromAI } from "../services/recommendationService.js";

export const getRecommendations = async (req, res) => {
  try {
    const data = await getRecommendationsFromAI(req.params.userId);
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch recommendations", error: error.message });
  }
};
