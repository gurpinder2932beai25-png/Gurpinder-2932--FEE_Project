<<<<<<< HEAD
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

// a pretend terminal, it only understands a handful of commands
export default function TerminalApp({ onOpenApp }) {
  const { user } = useAuth();
  const userName = user ? user.fullName.split(" ")[0].toLowerCase() : "guest";

=======
import { useState } from "react";

// a pretend terminal, it only understands a handful of commands
export default function TerminalApp({ onOpenApp }) {
>>>>>>> Nebula-OS/main
  const [history, setHistory] = useState([
    { input: null, output: "Welcome to Nebula OS terminal. Type help to see what you can do." },
  ]);
  const [currentInput, setCurrentInput] = useState("");
<<<<<<< HEAD
  const endRef = useRef(null);

  // keep the newest line visible
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [history]);
=======
>>>>>>> Nebula-OS/main

  const runCommand = (rawInput) => {
    const input = rawInput.trim();
    const lowerInput = input.toLowerCase();

    if (lowerInput === "") {
      return;
    }

    if (lowerInput === "clear") {
      setHistory([]);
      return;
    }

    let output = "";

    if (lowerInput === "help") {
<<<<<<< HEAD
      output = "Available commands: help, date, whoami, echo <text>, open <app name>, clear";
    } else if (lowerInput === "date") {
      output = new Date().toString();
    } else if (lowerInput === "whoami") {
      output = userName;
=======
      output =
        "Available commands: help, date, whoami, echo <text>, open <app name>, clear";
    } else if (lowerInput === "date") {
      output = new Date().toString();
    } else if (lowerInput === "whoami") {
      output = "guest";
>>>>>>> Nebula-OS/main
    } else if (lowerInput.startsWith("echo ")) {
      output = input.slice(5);
    } else if (lowerInput.startsWith("open ")) {
      const appName = lowerInput.slice(5).trim();
      const wasOpened = onOpenApp(appName);
<<<<<<< HEAD
      output = wasOpened ? `Opening ${appName}...` : `Nebula OS: could not find an app called "${appName}"`;
=======
      output = wasOpened
        ? `Opening ${appName}...`
        : `Nebula OS: could not find an app called "${appName}"`;
>>>>>>> Nebula-OS/main
    } else {
      output = `Nebula OS: command not found: ${input}`;
    }

    setHistory((oldHistory) => [...oldHistory, { input, output }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(currentInput);
    setCurrentInput("");
  };

<<<<<<< HEAD
  const prompt = userName + "@nebula:~$";

  return (
    <div className="app">
      <div className="app__main terminal scroll">
        <div role="log" aria-label="Terminal output">
          {history.map((line, index) => (
            <div key={index} className="terminal__line">
              {line.input !== null && (
                <p className="terminal__prompt">
                  <span className="terminal__marker">{prompt}</span> {line.input}
                </p>
              )}
              <p className="terminal__output">{line.output}</p>
            </div>
          ))}
        </div>

        <form className="terminal__form" onSubmit={handleSubmit}>
          <span className="terminal__marker" aria-hidden="true">{prompt}</span>
=======
  return (
    <div className="app">
      <div className="app__main terminal scroll">
        {history.map((line, index) => (
          <div key={index} className="terminal__line">
            {line.input !== null && (
              <p className="terminal__prompt">
                <span className="terminal__marker">guest@nebula:~$</span> {line.input}
              </p>
            )}
            <p className="terminal__output">{line.output}</p>
          </div>
        ))}

        <form className="terminal__form" onSubmit={handleSubmit}>
          <span className="terminal__marker">guest@nebula:~$</span>
>>>>>>> Nebula-OS/main
          <input
            className="terminal__input"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            autoFocus
<<<<<<< HEAD
            autoComplete="off"
            spellCheck={false}
            aria-label="Terminal command input"
          />
        </form>
        <div ref={endRef}></div>
=======
            aria-label="Terminal command input"
          />
        </form>
>>>>>>> Nebula-OS/main
      </div>
    </div>
  );
}
