/**
 * This file is the entry point for the React app, it sets up the root
 * element and renders the App component to the DOM.
 *
 * It is included in `src/index.html`.
 */

import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./i18n";

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <Suspense fallback={<div className="min-h-screen bg-[#f8fafc]" aria-busy="true" />}>
      <App />
    </Suspense>
  </StrictMode>
);

// https://bun.com/docs/bundler/hot-reloading#import-meta-hot-data
(import.meta.hot.data.root ??= createRoot(elem)).render(app);
