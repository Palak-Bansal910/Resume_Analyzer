import streamlit as st
from utils.pdf_parser import extract_text_from_pdf
from utils.skill_extractor import extract_skills
from utils.matcher import calculate_match

# ---------------- PAGE CONFIG ----------------
st.set_page_config(
    page_title="AI Resume Analyzer",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ---------------- SIDEBAR ----------------
st.sidebar.title("📌 Resume Analyzer")
page = st.sidebar.radio(
    "Navigate",
    ["Dashboard", "Resume Analyzer", "Skill Gap Analysis", "Insights"]
)

st.sidebar.markdown("---")
st.sidebar.markdown("👩‍💻 Developed by **Palak**")
st.sidebar.markdown("[GitHub](https://github.com)")
st.sidebar.markdown("[LinkedIn](https://www.linkedin.com)")
st.sidebar.markdown("---")
st.sidebar.markdown("© 2025 AI Resume Analyzer")

# ---------------- SESSION STATE ----------------
defaults = {
    "analyzed": False,
    "resume_skills": [],
    "jd_skills": [],
    "missing_skills": [],
    "match_score": 0,
    "tfidf_score": 0,
    "skill_score": 0,
    "matched_skills": []
}

for key, value in defaults.items():
    if key not in st.session_state:
        st.session_state[key] = value

# ---------------- COMMON INPUTS ----------------
def get_inputs():
    resume = st.file_uploader("📄 Upload Resume (PDF)", type=["pdf"])
    jd = st.text_area("📝 Paste Job Description", height=200)
    return resume, jd


# =================================================
# 🟢 DASHBOARD PAGE
# =================================================
if page == "Dashboard":
    st.title("📊 Resume Analyzer Dashboard")

    if not st.session_state.analyzed:
        st.info("Upload a resume and job description to view dashboard insights.")
    else:
        col1, col2, col3 = st.columns(3)
        col1.metric("Final Match Score", f"{st.session_state.match_score}%")
        col2.metric("Skills Found", len(st.session_state.resume_skills))
        col3.metric("Missing Skills", len(st.session_state.missing_skills))

        st.progress(st.session_state.match_score / 100)

        st.subheader("📌 Score Breakdown")
        b1, b2 = st.columns(2)
        b1.metric("TF-IDF Similarity", f"{st.session_state.tfidf_score}%")
        b2.metric("Skill Match Score", f"{st.session_state.skill_score}%")

        st.subheader("📌 Skill Overview")
        c1, c2 = st.columns(2)

        with c1:
            st.markdown("### ✅ Resume Skills")
            st.write(st.session_state.resume_skills)

        with c2:
            st.markdown("### ❌ Missing Skills")
            st.write(st.session_state.missing_skills)


# =================================================
# 🔵 RESUME ANALYZER PAGE
# =================================================
elif page == "Resume Analyzer":
    st.title("📄 Resume Analyzer")

    resume, jd = get_inputs()
    analyze_btn = st.button("🔍 Analyze Resume")

    if analyze_btn:
        if resume and jd:
            resume_text = extract_text_from_pdf(resume)
            jd_text = jd.lower()

            resume_skills = extract_skills(resume_text)
            jd_skills = extract_skills(jd_text)

            result = calculate_match(
                resume_text,
                jd_text,
                resume_skills,
                jd_skills
            )

            missing_skills = list(set(jd_skills) - set(resume_skills))

            # Save to session
            st.session_state.analyzed = True
            st.session_state.resume_skills = resume_skills
            st.session_state.jd_skills = jd_skills
            st.session_state.missing_skills = missing_skills
            st.session_state.match_score = result["final_score"]
            st.session_state.tfidf_score = result["tfidf_score"]
            st.session_state.skill_score = result["skill_score"]
            st.session_state.matched_skills = result["matched_skills"]

            st.success("Analysis completed! View results in Dashboard.")
        else:
            st.warning("Please upload a resume and paste a job description.")


# =================================================
# 🟡 SKILL GAP ANALYSIS PAGE
# =================================================
elif page == "Skill Gap Analysis":
    st.title("🧠 Skill Gap Analysis")

    if not st.session_state.analyzed:
        st.info("Analyze a resume first to view skill gaps.")
    else:
        st.subheader("📚 Job Description Skills")
        st.write(st.session_state.jd_skills)

        st.subheader("❌ Skills You Need to Improve")
        if st.session_state.missing_skills:
            for skill in st.session_state.missing_skills:
                st.warning(skill)
        else:
            st.success("Great! No major skill gaps detected.")


# =================================================
# 🟣 INSIGHTS PAGE
# =================================================
elif page == "Insights":
    st.title("📈 Resume Insights & Suggestions")

    if not st.session_state.analyzed:
        st.info("Analyze a resume to unlock insights.")
    else:
        score = st.session_state.match_score

        if score >= 80:
            st.success("🔥 Excellent match! Your resume aligns well with the job.")
        elif score >= 60:
            st.warning("⚠️ Moderate match. Some improvements recommended.")
        else:
            st.error("❗ Low match. Significant improvements required.")

        st.markdown("### 💡 Improvement Suggestions")
        st.markdown(
            """
            - Add missing **high-weight skills** first  
            - Use job-specific terminology in project descriptions  
            - Quantify achievements (metrics > adjectives)  
            - Align resume summary with job role  
            """
        )


# ---------------- FOOTER ----------------
st.markdown("<hr style='border:1px solid #eee'>", unsafe_allow_html=True)
st.markdown(
    "<center>🚀 AI Resume Analyzer — Built for smart career decisions</center>",
    unsafe_allow_html=True
)
