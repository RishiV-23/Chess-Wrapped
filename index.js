document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('carouselTrack');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressContainer = document.getElementById('progressBars');
  const slideCounter = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');
  const shareBtn = document.getElementById('shareBtn');

  if (!track || slides.length === 0) return;

  const totalSlides = slides.length;
  let currentIndex = 0;

  function formatNum(num) {
    return String(num).padStart(2, '0');
  }

  function updateUI(index) {
    currentIndex = Math.max(0, Math.min(index, totalSlides - 1));

    const segments = progressContainer
      ? Array.from(progressContainer.querySelectorAll('.progress-segment'))
      : [];

    segments.forEach((seg, idx) => {
      seg.classList.toggle('completed', idx < currentIndex);
      seg.classList.toggle('active', idx === currentIndex);
    });

    if (slideCounter) {
      slideCounter.textContent = `${formatNum(currentIndex + 1)} / ${formatNum(totalSlides)}`;
    }

    if (prevBtn) {
      prevBtn.disabled = currentIndex === 0;
      prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '1';
    }

    if (nextBtn) {
      nextBtn.disabled = currentIndex === totalSlides - 1;
      nextBtn.style.opacity = currentIndex === totalSlides - 1 ? '0.3' : '1';
    }
  }

  function goToSlide(index) {
    const clamped = Math.max(0, Math.min(index, totalSlides - 1));
    track.scrollTo({
      left: clamped * track.clientWidth,
      behavior: 'smooth'
    });
    updateUI(clamped);
  }

  // Build top story progress bars
  if (progressContainer) {
    progressContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const segment = document.createElement('div');
      segment.className = 'progress-segment' + (idx === 0 ? ' active' : '');
      segment.setAttribute('role', 'button');
      segment.setAttribute('tabindex', '0');
      segment.setAttribute('aria-label', `Go to slide ${idx + 1} of ${totalSlides}`);

      const fill = document.createElement('div');
      fill.className = 'progress-fill';
      segment.appendChild(fill);

      segment.addEventListener('click', () => goToSlide(idx));
      segment.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToSlide(idx);
        }
      });

      progressContainer.appendChild(segment);
    });
  }

  // Sync active slide on manual swipe/scroll
  let scrollTimer = null;
  track.addEventListener(
    'scroll',
    () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (track.clientWidth > 0) {
          const snappedIndex = Math.round(track.scrollLeft / track.clientWidth);
          updateUI(snappedIndex);
        }
      }, 60);
    },
    { passive: true }
  );

  // Keep current slide aligned on window resize
  window.addEventListener('resize', () => {
    track.scrollTo({
      left: currentIndex * track.clientWidth,
      behavior: 'auto'
    });
  });

  // Navigation button events
  if (startBtn) startBtn.addEventListener('click', () => goToSlide(1));
  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));
  if (restartBtn) restartBtn.addEventListener('click', () => goToSlide(0));

  // Share summary action
  if (shareBtn) {
    const defaultLabel = shareBtn.textContent;
    shareBtn.addEventListener('click', async () => {
      const shareText =
        'Chess Wrapped 2026: Javokhir Sindarov wins the World Title (7.5–5.5), Pragg wins Norway Chess & Grand Chess Tour, and Uzbekistan takes Open Olympiad gold!';

      try {
        if (navigator.share) {
          await navigator.share({
            title: 'Chess Wrapped 2026',
            text: shareText,
            url: window.location.href
          });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareText);
          shareBtn.textContent = 'Copied Summary!';
          setTimeout(() => {
            shareBtn.textContent = defaultLabel;
          }, 2000);
        }
      } catch {
        // Ignore cancelled share sheets or clipboard blocks
      }
    });
  }

  // Keyboard left/right navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      goToSlide(currentIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      goToSlide(currentIndex - 1);
    }
  });

  updateUI(0);
});
