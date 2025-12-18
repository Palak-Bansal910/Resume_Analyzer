import pickle
import json
from pathlib import Path
from sklearn.metrics.pairwise import cosine_similarity

# ---------- Load TF-IDF model ----------
MODEL_PATH = Path("models/tfidf_hybrid.pkl")
with MODEL_PATH.open("rb") as f:
    vectorizer = pickle.load(f)

# ---------- Load skill weights ----------
WEIGHTS_PATH = Path("data/skill_weights.json")
with WEIGHTS_PATH.open("r", encoding="utf-8") as f:
    SKILL_WEIGHTS = json.load(f)

# ---------- Skill-weighted score ----------
def weighted_skill_score(resume_skills, jd_skills):
    if not jd_skills:
        return 0.0, []

    score = 0
    max_score = 0
    matched = []

    for skill in jd_skills:
        weight = SKILL_WEIGHTS.get(skill, 1)
        max_score += weight
        if skill in resume_skills:
            score += weight
            matched.append(skill)

    final_score = round((score / max_score) * 100, 2)
    return final_score, matched

# ---------- Text similarity score ----------
def tfidf_similarity(resume_text, jd_text):
    vectors = vectorizer.transform([resume_text, jd_text])
    similarity = cosine_similarity(vectors[0], vectors[1])[0][0]
    return round(similarity * 100, 2)

# ---------- Final hybrid match score ----------
def calculate_match(resume_text, jd_text, resume_skills, jd_skills):
    tfidf_score = tfidf_similarity(resume_text, jd_text)
    skill_score, matched_skills = weighted_skill_score(resume_skills, jd_skills)

    # Weighted fusion (tunable)
    final_score = round(
        (0.6 * tfidf_score) + (0.4 * skill_score), 2
    )

    return {
        "final_score": final_score,
        "tfidf_score": tfidf_score,
        "skill_score": skill_score,
        "matched_skills": matched_skills
    }
