import React, { createContext, useState } from "react";
import run from "../gemini";

export const datacontext = createContext();

function UserContextProvider({ children }) {
  const [speaking, setSpeaking] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");

  // ---------- SPEAK FUNCTION ----------
  const speak = (text) => {
    if (!text) {
      console.error("Nothing to speak.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";

    setSpeaking(true);
    setResponse(text);

    utterance.onstart = () => {
      setSpeaking(true);
    };

    utterance.onend = () => {
      setTimeout(() => {
        setResponse("");
        setPrompt("");
        setSpeaking(false);
      }, 2000);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  // ---------- AI RESPONSE ----------
 async function aiResponse(promptText) {
  try {
    const text = await run(promptText);

    console.log("Gemini response:", text);

    if (!text || typeof text !== "string") {
      console.error("Gemini returned an invalid response:", text);
      speak("Sorry, I couldn't get a response from Gemini.");
      return;
    }

    const newText = text
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/\n/g, " ")
      .replace(/google/gi, "Krishana Gopal")
      .replace(/gopaal/gi, "Krishana Gopal");

    speak(newText);

  } catch (error) {
    console.error("AI Response Error:", error);
    speak("Sorry, something went wrong.");
  }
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

  recognition.onstart = () => {
    setSpeaking(true);
  };

  recognition.onend = () => {
    setSpeaking(false);
  };

  recognition.onerror = (e) => {
    console.error("Recognition error:", e.error);
    setSpeaking(false);
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;

    setPrompt(transcript);

    takeCommand(transcript);
  };

  // ---------- COMMAND HANDLER ----------
  function takeCommand(command) {
    const cmd = command.toLowerCase();

    if (cmd.includes("hello")) {
      speak("Hello, how can I help you?");
    }

    else if (cmd.includes("who are you")) {
      speak(
        "I am your virtual assistant created by Krishana Gopal."
      );
    }

    else if (cmd.includes("open") && cmd.includes("youtube")) {
      speak("Opening YouTube");
      window.open("https://www.youtube.com", "_blank");
    }

    else if (cmd.includes("open") && cmd.includes("google")) {
      speak("Opening Google");
      window.open("https://www.google.com", "_blank");
    }

    else if (cmd.includes("open") && cmd.includes("whatsapp")) {
      speak("Opening WhatsApp");
      window.open("https://web.whatsapp.com/", "_blank");
    }

    else if (cmd.includes("what's the time")) {
      const date = new Date();

      speak(
        `The time is ${date.getHours()}:${String(
          date.getMinutes()
        ).padStart(2, "0")}`
      );
    }

    else if (cmd.includes("what's the date")) {
      const date = new Date();

      speak(
        `The date is ${date.getDate()}/${
          date.getMonth() + 1
        }/${date.getFullYear()}`
      );
    }

    else {
      aiResponse(command);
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



