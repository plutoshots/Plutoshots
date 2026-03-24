/* ============================================================
   THROUGH THE LENS — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     1. NAVBAR — scroll + mobile toggle
  ───────────────────────────────────────── */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = navToggle.querySelectorAll('span');
    spans[0].style.transform = navLinks.classList.contains('open') ? 'rotate(45deg) translate(5px, 5px)' : '';
    spans[1].style.opacity   = navLinks.classList.contains('open') ? '0' : '1';
    spans[2].style.transform = navLinks.classList.contains('open') ? 'rotate(-45deg) translate(5px, -5px)' : '';
  });

  // Close menu on nav link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = '1'; });
    });
  });


  /* ─────────────────────────────────────────
     2. LIGHTBOX
  ───────────────────────────────────────── */
  const lightbox  = document.getElementById('lightbox');
  const lbOverlay = document.getElementById('lightboxOverlay');
  const lbImage   = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose   = document.getElementById('lbClose');
  const lbPrev    = document.getElementById('lbPrev');
  const lbNext    = document.getElementById('lbNext');

  let currentGallery = [];
  let currentIndex   = 0;

  function openLightbox(items, index) {
    currentGallery = items;
    currentIndex   = index;
    showSlide(currentIndex);
    lightbox.classList.add('active');
    lbOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lbOverlay.classList.remove('active');
    document.body.style.overflow = '';
    lbImage.src = '';
  }

  function showSlide(idx) {
    const item = currentGallery[idx];
    lbImage.src = item.src;
    lbImage.alt = item.caption;
    lbCaption.textContent = item.caption;
    // Hide prev/next at edges for better UX (optional — keep shown for loop)
    lbPrev.style.opacity = currentGallery.length > 1 ? '1' : '0';
    lbNext.style.opacity = currentGallery.length > 1 ? '1' : '0';
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
    showSlide(currentIndex);
  }
  function nextSlide() {
    currentIndex = (currentIndex + 1) % currentGallery.length;
    showSlide(currentIndex);
  }

  lbClose.addEventListener('click', closeLightbox);
  lbOverlay.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', prevSlide);
  lbNext.addEventListener('click', nextSlide);

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape')       closeLightbox();
    if (e.key === 'ArrowLeft')    prevSlide();
    if (e.key === 'ArrowRight')   nextSlide();
  });

  // Touch/swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend',   e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
  });


  /* ─────────────────────────────────────────
     3. GALLERY FILTER — B&W
  ───────────────────────────────────────── */
  function setupFilter(filterSelector, gridId, dataAttr) {
    const filterBtns = document.querySelectorAll(filterSelector);
    const grid       = document.getElementById(gridId);
    const allItems   = Array.from(grid.querySelectorAll('.gallery-item'));

    // Build gallery items array for lightbox
    function buildGalleryArray(visibleItems) {
      return visibleItems.map(el => ({
        src:     el.dataset.src,
        caption: el.dataset.caption
      }));
    }

    // Attach click events to items
    function attachItemClicks() {
      allItems.forEach((item, _) => {
        item.removeEventListener('click', item._clickHandler);
        item._clickHandler = function () {
          if (item.classList.contains('hidden')) return;
          const visibleItems = allItems.filter(i => !i.classList.contains('hidden'));
          const idx = visibleItems.indexOf(item);
          openLightbox(buildGalleryArray(visibleItems), idx);
        };
        item.addEventListener('click', item._clickHandler);
      });
    }

    attachItemClicks();

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        allItems.forEach(item => {
          const cat = item.dataset.category;
          const show = (filter === 'all' || filter === 'all-color') || cat === filter;
          item.classList.toggle('hidden', !show);
        });

        attachItemClicks();
      });
    });
  }

  // B&W filter
  setupFilter('#bw-gallery .filter-btn',    'bwGrid',    'all');
  // Color filter
  setupFilter('#color-gallery .filter-btn', 'colorGrid', 'all-color');


  /* ─────────────────────────────────────────
     4. SCROLL REVEAL
  ───────────────────────────────────────── */
  const revealTargets = [
    ...document.querySelectorAll('.section-header'),
    ...document.querySelectorAll('.service-card'),
    ...document.querySelectorAll('.testimonial'),
    ...document.querySelectorAll('.contact-item'),
    ...document.querySelectorAll('.contact-form'),
  ];

  revealTargets.forEach(el => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80 * (Array.from(revealTargets).indexOf(entry.target) % 5));
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(el => revealObserver.observe(el));


  /* ─────────────────────────────────────────
     5. GALLERY ITEM STAGGER (Intersection)
  ───────────────────────────────────────── */
  const galleryItems = document.querySelectorAll('.gallery-item');
  galleryItems.forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const galleryObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, Math.random() * 200);
        galleryObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  galleryItems.forEach(item => galleryObserver.observe(item));


  /* ─────────────────────────────────────────
     6. CONTACT FORM (demo)
  ───────────────────────────────────────── */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = 'Sending… <i class="fas fa-spinner fa-spin"></i>';

      setTimeout(() => {
        formSuccess.classList.add('show');
        contactForm.reset();
        btn.disabled = false;
        btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
        setTimeout(() => formSuccess.classList.remove('show'), 5000);
      }, 1200);
    });
  }


  /* ─────────────────────────────────────────
     7. SMOOTH ACTIVE NAV HIGHLIGHT
  ───────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === '#' + entry.target.id) {
            a.style.color = 'var(--gold)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

});
