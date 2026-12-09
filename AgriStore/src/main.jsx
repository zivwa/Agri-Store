import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource/roboto/latin-400.css";
import "@fontsource/roboto/latin-500.css";
import "@fontsource/roboto/latin-700.css";
import "@fontsource/roboto/latin-800.css";
import "@fontsource/roboto/latin-900.css";
import "./styles.css";
import "./product-cards.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
