import React, { createContext, useState } from "react";
import run from "../gemini";

export const datacontext = createContext();

function UserContextProvider({ children }) {
  const [speaking, setSpeaking] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");

  // ---------- SPEAK FUNCTION ----------
  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";

    setSpeaking(true);
    setResponse(text);

    utterance.onstart = () => setSpeaking(true);

    utterance.onend = () => {
      setTimeout(() => {
        setResponse("");
        setPrompt(""); // ✅ clear old prompt
        setSpeaking(false);
      }, 2000);
    };

    window.speechSynthesis.speak(utterance);
  };

  // ---------- AI RESPONSE ----------
  async function aiResponse(promptText) {
    let text = await run(promptText);
    let newText = text
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/\n/g, " ")
      .replace(/google/gi, "krishana gopal")
      .replace(/gopaal/gi, "krishana gopal")
      .replace(/krishana/gi, "krishana gopal");

    speak(newText);
  }

  // ---------- SPEECH RECOGNITION ----------
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech Recognition is not supported in your browser.");
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => setSpeaking(true);
  recognition.onend = () => setSpeaking(false);
  recognition.onerror = (e) => console.error("Recognition error:", e.error);

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    setPrompt(transcript);
    takeCommand(transcript);
  };

  // ---------- COMMAND HANDLER ----------
  function takeCommand(command) {
    const cmd = command.toLowerCase();

    if (cmd.includes("hello")) speak("Hello, how can I help you?");
    else if (cmd.includes("who are you"))
      speak("I am your virtual assistant created by Krishana Gopal.");
    else if (cmd.includes("open") && cmd.includes("youtube")) {
      speak("Opening YouTube");
      window.open("https://www.youtube.com", "_blank");
    } else if (cmd.includes("open") && cmd.includes("google")) {
      speak("Opening Google");
      window.open("https://www.google.com", "_blank");
    } else if (cmd.includes("open") && cmd.includes("whatsapp")) {
      speak("Opening WhatsApp");
      window.open("https://web.whatsapp.com/", "_blank");
    } else if (cmd.includes("what's the time")) {
      const date = new Date();
      speak(`The time is ${date.getHours()}:${date.getMinutes()}`);
    } else if (cmd.includes("what's the date")) {
      const date = new Date();
      speak(
        `The date is ${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`
      );
    } else {
      aiResponse(cmd);
    }
  }

  return (
    <datacontext.Provider
      value={{
        recognition,
        speak,
        speaking,
        setSpeaking,
        aiResponse,
        prompt,
        setPrompt,
        response,
        setResponse,
      }}
    >
      {children}
    </datacontext.Provider>
  );
}

export default UserContextProvider;





