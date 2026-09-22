import { AuthProvider } from "features/auth/AuthContext";
import React from "react";
import ReactDOM from "react-dom/client";
import "./app/styles/index.scss";
import { App } from "app/App";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./redux/store";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <React.StrictMode>
      <Provider store={store}>
        <AuthProvider><App /></AuthProvider>
      </Provider>
    </React.StrictMode>
  </BrowserRouter>
);
