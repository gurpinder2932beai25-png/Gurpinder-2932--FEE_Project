// The fallback shown by <Suspense> while a lazy page / app is downloading.
export default function LoadingScreen({ text = "Loading..." }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <span className="spinner spinner--lg" aria-hidden="true"></span>
      <span>{text}</span>
    </div>
  );
}
