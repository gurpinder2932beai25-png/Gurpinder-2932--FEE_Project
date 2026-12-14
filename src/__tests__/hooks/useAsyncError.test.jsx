import { render, screen, act } from "@testing-library/react";
import ErrorBoundary from "../../components/ErrorBoundary.jsx";
import { useAsyncError } from "../../hooks/useAsyncError.js";

let throwToBoundary;

function AsyncThing() {
  throwToBoundary = useAsyncError();
  return <p>all good</p>;
}

describe("useAsyncError", () => {
  test("lets an ASYNC error reach the error boundary (which cannot catch it on its own)", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary name="Demo">
        <AsyncThing />
      </ErrorBoundary>
    );
    expect(screen.getByText("all good")).toBeInTheDocument();

    act(() => throwToBoundary(new Error("failed in a promise")));

    expect(screen.getByRole("alert")).toHaveTextContent(/Something went wrong in Demo/);
    console.error.mockRestore();
  });
});
