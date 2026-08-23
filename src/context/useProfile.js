// src/hooks/useProfile.js
import { useContext } from "react";
import { ProfileContext } from "../context/ProfileContext"; // ← new import

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within ProfileProvider");
  }
  return context;
};