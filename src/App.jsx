import { useContext } from "react";
import { FaMicrophone } from "react-icons/fa";
import { datacontext } from "./context/UserContext"; // ✅ make sure filename matches case
import ai from "./assets/ai.png";
import si from "./assets/speak.gif";
import aigif from "./assets/aiVoice.gif";
import "./App.css";

function App() {
  const { recognition, speaking, setSpeaking, prompt, response, setPrompt } =
    useContext(datacontext);

  const handleMicClick = () => {
    setPrompt(""); // ✅ clear previous prompt immediately
    setSpeaking(true);
    recognition.start();
  };

  return (
    <div className="main">
      <img src={ai} alt="AI" id="shifra" />
      <span>I'm Gemini, your advanced virtual assistant</span>

      {/* Mic button when not speaking */}
      {!speaking ? (
        <button onClick={handleMicClick}>
          Click here <FaMicrophone />
        </button>
      ) : (
        <div className="response">
          {/* AI speaking */}
          {response ? (
            <>
              <img src={aigif} alt="AI Speaking" id="aigif" />
              <p className="response-text">{response}</p>
            </>
          ) : (
            <>
              {/* Listening animation */}
              <img src={si} alt="Listening" id="speaking" />
              <p>{prompt}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;




