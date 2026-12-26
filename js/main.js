/* ==========================================================================
   Brightera Education Academy — Interactive Client Script
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Programme Catalogue Data (powers cards, category filters, search & modal)
     ------------------------------------------------------------------------ */
  const PROGRAMMES = [
    {
      id: 'preschool',
      category: 'preschool',
      badge: 'Pre-School',
      title: 'Pre-School',
      meta: 'Ages ~2–5 • Early Childhood Education',
      desc: 'Playgroups, Nursery, and Kindergarten programmes fostering curiosity, early literacy, numeracy, creativity, and social confidence.',
      subjects: ['Playgroups', 'Nursery', 'Kindergarten'],
      mode: 'Interactive In-Person',
      schedule: 'Weekday Mornings (8:30 AM – 12:00 PM)',
      lecturer: 'Early Childhood Education Specialists',
      fee: 'Contact Admissions for Term Plans',
      image: 'assets/images/prog-preschool.jpg',
      highlights: [
        'Safe, nurturing Playgroups, Nursery, and Kindergarten stages (Ages ~2–5)',
        'Play-based phonics, early numeracy, arts, music & motor skills',
        'Small class ratios ensuring warm individual care and attention',
        'Regular parent feedback meetings and readiness milestones'
      ]
    },
    {
      id: 'primary',
      category: 'primary',
      badge: 'Primary',
      title: 'Primary Level',
      meta: 'Grades 1 to 5 • Including Grade 5 Scholarship Exam',
      desc: 'Strong foundational coaching in core subjects across Grades 1–5 with structured preparation for the Grade 5 Scholarship Examination.',
      subjects: ['Grades 1–5', 'Scholarship Exam', 'Maths', 'Languages'],
      mode: 'Physical + Guided Practice',
      schedule: 'Weekday Afternoons & Weekends',
      lecturer: 'Primary Education Panel',
      fee: 'Contact Admissions for Monthly Fees',
      image: 'assets/images/prog-primary.jpg',
      highlights: [
        'Complete Grades 1 to 5 curriculum coverage with engaging activities',
        'Targeted Grade 5 Scholarship Exam papers, logic drills & time management',
        'Strong reading, writing, English & foundational mathematics skills',
        'Monthly progress assessments shared with parents'
      ]
    },
    {
      id: 'junior-secondary',
      category: 'junior',
      badge: 'Junior Sec.',
      title: 'Junior Secondary Level',
      meta: 'Grades 6 to 9 • Core Subject Foundations',
      desc: 'Builds confident study habits and conceptual clarity across Grades 6–9 to prepare learners smoothly for O/L subject mastery.',
      subjects: ['Grades 6–9', 'Maths', 'Science', 'English', 'ICT'],
      mode: 'Physical + Live LMS',
      schedule: 'Weekday Evenings & Saturdays',
      lecturer: 'Junior Secondary Academic Panel',
      fee: 'Contact Admissions for Monthly Fees',
      image: 'assets/images/prog-junior.jpg',
      highlights: [
        'Structured coverage across Grades 6, 7, 8 & 9 national/English syllabi',
        'Hands-on concept clarity in Mathematics, Science, English & ICT',
        'Term-test revision workshops and printed model question packs',
        'Smooth academic bridging towards G.C.E. O/L readiness'
      ]
    },
    {
      id: 'senior-secondary-ol',
      category: 'ol',
      badge: 'G.C.E. O/L',
      title: 'Senior Secondary Level (O/L)',
      meta: 'Grades 10 to 11 • G.C.E. Ordinary Level',
      desc: 'Comprehensive tuition preparing Grades 10 to 11 students for the G.C.E. Ordinary Level Examination with full revision and paper clinics.',
      subjects: [
        'Sinhala',
        'Religion',
        'Mathematics',
        'English',
        'Science',
        'History',
        'Category 1',
        'Category 2',
        'Category 3'
      ],
      mode: 'Physical + LMS Replay',
      schedule: 'Weekday Evenings & Weekends',
      lecturer: 'Senior O/L Academic Panel',
      fee: 'From LKR 1,500',
      image: 'assets/images/prog-ol.jpg',
      highlights: [
        'Full Grades 10 to 11 syllabus completion with colour-coded tute packs',
        '10-year past-paper discussions & timed mock examinations',
        'Full HD recorded lessons accessible 24/7 via Smart LMS',
        'Monthly unit tests with automated parent progress reports'
      ]
    },
    {
      id: 'collegiate-al',
      category: 'al',
      badge: 'G.C.E. A/L',
      title: 'Collegiate Level (A/L)',
      meta: 'Grades 12 to 13 • G.C.E. Advanced Level',
      desc: 'Intensive academic streams preparing Grades 12 to 13 students for the G.C.E. Advanced Level Examination across Science, Commerce, Arts & Tech.',
      subjects: ['Grades 12–13', 'Physical Science', 'Bio Science', 'Commerce'],
      mode: 'Physical + Live LMS',
      schedule: 'Weekends & Evening Theory',
      lecturer: 'Eng. Ruwan Perera & Senior Panel',
      fee: 'From LKR 4,500 / subject',
      image: 'assets/images/prog-al.jpg',
      highlights: [
        'Complete theory, practical workshops & revision for Grades 12 to 13',
        'Weekly timed paper classes with island-wide ranking sheets',
        'Dedicated mentoring for Medicine, Engineering, Computing & Business entrants',
        '24/7 Smart LMS recordings and small-group doubt-clearing clinics'
      ]
    },
    {
      id: 'vocational-foundation',
      category: 'vocational',
      badge: 'Vocational / NVQ',
      title: 'Vocational / Technical & Foundation Level',
      meta: 'Parallel to or After O/L and A/L',
      desc: 'Industry-aligned Certificates, NVQ courses, and Diplomas equipping students with practical technical, digital, and career-ready skills.',
      subjects: ['Certificates', 'NVQ Courses', 'Diplomas', 'Foundation'],
      mode: 'Lab Practical + Hybrid',
      schedule: 'Flexible Weekday & Weekend Batches',
      lecturer: 'Industry-Certified Trainers & Faculty',
      fee: 'Flexible Monthly Installments',
      image: 'assets/images/prog-vocational.jpg',
      highlights: [
        'Recognized Certificates, NVQ courses & Foundation Diplomas',
        'Ideal parallel to or immediately after G.C.E. O/L and A/L',
        'Hands-on practical labs in IT, technical skills, English & business',
        'Clear progression pathway into Higher National Diplomas & degrees'
      ]
    },
    {
      id: 'higher-tertiary',
      category: 'tertiary',
      badge: 'Higher Studies',
      title: 'Higher Studies / Tertiary Level',
      meta: 'Undergraduate & Postgraduate Qualifications',
      desc: 'Undergraduate HND & Bachelor’s Degrees (B.Sc., B.A., B.Com.) alongside Postgraduate Diplomas, Master’s (M.Sc., MBA), M.Phil., and Doctoral (Ph.D.) pathways.',
      subjects: ['HND', 'B.Sc. / B.A. / B.Com.', 'M.Sc. / MBA', 'M.Phil. / Ph.D.'],
      mode: 'Hybrid, Weekend & Research',
      schedule: 'Evening, Weekend & Executive Modes',
      lecturer: 'Doctoral & Senior University Faculty',
      fee: 'Semester & Easy-Pay Plans',
      image: 'assets/images/prog-tertiary.jpg',
      highlights: [
        'Undergraduate: Higher National Diplomas (HND) & Bachelor’s Degrees (B.Sc., B.A., B.Com.)',
        'Postgraduate: Postgraduate Diplomas & Master’s Degrees (M.Sc., MBA)',
        'Research Pathways: M.Phil. and Doctoral Degrees (Ph.D.) supervision',
        'Academic library access, research seminars & thesis mentoring'
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll State & Scroll-to-Top Button
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const scrollTopBtn = document.getElementById('scroll-top');

  function handleScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (scrollTopBtn) scrollTopBtn.classList.toggle('is-visible', y > 450);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Toggle & Accordion Dropdowns
     ------------------------------------------------------------------------ */
  const mobileToggle = document.getElementById('mobile-toggle');
  const mainNav = document.getElementById('main-nav');

  function closeMobileNav() {
    if (!mobileToggle || !mainNav) return;
    mobileToggle.classList.remove('is-active');
    mobileToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      mobileToggle.classList.toggle('is-active', open);
      mobileToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mainNav.querySelectorAll('.has-dropdown > .nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 960) {
          e.preventDefault();
          link.parentElement.classList.toggle('is-dropdown-open');
        }
      });
    });

    mainNav.querySelectorAll('a:not(.has-dropdown > .nav-link), button').forEach((el) => {
      el.addEventListener('click', () => {
        if (window.innerWidth <= 960) closeMobileNav();
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Hero Slider (Auto-play, pause on hover, arrows, dots, keyboard)
     ------------------------------------------------------------------------ */
  const heroSlides = Array.from(document.querySelectorAll('.hero-slide'));
  const heroDots = Array.from(document.querySelectorAll('.hero-dot'));
  const heroPrev = document.getElementById('hero-prev');
  const heroNext = document.getElementById('hero-next');
  const heroSection = document.querySelector('.hero');
  let currentSlide = 0;
  let heroTimer = null;

  function showSlide(index) {
    if (!heroSlides.length) return;
    currentSlide = (index + heroSlides.length) % heroSlides.length;
    heroSlides.forEach((s, i) => s.classList.toggle('is-active', i === currentSlide));
    heroDots.forEach((d, i) => {
      const active = i === currentSlide;
      d.classList.toggle('is-active', active);
      d.setAttribute('aria-selected', String(active));
    });
  }

  function startHeroAuto() {
    stopHeroAuto();
    heroTimer = setInterval(() => showSlide(currentSlide + 1), 6500);
  }

  function stopHeroAuto() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  if (heroPrev) heroPrev.addEventListener('click', () => { showSlide(currentSlide - 1); startHeroAuto(); });
  if (heroNext) heroNext.addEventListener('click', () => { showSlide(currentSlide + 1); startHeroAuto(); });
  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.goto));
      startHeroAuto();
    });
  });

  if (heroSection) {
    heroSection.addEventListener('mouseenter', stopHeroAuto);
    heroSection.addEventListener('mouseleave', startHeroAuto);
  }
  startHeroAuto();

  /* ------------------------------------------------------------------------
     5. Render Programmes Grid & Category Filtering
     ------------------------------------------------------------------------ */
  const grid = document.getElementById('programmes-grid');
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));

  function renderProgrammes(filter = 'all') {
    if (!grid) return;
    const list = filter === 'all' ? PROGRAMMES : PROGRAMMES.filter((p) => p.category === filter);

    grid.innerHTML = list
      .map(
        (p) => `
      <article class="prog-card reveal is-visible">
        <div class="prog-card__media">
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <span class="prog-card__badge">${p.badge}</span>
        </div>
        <div class="prog-card__body">
          <span class="prog-card__meta">${p.meta}</span>
          <h3 class="prog-card__title">${p.title}</h3>
          <p class="prog-card__desc">${p.desc}</p>
          <div class="prog-card__subjects">
            ${p.subjects.map((s) => `<span class="subject-chip">${s}</span>`).join('')}
          </div>
          <div class="prog-card__footer">
            <span class="prog-mode">${p.mode}</span>
            <button type="button" class="link-arrow link-btn" data-course-id="${p.id}">
              View Details &rarr;
            </button>
          </div>
        </div>
      </article>`
      )
      .join('');

    grid.querySelectorAll('[data-course-id]').forEach((btn) => {
      btn.addEventListener('click', () => openCourseModal(btn.dataset.courseId));
    });
  }

  function setFilter(filter) {
    filterTabs.forEach((t) => {
      const active = t.dataset.filter === filter;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderProgrammes(filter);
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => setFilter(tab.dataset.filter));
  });

  document.querySelectorAll('[data-filter-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      setFilter(link.dataset.filterJump);
    });
  });

  renderProgrammes('all');

  /* ------------------------------------------------------------------------
     6. Modals: Course Details & Enrollment Form
     ------------------------------------------------------------------------ */
  const courseModal = document.getElementById('course-modal');
  const courseModalBody = document.getElementById('course-modal-body');
  const enrollModal = document.getElementById('enroll-modal');
  const enrollForm = document.getElementById('enroll-form');
  const enrollSuccess = document.getElementById('enroll-success');
  const enrollSuccessText = document.getElementById('enroll-success-text');
  const programSelect = document.getElementById('student-program');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal.is-open').forEach((m) => m.classList.remove('is-open'));
    document.body.style.overflow = '';
  }

  function openCourseModal(id) {
    const p = PROGRAMMES.find((item) => item.id === id);
    if (!p || !courseModalBody) return;

    courseModalBody.innerHTML = `
      <div class="course-detail__hero">
        <img src="${p.image}" alt="${p.title}" />
        <div class="course-detail__heading">
          <span class="prog-card__badge" style="position:static;">${p.badge}</span>
          <h2 id="course-modal-title">${p.title}</h2>
        </div>
      </div>
      <div class="course-detail__body">
        <div class="detail-meta-row">
          <div class="detail-meta-box">
            <span>Schedule</span>
            <strong>${p.schedule}</strong>
          </div>
          <div class="detail-meta-box">
            <span>Faculty Lead</span>
            <strong>${p.lecturer}</strong>
          </div>
          <div class="detail-meta-box">
            <span>Investment</span>
            <strong>${p.fee}</strong>
          </div>
        </div>
        <p>${p.desc}</p>
        <ul class="detail-list">
          ${p.highlights.map((h) => `<li>${h}</li>`).join('')}
        </ul>
        <div style="display:flex; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn--gold btn--lg" data-enroll-from-course="${p.title}">
            Enroll in This Programme
          </button>
          <button type="button" class="btn btn--outline-navy btn--lg" data-close-modal>
            Close
          </button>
        </div>
      </div>
    `;

    courseModalBody.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeAllModals);
    });

    const enrollBtn = courseModalBody.querySelector('[data-enroll-from-course]');
    if (enrollBtn) {
      enrollBtn.addEventListener('click', () => {
        closeAllModals();
        openEnrollModal(p.title);
      });
    }

    openModal(courseModal);
  }

  function openEnrollModal(preselect) {
    if (enrollForm && enrollSuccess) {
      enrollForm.hidden = false;
      enrollSuccess.hidden = true;
    }
    if (preselect && programSelect) {
      const match = Array.from(programSelect.options).find(
        (opt) => opt.value.toLowerCase().includes(preselect.toLowerCase()) ||
                 preselect.toLowerCase().includes(opt.value.toLowerCase())
      );
      if (match) {
        programSelect.value = match.value;
      } else {
        const opt = new Option(preselect, preselect, true, true);
        programSelect.add(opt);
      }
    }
    openModal(enrollModal);
  }

  document.querySelectorAll('[data-open-enroll]').forEach((btn) => {
    btn.addEventListener('click', () => openEnrollModal(btn.dataset.program || ''));
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  if (enrollForm) {
    const enrollMetaBox = document.getElementById('enroll-meta-box');
    const enrollSubmitBtn = enrollForm.querySelector('button[type="submit"]');

    enrollForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('student-name').value.trim();
      const phone = document.getElementById('student-phone').value.trim();
      const email = document.getElementById('student-email').value.trim();
      const dob = document.getElementById('student-dob').value;
      const address = document.getElementById('student-address').value.trim();
      const branch = document.getElementById('student-branch').value;
      const program = document.getElementById('student-program').value;
      const notes = document.getElementById('student-notes').value.trim();

      const originalBtnText = enrollSubmitBtn ? enrollSubmitBtn.textContent : 'Submit Application';
      if (enrollSubmitBtn) {
        enrollSubmitBtn.disabled = true;
        enrollSubmitBtn.textContent = 'Saving & Unlocking LMS...';
      }

      const payload = { name, phone, email, dob, address, branch, program, notes };
      let student = {
        studentId: `BR-2027-${Math.floor(1000 + Math.random() * 9000)}`,
        name,
        phone,
        email,
        dob,
        address,
        branch,
        programme: program,
        message: notes
      };
      let statusHtml = '';

      // Save to backend Excel endpoint (C:\Brightera\assets\files\2027 New Admissions.xlsx)
      if (window.location.protocol.startsWith('http')) {
        try {
          const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            student = data.student;
            statusHtml = data.excelSaved
              ? `<span class="status-ok">Saved to Excel:</span> 2027 New Admissions.xlsx`
              : `<span class="status-warn">Queued for Excel:</span> ${data.statusMessage}`;
          } else {
            statusHtml = `<span class="status-warn">Server note:</span> ${data.error || 'Could not write to Excel right now.'}`;
          }
        } catch {
          statusHtml = `<span class="status-warn">Offline mode:</span> Start <code>start-brightera.bat</code> to auto-save directly to 2027 New Admissions.xlsx.`;
        }
      } else {
        statusHtml = `<span class="status-warn">Offline mode:</span> Open via <code>start-brightera.bat</code> (http://localhost:8000) to auto-save directly into <strong>2027 New Admissions.xlsx</strong>.`;
      }

      // Grant instant Student LMS access in browser storage
      try {
        localStorage.setItem('brightera_lms_student', JSON.stringify(student));
        const reg = JSON.parse(localStorage.getItem('brightera_registered_students') || '[]');
        reg.push(student);
        localStorage.setItem('brightera_registered_students', JSON.stringify(reg));
      } catch {
        // ignore storage errors
      }

      if (enrollSubmitBtn) {
        enrollSubmitBtn.disabled = false;
        enrollSubmitBtn.textContent = originalBtnText;
      }

      enrollForm.hidden = true;
      enrollSuccess.hidden = false;
      enrollSuccessText.textContent = `Welcome, ${name}! Your registration for ${program} (${branch}) is complete and your Student LMS access is unlocked.`;
      if (enrollMetaBox) {
        enrollMetaBox.innerHTML = `
          <div><strong>Student ID:</strong> ${student.studentId}</div>
          <div><strong>Login with:</strong> ${phone}${email ? ` or ${email}` : ''}</div>
          <div>${statusHtml}</div>
        `;
      }
      enrollForm.reset();
    });
  }

  // Auto-open registration modal when navigated to index.html#enroll
  if (window.location.hash === '#enroll') {
    setTimeout(() => openEnrollModal(''), 150);
  }

  /* ------------------------------------------------------------------------
     7. Instant Search Overlay
     ------------------------------------------------------------------------ */
  const searchToggle = document.getElementById('search-toggle');
  const searchOverlay = document.getElementById('search-overlay');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => searchInput && searchInput.focus(), 100);
  }

  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function runSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = `<p class="search-hint">Popular searches: <span>Pre-School</span> <span>Primary</span> <span>O/L</span> <span>A/L</span> <span>NVQ</span> <span>HND</span> <span>Ph.D.</span></p>`;
      bindSearchChips();
      return;
    }

    const hits = PROGRAMMES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q) ||
        p.subjects.some((s) => s.toLowerCase().includes(q))
    );

    if (!hits.length) {
      searchResults.innerHTML = `<p class="search-hint">No exact matches for “${query}”. Try searching for <span>Pre-School</span> <span>Grade 5</span> <span>O/L</span> <span>A/L</span> <span>NVQ</span> or <span>MBA</span>.</p>`;
      bindSearchChips();
      return;
    }

    searchResults.innerHTML = hits
      .map(
        (p) => `
      <div class="search-hit" data-hit-id="${p.id}">
        <div>
          <h4>${p.title}</h4>
          <p>${p.subjects.join(' • ')}</p>
        </div>
        <span class="tag">${p.badge}</span>
      </div>`
      )
      .join('');

    searchResults.querySelectorAll('[data-hit-id]').forEach((row) => {
      row.addEventListener('click', () => {
        closeSearch();
        openCourseModal(row.dataset.hitId);
      });
    });
  }

  function bindSearchChips() {
    if (!searchResults) return;
    searchResults.querySelectorAll('.search-hint span').forEach((chip) => {
      chip.addEventListener('click', () => {
        searchInput.value = chip.textContent;
        runSearch(chip.textContent);
      });
    });
  }

  if (searchToggle) searchToggle.addEventListener('click', openSearch);
  document.querySelectorAll('[data-close-search]').forEach((el) => el.addEventListener('click', closeSearch));
  if (searchInput) searchInput.addEventListener('input', (e) => runSearch(e.target.value));
  bindSearchChips();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSearch();
      closeAllModals();
      closeMobileNav();
    }
  });

  /* ------------------------------------------------------------------------
     8. Testimonials Carousel
     ------------------------------------------------------------------------ */
  const testCards = Array.from(document.querySelectorAll('.testimonial-card'));
  const testDots = Array.from(document.querySelectorAll('.test-dot'));
  const testPrev = document.getElementById('test-prev');
  const testNext = document.getElementById('test-next');
  let testIndex = 0;

  function showTestimonial(i) {
    if (!testCards.length) return;
    testIndex = (i + testCards.length) % testCards.length;
    testCards.forEach((c, idx) => c.classList.toggle('is-active', idx === testIndex));
    testDots.forEach((d, idx) => d.classList.toggle('is-active', idx === testIndex));
  }

  if (testPrev) testPrev.addEventListener('click', () => showTestimonial(testIndex - 1));
  if (testNext) testNext.addEventListener('click', () => showTestimonial(testIndex + 1));
  testDots.forEach((dot) => {
    dot.addEventListener('click', () => showTestimonial(Number(dot.dataset.test)));
  });

  /* ------------------------------------------------------------------------
     9. Newsletter Subscription
     ------------------------------------------------------------------------ */
  const newsForm = document.getElementById('newsletter-form');
  const newsMsg = document.getElementById('newsletter-msg');

  if (newsForm && newsMsg) {
    newsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      newsMsg.textContent = 'Thank you! You are subscribed to Brightera updates.';
      newsForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     10. Accessibility Widget (Font Size & High Contrast)
     ------------------------------------------------------------------------ */
  const a11yToggle = document.getElementById('a11y-toggle');
  const a11yMenu = document.getElementById('a11y-menu');
  const contrastToggle = document.getElementById('contrast-toggle');
  let fontScale = 1;

  if (a11yToggle && a11yMenu) {
    a11yToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      a11yMenu.classList.toggle('is-open');
    });
    document.addEventListener('click', (e) => {
      if (!a11yMenu.contains(e.target) && e.target !== a11yToggle) {
        a11yMenu.classList.remove('is-open');
      }
    });
  }

  document.querySelectorAll('[data-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.font;
      if (action === 'up') fontScale = Math.min(1.2, +(fontScale + 0.08).toFixed(2));
      if (action === 'down') fontScale = Math.max(0.9, +(fontScale - 0.08).toFixed(2));
      if (action === 'reset') fontScale = 1;
      document.documentElement.style.setProperty('--font-scale', String(fontScale));
    });
  });

  if (contrastToggle) {
    contrastToggle.addEventListener('click', () => {
      const active = document.body.classList.toggle('high-contrast');
      contrastToggle.classList.toggle('is-active', active);
    });
  }

  /* ------------------------------------------------------------------------
     11. Scroll Reveal & Animated Counters
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  let countersDone = false;
  const statsSection = document.getElementById('stats');

  function animateCounters() {
    if (countersDone) return;
    countersDone = true;
    document.querySelectorAll('.counter').forEach((el) => {
      const target = Number(el.dataset.target);
      const decimals = Number(el.dataset.decimals || 0);
      const duration = 1500;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = target * eased;
        el.textContent = decimals
          ? val.toFixed(decimals)
          : Math.floor(val).toLocaleString('en-US');
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  if (statsSection) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateCounters();
          statsObserver.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    statsObserver.observe(statsSection);
  }
})();
