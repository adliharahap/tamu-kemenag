"use client";

import { Provider } from "react-redux";
// 1. Import persistor dari store Anda
import { store, persistor } from "../store"; 
import AuthListener from "./AuthListener";
// 2. Import PersistGate
import { PersistGate } from "redux-persist/integration/react";

export default function ClientProvider({ children }) {
  return (
    <Provider store={store}>
      {/* 3. Bungkus AuthListener dengan PersistGate */}
      <PersistGate loading={null} persistor={persistor}>
        <AuthListener>{children}</AuthListener>
      </PersistGate>
    </Provider>
  );
}