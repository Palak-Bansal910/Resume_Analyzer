import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { getApiErrorMessage, useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(values);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to log in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthForm
      mode="login"
      values={values}
      error={error}
      loading={loading}
      onChange={(event) => setValues({ ...values, [event.target.name]: event.target.value })}
      onSubmit={onSubmit}
    />
  );
}
