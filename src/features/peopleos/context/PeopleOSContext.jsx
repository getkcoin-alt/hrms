import { useCallback, useEffect, useMemo, useState } from "react";
import { PeopleOSContext } from "./PeopleOSContext.types";
import {
  COUNTRY_WORKSPACE_STORAGE_KEY,
  getCountryWorkspace,
  readStoredCountryId,
} from "../data/countryOperatingModels";
const WORK_STATE_KEY = "scriza-peopleos-work-state-v1";

const readWorkState = () => {
  try {
    return JSON.parse(localStorage.getItem(WORK_STATE_KEY) || "{}");
  } catch {
    return {};
  }
};

export function PeopleOSProvider({ children }) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiContext, setAiContext] = useState({});
  const [workState, setWorkState] = useState(readWorkState);
  const [countryId, setCountryIdState] = useState(readStoredCountryId);

  useEffect(() => {
    const handleKeyboard = (event) => {
      const target = event.target;
      const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      } else if (event.key === "/" && !isTyping) {
        event.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, []);

  const openAI = useCallback((context = {}) => {
    setAiContext(context);
    setAiOpen(true);
  }, []);

  const updateWorkItem = useCallback((id, status) => {
    setWorkState((previous) => {
      const next = { ...previous, [id]: status };
      localStorage.setItem(WORK_STATE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setCountryId = useCallback((nextCountryId) => {
    const next = getCountryWorkspace(nextCountryId);
    localStorage.setItem(COUNTRY_WORKSPACE_STORAGE_KEY, next.id);
    setCountryIdState(next.id);
  }, []);

  const country = useMemo(() => getCountryWorkspace(countryId), [countryId]);

  const value = useMemo(() => ({
    commandOpen,
    setCommandOpen,
    aiOpen,
    setAiOpen,
    aiContext,
    openAI,
    workState,
    updateWorkItem,
    countryId,
    country,
    setCountryId,
  }), [commandOpen, aiOpen, aiContext, openAI, workState, updateWorkItem, countryId, country, setCountryId]);

  return <PeopleOSContext.Provider value={value}>{children}</PeopleOSContext.Provider>;
}
