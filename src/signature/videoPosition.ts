// Keep the topic buttons in reach. Only uncover the obscured part of the player.
export function revealVideo(video: HTMLVideoElement) {
  const box = video.getBoundingClientRect();
  const top = Math.max(0, document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0);
  const delta = box.top < top || box.height > innerHeight - top
    ? box.top - top
    : Math.max(0, box.bottom - innerHeight);
  if (Math.abs(delta) > 1) window.scrollBy({top: delta});
}
