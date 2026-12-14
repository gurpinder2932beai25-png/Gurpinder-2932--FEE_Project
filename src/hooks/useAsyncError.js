import { useCallback, useState } from "react";

// Lets async code or event handlers hand an error to the nearest ErrorBoundary:
//   const throwToBoundary = useAsyncError();
//   fetch(...).catch(throwToBoundary);
// Error boundaries only catch errors thrown while React RENDERS. Calling setState
// with a function that throws makes React throw during render, and that is
// exactly the kind of error a boundary can catch.
export function useAsyncError() {
  const [, setState] = useState();
  return useCallback((error) => {
    setState(() => {
      throw error;
    });
  }, []);
}
