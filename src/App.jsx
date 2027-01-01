import React from "react";
import { MotionConfig } from "framer-motion";
import "./App.scss";
import Main from "./containers/Main.jsx";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Main />
    </MotionConfig>
  );
}
