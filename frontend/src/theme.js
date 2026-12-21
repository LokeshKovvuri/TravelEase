import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",

    primary: {
      main: "#8675ff",
    },

    secondary: {
      main: "#8B5CF6",
    },

    background: {
      default: "#090f1e",
      paper: "#111b2e",
    },

    text: {
      primary: "#FFFFFF",
      secondary: "#a5b0c4",
    },

    success: {
      main: "#22C55E",
    },

    warning: {
      main: "#F59E0B",
    },
  },

  typography: {
    fontFamily: "'Poppins', sans-serif",

    h1: {
      fontWeight: 700,
    },

    h2: {
      fontWeight: 700,
    },

    h3: {
      fontSize: "clamp(1.85rem, 3.2vw, 3rem)",
      lineHeight: 1.18,
      letterSpacing: "-.035em",
      fontWeight: 700,
    },

    h4: {
      fontWeight: 700,
    },

    h5: {
      fontWeight: 600,
    },

    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 8,
  },
});

export default theme;