document.querySelectorAll('.request-form').forEach((form) => {
  form.addEventListener('submit', (event) => event.preventDefault());
});

const applicationLink = document.querySelector('a[href="#hero-application-form"]');
applicationLink.href = new URL(applicationLink.hash, window.location.href).href;

const topics = document.querySelector('.topics');
const lessonChoices = [...topics.querySelectorAll('.lesson-choice:not([hidden])')];
const lessonCards = lessonChoices.map((choice) =>
  document.getElementById(choice.getAttribute('aria-controls'))
);

function showLesson(index) {
  lessonChoices.forEach((choice, position) => {
    const selected = position === index;
    lessonCards[position].hidden = !selected;
    choice.setAttribute('aria-expanded', String(selected));
  });
}

lessonChoices.forEach((choice, index) => {
  choice.addEventListener('click', () => showLesson(index));
});
showLesson(0);

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('[data-carousel-track]');
  const cards = [...track.children];
  const dots = [...carousel.querySelectorAll('[data-carousel-dot]')];

  function cardPosition(card) {
    return Math.min(card.offsetLeft, track.scrollWidth - track.clientWidth);
  }

  function syncDots() {
    const active = cards.reduce((nearest, card, index) =>
      Math.abs(cardPosition(card) - track.scrollLeft) <
      Math.abs(cardPosition(cards[nearest]) - track.scrollLeft) ? index : nearest, 0
    );

    dots.forEach((dot, index) => {
      if (index === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => track.scrollTo({left: cardPosition(cards[index])}));
  });
  track.addEventListener('scroll', syncDots, {passive: true});
  syncDots();
});
