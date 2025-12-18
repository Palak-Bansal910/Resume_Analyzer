import pandas as pd

skills_db = pd.read_csv("data/skills_dataset.csv")["skill"].tolist()

def extract_skills(text):
    extracted = []
    for skill in skills_db:
        if skill in text:
            extracted.append(skill)
    return list(set(extracted))
def extract_skills_from_resume(resume_text):
    return extract_skills(resume_text)
def extract_skills_from_job_description(job_description_text):
    return extract_skills(job_description_text)
def extract_skills_from_linkedin_profile(profile_text):
    return extract_skills(profile_text)
def extract_skills_from_cover_letter(cover_letter_text):
    return extract_skills(cover_letter_text)
def extract_skills_from_portfolio_description(portfolio_text):
    return extract_skills(portfolio_text)

if __name__ == "__main__":
    sample_text = "Experienced in Python, Data Analysis, and Machine Learning."
    print(extract_skills(sample_text))


    