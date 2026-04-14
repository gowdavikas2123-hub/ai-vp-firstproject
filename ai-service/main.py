from fastapi import FastAPI
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(title="NetConnect AI Recommendation Service")


class UserPayload(BaseModel):
    id: str
    name: str
    skills: list[str] = []
    interests: list[str] = []
    goals: list[str] = []
    eventId: str | None = None


class RecommendationRequest(BaseModel):
    userId: str
    users: list[UserPayload]


def profile_text(user: UserPayload) -> str:
    return " ".join(user.skills + user.interests + user.goals).strip()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/recommend")
def recommend(req: RecommendationRequest):
    users = req.users
    target = next((u for u in users if u.id == req.userId), None)
    if target is None:
        return {"recommendations": []}

    same_event = [u for u in users if u.eventId == target.eventId]
    if len(same_event) <= 1:
        return {"recommendations": []}

    texts = [profile_text(u) for u in same_event]
    vectorizer = TfidfVectorizer(stop_words="english")
    matrix = vectorizer.fit_transform(texts)

    target_idx = next(i for i, u in enumerate(same_event) if u.id == req.userId)
    sims = cosine_similarity(matrix[target_idx], matrix).flatten()

    scored = []
    for i, user in enumerate(same_event):
        if user.id == req.userId:
            continue
        scored.append({"userId": user.id, "name": user.name, "score": float(sims[i])})

    scored.sort(key=lambda x: x["score"], reverse=True)
    return {"recommendations": scored[:5]}
