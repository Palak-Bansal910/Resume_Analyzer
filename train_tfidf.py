import os
import pickle
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

corpus = []

# Load structured CSV data
csv_data = pd.read_csv("data/skills_dataset.csv")
corpus.extend(csv_data["text"].dropna().tolist())

# Load real job descriptions
jobs_dir = "data/jobs"
for file in os.listdir(jobs_dir):
    if file.endswith(".txt"):
        with open(os.path.join(jobs_dir, file), "r", encoding="utf-8") as f:
            corpus.append(f.read())

vectorizer = TfidfVectorizer(
    stop_words="english",
    ngram_range=(1, 2),
    max_features=10000,
    sublinear_tf=True
)

vectorizer.fit(corpus)

with open("models/tfidf_hybrid.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("LEVEL 4: Hybrid TF-IDF model trained and saved.")
