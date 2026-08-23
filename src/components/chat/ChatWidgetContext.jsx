import { createContext, useContext } from "react";

export const ChatWidgetContext = createContext(null);

export const useChatWidget = () => useContext(ChatWidgetContext);