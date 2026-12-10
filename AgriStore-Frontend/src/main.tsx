import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { CatalogueProvider } from "./context/Catalogue";
import { AuthProvider } from "./commerce/auth/AuthContext";
import { StoreProvider } from "./context/Store";
import { LanguageProvider } from "./context/Language";
import "./styles/index.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CatalogueProvider>
          <StoreProvider>
            <LanguageProvider>
              <App />
            </LanguageProvider>
          </StoreProvider>
        </CatalogueProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
