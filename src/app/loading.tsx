export default function Loading() {
  return (
    <div className="loader" role="status" aria-label="Loading">
      <div className="loader-bar" aria-hidden="true" />
      <span className="loader-text mono">Rendering view</span>
    </div>
  );
}
