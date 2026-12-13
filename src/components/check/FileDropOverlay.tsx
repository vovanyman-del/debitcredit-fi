import './file-drop.css';

/** Full-screen hint while files are dragged over the page. */
export default function FileDropOverlay({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return (
    <div className="file-drop-overlay" aria-hidden="true">
      <div className="file-drop-frame">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6" />
        </svg>
        <p>{text}</p>
      </div>
    </div>
  );
}
