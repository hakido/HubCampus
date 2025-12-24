// src/App.jsx

import React from "react";
import { BrowserRouter } from "react-router-dom";

import AppRouter from "./AppRouter";
import { NavigationProvider } from "./context/NavigationContext";
import RBACLoader from "./RBACLoader";

export default function App() {
  return (
    <BrowserRouter>
      <NavigationProvider>
        <RBACLoader>
          <AppRouter />
        </RBACLoader>
      </NavigationProvider>
    </BrowserRouter>
  );
}
