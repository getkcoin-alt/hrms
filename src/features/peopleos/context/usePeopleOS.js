import { useContext } from "react";
import { PeopleOSContext } from "./PeopleOSContext.types";

export function usePeopleOS() {
  const context = useContext(PeopleOSContext);
  if (!context) throw new Error("usePeopleOS must be used within PeopleOSProvider");
  return context;
}

