import { useState } from "react";
<<<<<<< HEAD
import { calculate } from "../utils/calculator.js";

const buttons = [
  ["7", "8", "9", "/"],
  ["4", "5", "6", "x"],
  ["1", "2", "3", "-"],
  ["0", ".", "=", "+"],
];

// spoken names, so a screen reader says "divide" and not "slash"
const spokenNames = { "/": "divide", x: "multiply", "-": "subtract", "+": "add", "=": "equals", ".": "decimal point" };

// a small basic calculator, one number at a time,
// nothing fancy like memory buttons or scientific mode.
// The math itself lives in utils/calculator.js (easy to test).
=======

// a small basic calculator, one number at a time,
// nothing fancy like memory buttons or scientific mode
>>>>>>> Nebula-OS/main
export default function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState(null);
  const [pendingSign, setPendingSign] = useState(null);
  const [startFresh, setStartFresh] = useState(true);

<<<<<<< HEAD
  const hasError = display === "Error";

  const pressNumber = (digit) => {
    if (startFresh || hasError) {
=======
  const pressNumber = (digit) => {
    if (startFresh) {
>>>>>>> Nebula-OS/main
      setDisplay(digit);
      setStartFresh(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  };

  const pressDot = () => {
<<<<<<< HEAD
    if (startFresh || hasError) {
=======
    if (startFresh) {
>>>>>>> Nebula-OS/main
      setDisplay("0.");
      setStartFresh(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  };

<<<<<<< HEAD
  const pressSign = (sign) => {
    if (hasError) return;
    const current = parseFloat(display);

    // pressing a second sign in a row (1 + then x) just replaces the sign
    if (startFresh && pendingSign) {
      setPendingSign(sign);
      return;
    }

    if (storedValue !== null && pendingSign) {
      const result = calculate(storedValue, current, pendingSign);
      setStoredValue(result === "Error" ? null : result);
      setDisplay(String(result));
      setPendingSign(result === "Error" ? null : sign);
    } else {
      setStoredValue(current);
      setPendingSign(sign);
    }

=======
  const doMath = (a, b, sign) => {
    if (sign === "+") return a + b;
    if (sign === "-") return a - b;
    if (sign === "x") return a * b;
    if (sign === "/") return b === 0 ? "Error" : a / b;
    return b;
  };

  const pressSign = (sign) => {
    const current = parseFloat(display);

    if (storedValue !== null && pendingSign) {
      const result = doMath(storedValue, current, pendingSign);
      setStoredValue(result);
      setDisplay(String(result));
    } else {
      setStoredValue(current);
    }

    setPendingSign(sign);
>>>>>>> Nebula-OS/main
    setStartFresh(true);
  };

  const pressEquals = () => {
    if (pendingSign === null || storedValue === null) return;

<<<<<<< HEAD
    const result = calculate(storedValue, parseFloat(display), pendingSign);
=======
    const current = parseFloat(display);
    const result = doMath(storedValue, current, pendingSign);
>>>>>>> Nebula-OS/main

    setDisplay(String(result));
    setStoredValue(null);
    setPendingSign(null);
    setStartFresh(true);
  };

  const pressClear = () => {
    setDisplay("0");
    setStoredValue(null);
    setPendingSign(null);
    setStartFresh(true);
  };

  const pressPlusMinus = () => {
<<<<<<< HEAD
    if (hasError || display === "0") return;
    setDisplay(String(parseFloat(display) * -1));
  };

=======
    setDisplay(String(parseFloat(display) * -1));
  };

  const buttons = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "x"],
    ["1", "2", "3", "-"],
    ["0", ".", "=", "+"],
  ];

>>>>>>> Nebula-OS/main
  const handleClick = (label) => {
    if (label === "=") {
      pressEquals();
    } else if (["+", "-", "x", "/"].includes(label)) {
      pressSign(label);
    } else if (label === ".") {
      pressDot();
    } else {
      pressNumber(label);
    }
  };

  return (
    <div className="app">
      <div className="app__main calculator">
<<<<<<< HEAD
        <div className="calculator__screen" role="status" aria-label="Calculator display">
          {display}
        </div>

        <div className="calculator__row">
          <button type="button" className="btn calculator__wide" onClick={pressClear}>
            Clear
          </button>
          <button type="button" className="btn" aria-label="Change sign" onClick={pressPlusMinus}>
=======
        <div className="calculator__screen">{display}</div>

        <div className="calculator__row">
          <button className="btn calculator__wide" onClick={pressClear}>
            Clear
          </button>
          <button className="btn" onClick={pressPlusMinus}>
>>>>>>> Nebula-OS/main
            +/-
          </button>
        </div>

        <div className="calculator__grid">
          {buttons.map((row) =>
            row.map((label) => (
              <button
<<<<<<< HEAD
                type="button"
                key={label}
                aria-label={spokenNames[label]}
                className={"btn calculator__key " + (label === "=" ? "btn--primary" : "")}
=======
                key={label}
                className={
                  "btn calculator__key " +
                  (label === "=" ? "btn--primary" : "")
                }
>>>>>>> Nebula-OS/main
                onClick={() => handleClick(label)}
              >
                {label}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
