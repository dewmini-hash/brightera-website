/* ==========================================================================
   Brightera Education Academy — Student LMS Portal Logic
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'brightera_lms_student';
  const REGISTRY_KEY = 'brightera_registered_students';

  const PROGRAMME_MODULES = {
    'pre-school': [
      'Playgroups', 'Nursery', 'Kindergarten', 'Early Phonics & Reading', 'Creative Art & Music', 'Motor Skills & Play'
    ],
    'primary': [
      'Mathematics (Grades 1–5)', 'Sinhala Language', 'English Language', 'Environment & Science', 'Grade 5 Scholarship Logic', 'Religion & Values'
    ],
    'junior': [
      'Mathematics (Grades 6–9)', 'Science', 'English', 'Sinhala', 'History & Geography', 'ICT Foundations'
    ],
    'o/l': [
      'Sinhala', 'Religion', 'Mathematics', 'English', 'Science', 'History', 'Category 1', 'Category 2', 'Category 3'
    ],
    'a/l': [
      'Combined Maths / Biology', 'Physics', 'Chemistry', 'Accounting & Economics', 'Business Studies', 'General English & GIT'
    ],
    'vocational': [
      'Certificate Modules', 'NVQ Core Units', 'Practical Lab Training', 'Foundation IT & Office', 'Diploma Project Work', 'Industry Readiness'
    ],
    'tertiary': [
      'Higher National Diploma (HND)', 'Bachelor’s Degree Core', 'Research Methodology', 'Postgraduate / MBA Seminar', 'M.Phil. / Ph.D. Colloquium', 'Academic Writing & Thesis'
    ]
  };

  function getModulesForProgramme(programme) {
    const p = (programme || '').toLowerCase();
    if (p.includes('pre-school') || p.includes('preschool')) return PROGRAMME_MODULES['pre-school'];
    if (p.includes('primary')) return PROGRAMME_MODULES['primary'];
    if (p.includes('junior')) return PROGRAMME_MODULES['junior'];
    if (p.includes('o/l') || p.includes('ordinary')) return PROGRAMME_MODULES['o/l'];
    if (p.includes('a/l') || p.includes('advanced') || p.includes('collegiate')) return PROGRAMME_MODULES['a/l'];
    if (p.includes('vocational') || p.includes('nvq') || p.includes('foundation')) return PROGRAMME_MODULES['vocational'];
    if (p.includes('higher') || p.includes('tertiary') || p.includes('hnd') || p.includes('ph.d')) return PROGRAMME_MODULES['tertiary'];
    return PROGRAMME_MODULES['o/l'];
  }

  function initials(name) {
    const parts = (name || 'BS').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0] ? p[0].toUpperCase() : '').join('') || 'BS';
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(student) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(student));
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function renderDashboard(student) {
    const gate = document.getElementById('lms-gate');
    const app = document.getElementById('lms-app');
    const logoutBtn = document.getElementById('lms-logout-btn');

    gate.hidden = true;
    app.hidden = false;
    logoutBtn.hidden = false;

    const firstName = (student.name || 'Student').trim().split(/\s+/)[0];
    document.getElementById('lms-avatar').textContent = initials(student.name);
    document.getElementById('lms-student-name').textContent = student.name || 'Brightera Student';
    document.getElementById('lms-student-id').textContent = student.studentId || 'BR-2027-0101';
    document.getElementById('lms-welcome-title').textContent = `Welcome, ${firstName}!`;
    document.getElementById('lms-welcome-sub').textContent =
      `Your Brightera Student LMS access is active. Explore your modules, weekly schedule, and study packs below.`;
    document.getElementById('lms-branch-pill').textContent = student.branch || 'Colombo Main (Nugegoda)';
    document.getElementById('lms-programme-pill').textContent = student.programme || 'Senior Secondary Level (O/L)';

    const modules = getModulesForProgramme(student.programme);
    document.getElementById('lms-stat-subjects').textContent = String(modules.length);
    document.getElementById('lms-stat-lessons').textContent = String(modules.length * 4);

    const cardHtml = (mod, idx) => {
      const pct = Math.min(95, 18 + ((idx * 13) % 45));
      return `
        <article class="lms-subject-card">
          <span class="lms-subject-card__code">Module ${String(idx + 1).padStart(2, '0')}</span>
          <h3>${mod}</h3>
          <p>Live lectures, HD replay access, printable tute pack &amp; monthly revision quiz.</p>
          <div class="lms-progress"><span style="width:${pct}%"></span></div>
          <div class="lms-subject-meta">
            <span>Unit 01 Ready</span>
            <span>${pct}% Intro Complete</span>
          </div>
        </article>`;
    };

    document.getElementById('lms-overview-subjects').innerHTML = modules.slice(0, 6).map(cardHtml).join('');
    document.getElementById('lms-all-subjects').innerHTML = modules.map(cardHtml).join('');

    // Timetable rows built from enrolled modules
    const slots = [
      ['Saturday', '8:30 AM – 10:30 AM'],
      ['Saturday', '11:00 AM – 1:00 PM'],
      ['Sunday', '8:30 AM – 10:30 AM'],
      ['Sunday', '2:00 PM – 4:00 PM'],
      ['Wednesday', '4:30 PM – 6:30 PM'],
      ['Friday', '4:30 PM – 6:30 PM']
    ];
    document.getElementById('lms-timetable-body').innerHTML = modules
      .slice(0, 6)
      .map((mod, i) => {
        const [day, time] = slots[i % slots.length];
        return `
          <tr>
            <td><strong>${day}</strong></td>
            <td>${time}</td>
            <td>${mod}</td>
            <td>${student.branch || 'Hybrid / LMS'}</td>
          </tr>`;
      })
      .join('');

    // Resources list
    document.getElementById('lms-resource-list').innerHTML = [
      ['Student Orientation Guide (2027 Intake)', 'How to join live sessions, watch replays & submit assignments.', 'PDF Pack'],
      [`${student.programme || 'Programme'} — Term 1 Syllabus Breakdown`, 'Week-by-week lesson roadmap and key exam milestones.', 'Syllabus'],
      ['Past Paper Practice Clinic — Starter Set', 'Timed revision questions with structured marking schemes.', 'Workbook'],
      ['Live Class & Replay Room Access', 'Attend your upcoming batch sessions in real time or catch up anytime.', 'HD Video']
    ]
      .map(
        ([title, desc, tag]) => `
        <div class="lms-resource-item">
          <div>
            <h4>${title}</h4>
            <p>${desc}</p>
          </div>
          <span class="lms-resource-tag">${tag}</span>
        </div>`
      )
      .join('');

    // Registration profile summary
    document.getElementById('lms-profile-details').innerHTML = `
      <div class="lms-detail"><span>Student ID</span><strong>${student.studentId || 'Pending'}</strong></div>
      <div class="lms-detail"><span>Name</span><strong>${student.name || '—'}</strong></div>
      <div class="lms-detail"><span>Phone Number</span><strong>${student.phone || '—'}</strong></div>
      <div class="lms-detail"><span>Email</span><strong>${student.email || 'Not provided'}</strong></div>
      <div class="lms-detail"><span>Date of Birth</span><strong>${student.dob || 'Not provided'}</strong></div>
      <div class="lms-detail"><span>Branch</span><strong>${student.branch || '—'}</strong></div>
      <div class="lms-detail lms-detail--full"><span>Home Address</span><strong>${student.address || 'Not provided'}</strong></div>
      <div class="lms-detail lms-detail--full"><span>Programme</span><strong>${student.programme || '—'}</strong></div>
      <div class="lms-detail lms-detail--full"><span>Message</span><strong>${student.message || 'No additional notes.'}</strong></div>
    `;
  }

  function showGate() {
    document.getElementById('lms-gate').hidden = false;
    document.getElementById('lms-app').hidden = true;
    document.getElementById('lms-logout-btn').hidden = true;
  }

  // Tab switching
  function switchTab(tab) {
    document.querySelectorAll('.lms-nav__btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.lms-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.panel === tab);
    });
  }

  document.querySelectorAll('.lms-nav__btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-goto-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.gotoTab));
  });

  // Logout
  document.getElementById('lms-logout-btn').addEventListener('click', () => {
    clearSession();
    showGate();
  });

  // Login form (checks backend server first, then local fallback registry)
  const loginForm = document.getElementById('lms-login-form');
  const loginError = document.getElementById('lms-login-error');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const identifier = document.getElementById('lms-identifier').value.trim();
    if (!identifier) return;

    // 1. Try local Python backend if running
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/lms-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier })
        });
        const data = await res.json();
        if (res.ok && data.ok && data.student) {
          setSession(data.student);
          renderDashboard(data.student);
          return;
        }
        if (res.status === 404) {
          loginError.textContent = data.error || 'No matching registration found.';
          loginError.hidden = false;
          return;
        }
      } catch {
        // Fall through to localStorage check
      }
    }

    // 2. Local browser registry fallback (for file:// offline usage)
    try {
      const reg = JSON.parse(localStorage.getItem(REGISTRY_KEY) || '[]');
      const normP = identifier.replace(/\D+/g, '');
      const normE = identifier.toLowerCase();
      const match = reg.find(
        (s) =>
          (s.studentId || '').toLowerCase() === normE ||
          (normE && (s.email || '').toLowerCase() === normE) ||
          (normP.length >= 7 && (s.phone || '').replace(/\D+/g, '') === normP)
      );
      if (match) {
        setSession(match);
        renderDashboard(match);
        return;
      }
    } catch {
      // ignore
    }

    loginError.textContent = 'No matching registration found. Please register on the main page first to unlock Student LMS access.';
    loginError.hidden = false;
  });

  // Auto-open dashboard if student just registered or is already signed in
  const existing = getSession();
  if (existing && existing.name) {
    renderDashboard(existing);
  } else {
    showGate();
  }
})();
