/**
 * Work Page Controller
 * - Responsive accordion carousel (desktop) & single-card swipe carousel (mobile)
 * - Keyboard navigation via Arrow keys (Left/Right) and WASD (A/D)
 * - Clickable side arrows & blurred strip selection
 * - In-page Project Detail Modal supporting YouTube, Vimeo, PDF, and JPG/PNG images
 */
(function () {
  'use strict';

  const projects = window.PORTFOLIO_PROJECTS || [];
  if (!projects.length) return;

  const trackEl = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const counterEl = document.getElementById('work-counter');

  // Modal elements
  const modalBackdrop = document.getElementById('project-modal-backdrop');
  const modalEl = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalNumberEl = document.getElementById('modal-number');
  const modalTitleEl = document.getElementById('modal-title');
  const modalMediaEl = document.getElementById('modal-media');
  const modalDescEl = document.getElementById('modal-description');
  const modalPrevBtn = document.getElementById('modal-prev-project');
  const modalNextBtn = document.getElementById('modal-next-project');

  const mobileQuery = window.matchMedia('(max-width: 768px)');
  let activeIndex = 0;
  let isModalOpen = false;
  let touchStartX = 0;
  let touchStartY = 0;
  const cardEls = [];

  /* ------------------------------------------------------------------------
     Build Carousel Cards
     ------------------------------------------------------------------------ */
  function buildCards() {
    trackEl.innerHTML = '';
    cardEls.length = 0;

    projects.forEach((project, idx) => {
      const card = document.createElement('article');
      card.className = 'project-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', idx === activeIndex ? '0' : '-1');
      card.setAttribute('aria-label', `${project.number}: ${project.title}`);
      card.dataset.index = String(idx);

      card.innerHTML = `
        <div class="project-thumb-wrap">
          <img
            class="project-thumb"
            src="${escapeAttr(project.thumbnail)}"
            alt="${escapeAttr(project.title)} thumbnail"
            loading="${idx < 3 ? 'eager' : 'lazy'}"
          />
          <span class="project-open-pill" aria-hidden="true">View Project ↗</span>
        </div>
        <div class="project-footer">
          <h2 class="project-label">
            <span>${escapeHtml(project.number)}: ${escapeHtml(project.title)}</span>
            <svg class="star-icon project-footer-star" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1.5L15.1 8.4L22.5 9.2L16.9 14.1L18.5 21.5L12 17.7L5.5 21.5L7.1 14.1L1.5 9.2L8.9 8.4Z" />
            </svg>
          </h2>
        </div>
      `;

      card.addEventListener('click', () => {
        if (idx === activeIndex) {
          openModal(idx);
        } else {
          setActiveIndex(idx);
        }
      });

      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (idx === activeIndex) {
            openModal(idx);
          } else {
            setActiveIndex(idx);
          }
        }
      });

      trackEl.appendChild(card);
      cardEls.push(card);
    });

    updateCarousel();
  }

  /* ------------------------------------------------------------------------
     Update Distance Attributes & Dynamic Flex Weights
     Ensures ALL projects remain visible on screen at once (for any count),
     with the active project taking ~54% and remaining projects tapering
     smoothly by distance from the active card.
     ------------------------------------------------------------------------ */
  function updateCarousel() {
    const total = projects.length;
    const rawInactiveWeights = [];
    let inactiveSum = 0;

    for (let i = 0; i < total; i++) {
      const dist = Math.abs(i - activeIndex);
      if (dist === 0) {
        rawInactiveWeights[i] = 0;
      } else {
        const w = Math.pow(0.72, dist - 1);
        rawInactiveWeights[i] = w;
        inactiveSum += w;
      }
    }

    let activeShare = total > 1 ? 54 : 100;
    if (total > 1 && mobileQuery.matches && trackEl.clientWidth > 0 && trackEl.clientHeight > 0) {
      const targetActiveHeight = (trackEl.clientWidth * 9) / 16 + 46;
      activeShare = Math.min(62, Math.max(44, (targetActiveHeight / trackEl.clientHeight) * 100));
    }
    const inactiveShare = 100 - activeShare;

    cardEls.forEach((card, idx) => {
      const distance = Math.abs(idx - activeIndex);
      const clampedDistance = Math.min(distance, 5);
      card.dataset.distance = String(clampedDistance);
      card.setAttribute('tabindex', idx === activeIndex ? '0' : '-1');
      card.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');

      const flexWeight =
        distance === 0
          ? activeShare
          : (rawInactiveWeights[idx] / (inactiveSum || 1)) * inactiveShare;

      card.style.setProperty('--card-weight', flexWeight.toFixed(4));
    });

    if (counterEl) {
      const current = String(activeIndex + 1).padStart(3, '0');
      const totalStr = String(total).padStart(3, '0');
      counterEl.textContent = `${current} / ${totalStr}`;
    }
  }

  function setActiveIndex(newIndex) {
    const total = projects.length;
    activeIndex = ((newIndex % total) + total) % total;
    updateCarousel();
  }

  function stepNext() {
    setActiveIndex(activeIndex + 1);
  }

  function stepPrev() {
    setActiveIndex(activeIndex - 1);
  }

  /* ------------------------------------------------------------------------
     Modal Rendering (YouTube, Vimeo, PDF, JPG/PNG Images + Body Text)
     ------------------------------------------------------------------------ */
  function extractYouTubeId(item) {
    if (item.id) return item.id;
    if (!item.url) return '';
    const match = item.url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : '';
  }

  function extractVimeoId(item) {
    if (item.id) return item.id;
    if (!item.url) return '';
    const match = item.url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    return match ? match[1] : '';
  }

  function renderMediaItem(item) {
    if (item.type === 'youtube') {
      const videoId = extractYouTubeId(item);
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div class="media-video-frame">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0"
            title="${escapeAttr(item.title || 'YouTube video')}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>
        ${item.title ? `<p class="media-image-caption" style="border: var(--border); border-top: 0;">${escapeHtml(item.title)}</p>` : ''}
      `;
      return wrap;
    }

    if (item.type === 'vimeo') {
      const videoId = extractVimeoId(item);
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div class="media-video-frame">
          <iframe
            src="https://player.vimeo.com/video/${encodeURIComponent(videoId)}?dnt=1"
            title="${escapeAttr(item.title || 'Vimeo video')}"
            allow="autoplay; fullscreen; picture-in-picture"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>
        ${item.title ? `<p class="media-image-caption" style="border: var(--border); border-top: 0;">${escapeHtml(item.title)}</p>` : ''}
      `;
      return wrap;
    }

    if (item.type === 'pdf') {
      const card = document.createElement('div');
      card.className = 'media-pdf-card';

      if (item.src) {
        card.innerHTML = `
          <iframe class="media-pdf-preview" src="${escapeAttr(item.src)}" title="${escapeAttr(item.title || 'PDF Document')}"></iframe>
          <div class="media-pdf-bar">
            <strong>${escapeHtml(item.title || 'PDF Document')}</strong>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <a class="media-action-link" href="${escapeAttr(item.src)}" target="_blank" rel="noopener noreferrer">Open PDF ↗</a>
              <a class="media-action-link" href="${escapeAttr(item.src)}" download>Download ↓</a>
            </div>
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="media-pdf-placeholder">
            <span class="project-format-tag">PDF Document</span>
            <p class="media-pdf-placeholder-title">${escapeHtml(item.title || 'Project PDF')}</p>
            <p style="max-width: 42ch; font-size: 0.92rem;">${escapeHtml(item.note || 'Attach a PDF file path in js/projects-data.js to preview and download it here.')}</p>
          </div>
        `;
      }
      return card;
    }

    // Default: JPG / PNG / SVG Image
    const figure = document.createElement('figure');
    figure.className = 'media-image-figure';
    figure.innerHTML = `
      <img src="${escapeAttr(item.src)}" alt="${escapeAttr(item.alt || item.caption || 'Project image')}" />
      ${item.caption ? `<figcaption class="media-image-caption">${escapeHtml(item.caption)}</figcaption>` : ''}
    `;
    return figure;
  }

  function populateModal(index) {
    const project = projects[index];
    if (!project) return;

    const totalStr = String(projects.length).padStart(3, '0');
    modalNumberEl.innerHTML = `<span class="modal-number-current">${escapeHtml(project.number)}</span><span class="modal-number-total"> / ${escapeHtml(totalStr)}</span>`;
    modalTitleEl.textContent = project.title;

    // Body Text
    modalDescEl.innerHTML = '<h3 class="modal-section-heading">Project Overview</h3>';
    (project.summary || []).forEach((paragraph) => {
      const p = document.createElement('p');
      p.textContent = paragraph;
      modalDescEl.appendChild(p);
    });

    // Media Stage
    modalMediaEl.innerHTML = '';
    (project.media || []).forEach((item) => {
      modalMediaEl.appendChild(renderMediaItem(item));
    });

    // Scroll modal body back to top
    const bodyEl = modalEl.querySelector('.modal-body');
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  function openModal(index) {
    setActiveIndex(index);
    populateModal(activeIndex);
    isModalOpen = true;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (!isModalOpen) return;
    isModalOpen = false;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    // Stop playing embedded videos on close
    modalMediaEl.innerHTML = '';
    if (cardEls[activeIndex]) {
      cardEls[activeIndex].focus();
    }
  }

  /* ------------------------------------------------------------------------
     Event Listeners: Arrows, Keyboard (Arrow + WASD), Touch Swipe, Modal
     ------------------------------------------------------------------------ */
  prevBtn.addEventListener('click', stepPrev);
  nextBtn.addEventListener('click', stepNext);

  document.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (isModalOpen) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
      return;
    }

    const key = event.key;
    if (key === 'ArrowRight' || key === 'd' || key === 'D' || (mobileQuery.matches && (key === 'ArrowDown' || key === 's' || key === 'S'))) {
      event.preventDefault();
      stepNext();
    } else if (key === 'ArrowLeft' || key === 'a' || key === 'A' || (mobileQuery.matches && (key === 'ArrowUp' || key === 'w' || key === 'W'))) {
      event.preventDefault();
      stepPrev();
    } else if (key === 'Enter' && document.activeElement === document.body) {
      event.preventDefault();
      openModal(activeIndex);
    }
  });

  // Mobile Touch Swipe Support
  trackEl.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  trackEl.addEventListener(
    'touchend',
    (event) => {
      if (!event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;

      if (mobileQuery.matches) {
        // Mobile vertical accordion: swipe up for next, swipe down for previous
        if (Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx) * 1.2) {
          if (dy < 0) {
            stepNext();
          } else {
            stepPrev();
          }
        }
      } else if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        // Desktop horizontal accordion: swipe left for next, right for previous
        if (dx < 0) {
          stepNext();
        } else {
          stepPrev();
        }
      }
    },
    { passive: true }
  );

  // Modal Controls
  modalCloseBtn.addEventListener('click', closeModal);

  modalBackdrop.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) {
      closeModal();
    }
  });

  modalPrevBtn.addEventListener('click', () => {
    stepPrev();
    populateModal(activeIndex);
  });

  modalNextBtn.addEventListener('click', () => {
    stepNext();
    populateModal(activeIndex);
  });

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  window.addEventListener('resize', updateCarousel);
  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener('change', updateCarousel);
  }

  buildCards();
})();
