// The regular, type-set page is always the source. Only a turn needs a mesh:
// adjacent facets share each edge in 3D and keep a fixed length along the arc.
function printSnapshot(page: HTMLElement) {
  const snapshot = page.cloneNode(true) as HTMLElement;
  // No duplicate selectors for the active page. The moving copy is decorative.
  snapshot.removeAttribute('class');
  snapshot.querySelectorAll('[class]').forEach(node => node.removeAttribute('class'));
  return snapshot;
}

export function turnPage(plane: HTMLElement, old: HTMLElement, current: HTMLElement, back: boolean) {
  const width = parseFloat(getComputedStyle(current).width);
  if (!width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const count = width > 260 ? 24 : 18;
  const length = width / count;
  const face = printSnapshot(back ? current : old);
  const fragments = document.createDocumentFragment();
  if (back) fragments.append(printSnapshot(old));
  const shadow = document.createElement('div');
  shadow.className = 'dc-under-leaf';
  fragments.append(shadow);

  const strips = Array.from({ length: count }, (_, i) => {
    const strip = document.createElement('div');
    strip.className = 'dc-paper-facet';
    strip.style.width = (length + (i === count - 1 ? 0 : .8)) + 'px';
    const print = face.cloneNode(true) as HTMLElement;
    print.style.width = width + 'px';
    print.style.left = -i * length + 'px';
    strip.append(print);
    fragments.append(strip);
    return strip;
  });
  let frame = 0;
  let start: number | undefined;
  const clear = () => {
    cancelAnimationFrame(frame);
    plane.replaceChildren();
  };
  function render(now: number) {
    start ??= now;
    const time = Math.max(0, Math.min(1, (now - start) / 610));
    if (time === 1) return clear();
    const phase = back ? 1 - time : time;
    const t = phase * phase * (3 - 2 * phase);
    const bend = Math.sin(t * Math.PI);
    const tilt = 2.64 * t;
    let x = 0;
    let z = .5;
    const seam = (u: number) => {
      const angle = tilt + bend * (1.11 * Math.sin((u - .23) * Math.PI) - .25);
      return Math.max(0, Math.sin(angle - .21)) * (.19 + .14 * u);
    };
    let light = seam(0);
    for (let i=0; i<count; i++) {
      const along = (i + .5) / count;
      // The leading edge lifts first, the spine stays fixed, and the weight
      // of the loose half of the paper drapes its edge back down.
      const angle = Math.max(0, tilt + bend * (1.11 * Math.sin((along - .23) * Math.PI) - .25));
      const cosine = Math.cos(angle);
      const strip = strips[i];
      strip.style.transform = 'translate3d(' + x + 'px,0,' + z + 'px) rotateY(' + -angle + 'rad)';
      strip.style.setProperty('--shade-from', String(light));
      light = seam((i + 1) / count);
      strip.style.setProperty('--shade-to', String(light));
      strip.style.opacity = String(Math.min(1, (1 - t) * 9));
      x += length * cosine;
      z += length * Math.sin(angle);
    }
    shadow.style.opacity = String(bend * .76);
    shadow.style.transform = 'scaleX(' + (.11 + Math.max(0,x / width)) + ')';
    frame = requestAnimationFrame(render);
  }
  plane.replaceChildren(fragments);
  render(performance.now());
  return clear;
}
