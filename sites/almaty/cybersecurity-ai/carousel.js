(function (global) {
  'use strict';
  function nextSlide(index, direction, count, loop, mobile) {
    if (!mobile || count < 2) return index;
    return loop ? (index + direction + count) % count : Math.max(0, Math.min(count - 1, index + direction));
  }

  function mount(root) {
    const viewport = root.querySelector('.carousel-viewport');
    const track = root.querySelector('.carousel-track');
    const originals = Array.from(track.children);
    const controls = Array.from(root.querySelectorAll('[data-direction]'));
    const mobile = global.matchMedia('(max-width: 650px)');
    const reduceMotion = global.matchMedia('(prefers-reduced-motion: reduce)');
    const loop = root.dataset.loop === 'true';
    let index = 0;
    let timer;
    let clones = [];
    let scrolling = false;

    function slides() { return Array.from(track.children); }
    function offset(slide) { return slide.offsetLeft - track.offsetLeft; }
    function closestPosition() {
      const all = slides();
      let closest = 0;
      all.forEach((slide, i) => {
        if (Math.abs(offset(slide) - viewport.scrollLeft) < Math.abs(offset(all[closest]) - viewport.scrollLeft)) closest = i;
      });
      return closest;
    }
    function setButtonStates() {
      controls.forEach(button => {
        const direction = Number(button.dataset.direction);
        button.disabled = !loop && ((index === 0 && direction < 0) || (index === originals.length - 1 && direction > 0));
      });
    }
    function settle() {
      if (!mobile.matches || scrolling) return;
      const position = closestPosition();
      if (loop && position === 0) {
        viewport.scrollTo({left: offset(originals[originals.length - 1]), behavior: 'instant'});
        index = originals.length - 1;
      } else if (loop && position === originals.length + 1) {
        viewport.scrollTo({left: offset(originals[0]), behavior: 'instant'});
        index = 0;
      } else index = loop ? position - 1 : position;
      setButtonStates();
    }
    function move(direction, button) {
      if (!mobile.matches || scrolling) return;
      clearTimeout(timer);
      const position = closestPosition();
      index = loop ? (position - 1 + originals.length) % originals.length : position;
      const next = nextSlide(index, direction, originals.length, loop, true);
      if (next === index) return;
      let target = originals[next];
      if (loop && direction < 0 && index === 0) target = clones[0];
      if (loop && direction > 0 && index === originals.length - 1) target = clones[1];
      controls.forEach(control => control.classList.toggle('is-active', control === button));
      viewport.scrollTo({left: offset(target), behavior: reduceMotion.matches ? 'instant' : 'smooth'});
      index = next;
      setButtonStates();
    }
    function configure() {
      clearTimeout(timer);
      clones.forEach(clone => clone.remove());
      clones = [];
      index = 0;
      viewport.removeAttribute('tabindex');
      if (!mobile.matches) {
        viewport.removeAttribute('aria-roledescription');
        viewport.scrollLeft = 0;
        return;
      }
      viewport.tabIndex = 0;
      viewport.setAttribute('aria-roledescription', 'карусель');
      if (loop) {
        const last = originals[originals.length - 1].cloneNode(true);
        const first = originals[0].cloneNode(true);
        clones = [last, first];
        clones.forEach(clone => {
          clone.dataset.clone = 'true';
          clone.setAttribute('aria-hidden', 'true');
          clone.inert = true;
        });
        track.prepend(last);
        track.append(first);
      }
      global.requestAnimationFrame(() => {
        if (mobile.matches) viewport.scrollTo({left: offset(originals[0]), behavior: 'instant'});
      });
      setButtonStates();
    }
    controls.forEach(button => button.addEventListener('click', () => move(Number(button.dataset.direction), button)));
    viewport.addEventListener('keydown', event => {
      if (!mobile.matches || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowLeft' ? -1 : 1;
      move(direction, controls.find(button => Number(button.dataset.direction) === direction));
    });
    viewport.addEventListener('scroll', () => {
      if (!mobile.matches) return;
      clearTimeout(timer);
      timer = global.setTimeout(settle, 140);
    }, {passive:true});
    viewport.addEventListener('pointerdown', () => { scrolling = true; clearTimeout(timer); });
    global.addEventListener('pointerup', () => { scrolling = false; clearTimeout(timer); timer = global.setTimeout(settle, 140); });
    viewport.addEventListener('pointercancel', () => { scrolling = false; });
    viewport.addEventListener('scrollend', settle);
    mobile.addEventListener('change', configure);
    global.addEventListener('resize', () => {
      if (mobile.matches && !scrolling) viewport.scrollTo({left:offset(originals[index]),behavior:'instant'});
    });
    configure();
  }
  const api = {nextSlide, mount};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {global.MobileCarousel = api; global.document.querySelectorAll('[data-mobile-carousel]').forEach(mount);}
})(typeof window !== 'undefined' ? window : globalThis);
