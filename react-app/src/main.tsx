import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { count } from "./lib/count";

// One visit per time the page is opened (lib/count.ts: a fixed name, nothing from the address).
count();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
