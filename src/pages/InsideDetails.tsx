export function Arrow({ outward = false }: { outward?: boolean }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path d={outward ? 'M5 19 19 5M6 5h13v13' : 'M3 12h18m-8-8 8 8-8 8'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
