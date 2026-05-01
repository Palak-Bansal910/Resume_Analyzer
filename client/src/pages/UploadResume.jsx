import { AlertCircle, FileUp, Loader2, UploadCloud } from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../context/AuthContext";
import api from "../services/api";

export default function UploadResume() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const acceptFile = useCallback((candidate) => {
    if (!candidate) return;
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    if (!allowed.includes(candidate.type)) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }
    setError("");
    setFile(candidate);
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setError("Choose a resume file first.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);

    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      navigate(`/results/${data.resume._id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to analyze resume"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]" onSubmit={onSubmit}>
      <section className="panel p-6">
        <h1 className="text-2xl font-bold">Upload resume</h1>
        <p className="mt-2 text-sm text-ink/60 dark:text-white/60">
          PDF and DOCX files are supported.
        </p>

        <label
          className={`mt-6 grid min-h-[280px] cursor-pointer place-items-center rounded-lg border-2 border-dashed p-6 text-center transition ${
            dragging ? "border-mint bg-mint/10" : "border-ink/15 dark:border-white/15"
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            acceptFile(event.dataTransfer.files[0]);
          }}
        >
          <input
            className="sr-only"
            type="file"
            accept=".pdf,.docx"
            onChange={(event) => acceptFile(event.target.files[0])}
          />
          <span>
            <UploadCloud className="mx-auto text-mint" size={44} />
            <span className="mt-4 block font-semibold">
              {file ? file.name : "Drop your resume here"}
            </span>
            <span className="mt-1 block text-sm text-ink/55 dark:text-white/55">
              Click to browse or drag and drop
            </span>
          </span>
        </label>
      </section>

      <section className="panel p-6">
        <h2 className="text-2xl font-bold">Job description</h2>
        <textarea
          className="input mt-6 min-h-[280px] resize-y"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          placeholder="Paste the target job description here..."
          minLength={30}
          maxLength={15000}
          required
        />

        {error && (
          <div className="mt-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <button className="btn-primary mt-5 w-full" disabled={loading} type="submit">
          {loading ? <Loader2 className="animate-spin" size={18} /> : <FileUp size={18} />}
          Analyze resume
        </button>
      </section>
    </form>
  );
}
