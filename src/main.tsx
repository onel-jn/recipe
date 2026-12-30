import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/libre-caslon-text/latin-400.css";
import { App } from "./App";
import "./styles/index.scss";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
