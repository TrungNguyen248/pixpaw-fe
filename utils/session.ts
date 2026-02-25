import { v4 as uuidv4 } from "uuid";

export const getOrCreateSessionId = (): string => {
  if (typeof window === "undefined") return ""; // Server side

  let sessionId = localStorage.getItem("device_session_id");
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem("device_session_id", sessionId);
  }
  return sessionId;
};
