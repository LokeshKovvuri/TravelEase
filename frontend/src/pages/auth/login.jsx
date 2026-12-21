import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, TextField, IconButton, InputAdornment, Typography } from "@mui/material";
import { ArrowForwardRounded, Visibility, VisibilityOff } from "@mui/icons-material";
import useAuth from "../../context/useAuth";
import AuthShell from "../../components/layout/AuthShell";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }
    try {
      setLoading(true);
      await login(email.trim(), password);
      navigate("/home");
    } catch (err) {
      setError(err.response?.status === 401 ? "Invalid email or password. Check your details or create an account if needed." : "The account service could not be reached. It may be waking up or temporarily unavailable. Your email and password are still here; please try again shortly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back." subtitle="Sign in to discover your next journey." footer={<>New to TravelEase? <Link to="/register">Create an account</Link></>}>
      <Box component="form" onSubmit={handleLogin} className="tea-auth-fields">
        {error && <Alert severity="error" role="alert">{error}</Alert>}
        <TextField required fullWidth type="email" autoComplete="email" label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField required fullWidth label="Password" autoComplete="current-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
          slotProps={{ input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> } }} />
        {loading && <Typography role="status" sx={{fontSize:13,color:"#B8C7DB"}}>Connecting to the account service. The first sign-in after inactivity can take a minute.</Typography>}
        <Button fullWidth type="submit" variant="contained" className="tea-auth-submit" disabled={loading} endIcon={loading ? null : <ArrowForwardRounded />}>
          {loading ? <><CircularProgress size={18} color="inherit" />&nbsp; Connecting…</> : "Sign in"}
        </Button>
      </Box>
    </AuthShell>
  );
}

export default Login;
