import { useCallback, useEffect, useMemo, useState } from "react";
import { PeopleOSContext } from "./PeopleOSContext.types";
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

  const value = useMemo(() => ({
    commandOpen,
    setCommandOpen,
    aiOpen,
    setAiOpen,
    aiContext,
    openAI,
    workState,
    updateWorkItem,
  }), [commandOpen, aiOpen, aiContext, openAI, workState, updateWorkItem]);

  return <PeopleOSContext.Provider value={value}>{children}</PeopleOSContext.Provider>;
}
