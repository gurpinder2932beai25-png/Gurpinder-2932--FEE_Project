// PURE calculator math used by CalculatorApp.

// 0.1 + 0.2 is 0.30000000000000004 in JavaScript, so results are rounded
function tidy(number) {
  return Number(number.toPrecision(12));
}

export function calculate(a, b, sign) {
  switch (sign) {
    case "+":
      return tidy(a + b);
    case "-":
      return tidy(a - b);
    case "x":
      return tidy(a * b);
    case "/":
      return b === 0 ? "Error" : tidy(a / b);
    default:
      return b;
  }
}
