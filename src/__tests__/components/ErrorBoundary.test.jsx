import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorBoundary, { ErrorFallback } from "../../components/ErrorBoundary.jsx";

function Bomb({ explode }) {
  if (explode) throw new Error("kaboom");
  return <p>I am fine</p>;
}

beforeEach(() => {
  // React logs every caught error; keep the test output clean
  jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => console.error.mockRestore());

describe("ErrorBoundary", () => {
  test("renders its children when nothing is wrong", () => {
    render(
      <ErrorBoundary>
        <Bomb explode={false} />
      </ErrorBoundary>
    );
    expect(screen.getByText("I am fine")).toBeInTheDocument();
  });

  test("shows a friendly fallback instead of crashing when a child throws", () => {
    render(
      <ErrorBoundary name="Notes">
        <Bomb explode />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong in Notes");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  test("a crash in ONE boundary does not take down its sibling", () => {
    render(
      <>
        <ErrorBoundary name="Broken">
          <Bomb explode />
        </ErrorBoundary>
        <ErrorBoundary name="Healthy">
          <Bomb explode={false} />
        </ErrorBoundary>
      </>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Broken");
    expect(screen.getByText("I am fine")).toBeInTheDocument();
  });

  test("Try again renders the children again (works once the problem is fixed)", async () => {
    const user = userEvent.setup();
    let shouldExplode = true;
    function Flaky() {
      return <Bomb explode={shouldExplode} />;
    }
    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    shouldExplode = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("I am fine")).toBeInTheDocument();
  });

  test("calls onError and onReset", async () => {
    const user = userEvent.setup();
    const onError = jest.fn();
    const onReset = jest.fn();
    render(
      <ErrorBoundary onError={onError} onReset={onReset}>
        <Bomb explode />
      </ErrorBoundary>
    );
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "kaboom" }), expect.anything());

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onReset).toHaveBeenCalled();
  });

  test("tries again automatically when resetKey changes (e.g. the user navigates)", () => {
    function Wrapper() {
      const [page, setPage] = useState("bad");
      return (
        <>
          <button type="button" onClick={() => setPage("good")}>go</button>
          <ErrorBoundary resetKey={page}>
            <Bomb explode={page === "bad"} />
          </ErrorBoundary>
        </>
      );
    }
    render(<Wrapper />);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    userEvent.click(screen.getByRole("button", { name: "go" }));
    return screen.findByText("I am fine");
  });

  test("a failed download of a lazy app offers a page reload instead of retry", () => {
    const error = new Error("Failed to fetch dynamically imported module: /assets/Notes.js");
    render(<ErrorFallback error={error} name="Notes" onRetry={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Notes could not be loaded");
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  test("technical details are NOT shown in production (the test env is not development)", () => {
    render(
      <ErrorBoundary>
        <Bomb explode />
      </ErrorBoundary>
    );
    expect(screen.queryByText(/Technical details/)).not.toBeInTheDocument();
    expect(screen.queryByText(/kaboom/)).not.toBeInTheDocument();
  });
});
