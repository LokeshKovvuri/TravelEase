import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";

import api from "../../services/api";
import { checkAuthReadiness } from "../../services/authservice";
import AuthShell from "../../components/layout/AuthShell";
import { ArrowForwardRounded, Visibility, VisibilityOff } from "@mui/icons-material";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || success) return;

    setError("");
    setSuccess("");

    if (
      !form.first_name.trim() ||
      !form.last_name.trim() ||
      !form.email.trim() ||
      !form.password
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await checkAuthReadiness();
      await api.post("/auth/register", {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      setSuccess(
        "Registration successful. Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/");
      }, 1200);
    } catch (error) {
      const message =
        error.response?.status === 409 ? "An account with this email already exists. Please sign in." : error.response?.status === 422 ? "Check the account details and password requirements." : "The account service may be waking up or temporarily unavailable. Please try again shortly.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Start your adventure." subtitle="Create your TEA account to explore, plan and save your journeys." footer={<>Already have an account? <Link to="/">Sign in</Link></>}>
      <Box component="form" onSubmit={handleSubmit} className="tea-auth-fields">
        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}
        <div className="tea-auth-name-fields">
          <TextField fullWidth label="First name" name="first_name" autoComplete="given-name" value={form.first_name} onChange={handleChange} required />
          <TextField fullWidth label="Last name" name="last_name" autoComplete="family-name" value={form.last_name} onChange={handleChange} required />
        </div>
        <TextField fullWidth label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
        <TextField fullWidth label="Password" name="password" autoComplete="new-password" type={showPassword ? "text" : "password"} value={form.password} onChange={handleChange} required
          slotProps={{ input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? "Hide password" : "Show password"} edge="end" onClick={() => setShowPassword((v) => !v)}>{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> } }} />
        <TextField fullWidth label="Confirm password" name="confirm_password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={form.confirm_password} onChange={handleChange} required />
        <Button fullWidth type="submit" variant="contained" className="tea-auth-submit" disabled={loading || !!success} endIcon={loading ? null : <ArrowForwardRounded />}>
          {loading ? <CircularProgress size={22} color="inherit" /> : "Create account"}
        </Button>
      </Box>
    </AuthShell>
  );
}

export default Register;
