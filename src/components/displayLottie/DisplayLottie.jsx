import React from "react";
import Lottie from "lottie-react";

export default function DisplayLottie({ animationData, className = "" }) {
  if (!animationData) return null;
  return (
    <div className={className}>
      <Lottie animationData={animationData} loop={true} autoplay={true} />
    </div>
  );
}
