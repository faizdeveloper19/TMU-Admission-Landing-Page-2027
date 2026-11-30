const ideaCarousel = document.querySelector('.tile-idea');

if (ideaCarousel) {
  const slides = [...ideaCarousel.querySelectorAll('.idea-slide')];
  const dots = [...ideaCarousel.querySelectorAll('.idea-dot')];
  const pauseButton = ideaCarousel.querySelector('.idea-pause');
  let currentSlide = 0;
  let paused = false;
  let rotationTimer;

  function showIdeaSlide(index) {
    currentSlide = index;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === currentSlide;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      if (active) dots[slideIndex].setAttribute('aria-current', 'true');
      else dots[slideIndex].removeAttribute('aria-current');
    });
  }

  function scheduleIdeaRotation() {
    window.clearInterval(rotationTimer);
    if (paused || document.hidden) return;
    rotationTimer = window.setInterval(() => {
      showIdeaSlide((currentSlide + 1) % slides.length);
    }, 9000);
  }

  dots.forEach((dot) => dot.addEventListener('click', () => {
    showIdeaSlide(Number(dot.dataset.slide));
    scheduleIdeaRotation();
  }));

  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.setAttribute('aria-pressed', String(paused));
    pauseButton.setAttribute('aria-label', paused ? 'Resume photograph rotation' : 'Pause photograph rotation');
    pauseButton.querySelector('span').textContent = paused ? '▶' : 'Ⅱ';
    scheduleIdeaRotation();
  });

  document.addEventListener('visibilitychange', scheduleIdeaRotation);
  scheduleIdeaRotation();
}

const gymFlipCard = document.querySelector('.gym-flip-card');

if (gymFlipCard) {
  const front = gymFlipCard.querySelector('.gym-flip-front');
  const back = gymFlipCard.querySelector('.gym-flip-back');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let flipTimer;
  let pointerInside = false;

  function flipGymCard() {
    const flipped = gymFlipCard.classList.toggle('is-flipped');
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
    gymFlipCard.setAttribute('aria-label', flipped ? 'Show TMU gym photo' : 'Show TMU campus photo');
  }

  function scheduleGymFlip() {
    window.clearTimeout(flipTimer);
    if (reducedMotion.matches || document.hidden || pointerInside || gymFlipCard.contains(document.activeElement)) return;
    flipTimer = window.setTimeout(() => {
      flipGymCard();
      scheduleGymFlip();
    }, 6000);
  }

  gymFlipCard.addEventListener('click', () => {
    flipGymCard();
    scheduleGymFlip();
  });
  gymFlipCard.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    pointerInside = true;
    scheduleGymFlip();
  });
  gymFlipCard.addEventListener('pointerleave', () => {
    pointerInside = false;
    scheduleGymFlip();
  });
  gymFlipCard.addEventListener('focusin', scheduleGymFlip);
  gymFlipCard.addEventListener('focusout', () => window.setTimeout(scheduleGymFlip, 0));
  document.addEventListener('visibilitychange', scheduleGymFlip);
  reducedMotion.addEventListener('change', scheduleGymFlip);
  scheduleGymFlip();
}

const awardFlipCard = document.querySelector('.award-flip-card');

if (awardFlipCard) {
  const awardSlides = [
    { src: 'assets/awards/the-ranking.jpeg', alt: 'TMU in THE World University Rankings 2027' },
    { src: 'assets/awards/qs-ranking.jpg', alt: 'TMU in QS Asia University Rankings 2027' },
    { src: 'assets/awards/institution-of-happiness.png', alt: 'TMU QS I-GAUGE Institution of Happiness Award 2025-26' },
    { src: 'assets/awards/naac-accreditation.jpg', alt: 'TMU awarded NAAC A grade accreditation' },
    { src: 'assets/awards/nirf-ranking.jpg', alt: 'TMU in NIRF Engineering Rankings 2025' }
  ];
  const faces = [...awardFlipCard.querySelectorAll('.award-flip-face')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preloadedImages = awardSlides.map((slide) => {
    const image = new Image();
    image.src = slide.src;
    return image;
  });
  let currentSlide = 0;
  let showingBack = false;
  let loadingSlide = false;
  let pointerInside = false;
  let awardTimer;

  async function flipAwardCard() {
    if (loadingSlide) return;
    loadingSlide = true;
    const nextSlide = (currentSlide + 1) % awardSlides.length;
    try {
      await preloadedImages[nextSlide].decode();
      const nextFace = faces[showingBack ? 0 : 1];
      const image = nextFace.querySelector('img');
      image.src = awardSlides[nextSlide].src;
      image.alt = awardSlides[nextSlide].alt;
      showingBack = !showingBack;
      awardFlipCard.classList.toggle('is-flipped', showingBack);
      faces[0].setAttribute('aria-hidden', String(showingBack));
      faces[1].setAttribute('aria-hidden', String(!showingBack));
      currentSlide = nextSlide;
    } catch {
      // Leave the current award visible if the next image cannot load.
    } finally {
      loadingSlide = false;
    }
  }

  function scheduleAwardFlip() {
    window.clearTimeout(awardTimer);
    if (reducedMotion.matches || document.hidden || pointerInside || awardFlipCard.contains(document.activeElement)) return;
    awardTimer = window.setTimeout(async () => {
      await flipAwardCard();
      scheduleAwardFlip();
    }, 4000);
  }

  awardFlipCard.addEventListener('click', async () => {
    await flipAwardCard();
    scheduleAwardFlip();
  });
  awardFlipCard.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    pointerInside = true;
    scheduleAwardFlip();
  });
  awardFlipCard.addEventListener('pointerleave', () => {
    pointerInside = false;
    scheduleAwardFlip();
  });
  awardFlipCard.addEventListener('focusin', scheduleAwardFlip);
  awardFlipCard.addEventListener('focusout', () => window.setTimeout(scheduleAwardFlip, 0));
  document.addEventListener('visibilitychange', scheduleAwardFlip);
  reducedMotion.addEventListener('change', scheduleAwardFlip);
  scheduleAwardFlip();
}

const videoTrigger = document.querySelector('.video-trigger');
const videoDialog = document.querySelector('.student-video-dialog');

if (videoTrigger && videoDialog) {
  const video = videoDialog.querySelector('video');
  const playbackMessage = videoDialog.querySelector('.video-playback-message');

  videoTrigger.addEventListener('click', () => {
    playbackMessage.hidden = true;
    videoDialog.showModal();
    document.body.classList.add('video-open');
    video.play().catch(() => {
      if (!videoDialog.open) return;
      playbackMessage.textContent = video.error
        ? 'The video could not load. Please try again.'
        : 'Press play in the video controls to start watching.';
      playbackMessage.hidden = false;
    });
  });

  videoDialog.querySelector('.video-close').addEventListener('click', () => videoDialog.close());
  videoDialog.addEventListener('click', (event) => {
    const bounds = videoDialog.getBoundingClientRect();
    if (event.target === videoDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) videoDialog.close();
  });
  video.addEventListener('playing', () => { playbackMessage.hidden = true; });
  video.addEventListener('error', () => {
    playbackMessage.textContent = 'The video could not load. Please try again.';
    playbackMessage.hidden = false;
  });
  videoDialog.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
    document.body.classList.remove('video-open');
    videoTrigger.focus({ preventScroll: true });
  });
}

const campusDialog = document.querySelector('.campus-dialog');

if (campusDialog) {
  const photographs = [
    { src: 'assets/story/sports.webp', alt: 'TMU cricket ground and campus at sunset', caption: 'Open spaces. Fresh perspectives. A campus to make your own.' },
    { src: 'assets/story/campus.webp', alt: 'TMU Administrative Block and landscaped gardens', caption: 'A place for new beginnings — the TMU Administrative Block.' },
    { src: 'assets/story/innovation.webp', alt: 'TMU Business Incubation Centre reception', caption: 'Room for your next big idea at the Business Incubation Centre.' },
    { src: 'assets/story/fitness.webp', alt: 'TMU gymnasium and fitness equipment', caption: 'Find your balance, on campus and beyond the classroom.' },
    { src: 'assets/story/student-life.webp', alt: 'A TMU student learning in a laboratory', caption: 'Curiosity becomes experience. Learning comes to life.' }
  ];
  const galleryImage = document.querySelector('#gallery-image');
  const galleryCaption = document.querySelector('#gallery-caption');
  const galleryCount = document.querySelector('#gallery-count');
  let photographIndex = 0;
  let galleryOpener;

  function showPhotograph(index) {
    photographIndex = (index + photographs.length) % photographs.length;
    const photograph = photographs[photographIndex];
    galleryImage.src = photograph.src;
    galleryImage.alt = photograph.alt;
    galleryCaption.textContent = photograph.caption;
    galleryCount.textContent = `${String(photographIndex + 1).padStart(2, '0')} / ${String(photographs.length).padStart(2, '0')}`;
  }

  document.querySelectorAll('[data-gallery]').forEach((button) => {
    button.addEventListener('click', () => {
      galleryOpener = button;
      showPhotograph(Number(button.dataset.gallery));
      campusDialog.showModal();
      document.body.classList.add('gallery-open');
    });
  });
  campusDialog.querySelector('.gallery-close').addEventListener('click', () => campusDialog.close());
  document.querySelector('#gallery-prev').addEventListener('click', () => showPhotograph(photographIndex - 1));
  document.querySelector('#gallery-next').addEventListener('click', () => showPhotograph(photographIndex + 1));
  campusDialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhotograph(photographIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  campusDialog.addEventListener('click', (event) => {
    const bounds = campusDialog.getBoundingClientRect();
    if (event.target === campusDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) campusDialog.close();
  });
  campusDialog.addEventListener('close', () => {
    document.body.classList.remove('gallery-open');
    galleryOpener?.focus({ preventScroll: true });
  });
}

const modeButtons = document.querySelectorAll('[data-mode]');
    const registerFields = document.querySelectorAll('.register-only');
    const loginFields = document.querySelectorAll('.login-only');
    const submitButton = document.querySelector('.submit-button');
    const form = document.querySelector('#admission-form');
    const message = document.querySelector('#form-message');

    function setMode(mode) {
      const isRegister = mode === 'register';
      document.body.classList.toggle('login-mode', !isRegister);
      modeButtons.forEach((button) => {
        if (button.matches('.mode-switch [data-mode]')) {
          button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
        }
      });
      registerFields.forEach((field) => {
        field.hidden = !isRegister;
        field.querySelectorAll('input, select').forEach((input) => { input.required = isRegister; });
        if (field.matches('input, select')) field.required = isRegister;
      });
      loginFields.forEach((field) => {
        field.hidden = isRegister;
        field.querySelectorAll('input').forEach((input) => { input.required = !isRegister; });
      });
      submitButton.querySelector('.submit-label').textContent = isRegister ? 'Create my account' : 'Login to my account';
      message.textContent = '';
    }

    modeButtons.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
    document.querySelector('#refresh-captcha').addEventListener('click', () => {
      const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
      document.querySelector('#captcha-code').textContent = Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
    });
    document.querySelector('#send-otp').addEventListener('click', () => {
      message.textContent = 'OTP sending requires the admissions service.';
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      message.textContent = !document.body.classList.contains('login-mode')
        ? 'Your details are ready. Connect the admissions service to complete registration.'
        : 'Connect the admissions service to verify your login.';
    });

function returnToApplication(mode, focusSelector) {
  setMode(mode);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('#apply').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  form.querySelector(focusSelector)?.focus({ preventScroll: true });
}

document.querySelectorAll('[data-apply-mode]').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  const mode = link.dataset.applyMode;
  returnToApplication(mode, mode === 'login' ? '[name="email"]' : '[name="name"]');
}));

const programmeDataElement = document.querySelector('#programme-data');
const catalogueGrid = document.querySelector('#programme-catalogue');

if (programmeDataElement && catalogueGrid) {
  const catalogueData = JSON.parse(programmeDataElement.textContent);
  const categories = catalogueData.categories;
  // Interleave academic areas so the first page introduces a range of subjects.
  const programmes = [];
  const longestCategory = Math.max(...categories.map((category) => category.programs.length));
  for (let index = 0; index < longestCategory; index += 1) {
    categories.forEach((category) => {
      if (category.programs[index]) programmes.push({ ...category.programs[index], college: category.name, collegeId: category.id });
    });
  }
  const programmeMap = new Map(programmes.map((programme) => [String(programme.id), programme]));
  const search = document.querySelector('#programme-search');
  const college = document.querySelector('#programme-college');
  const levelButtons = [...document.querySelectorAll('[data-level]')];
  const results = document.querySelector('#programme-results');
  const empty = document.querySelector('#programme-empty');
  const more = document.querySelector('#programme-more');
  const showAll = document.querySelector('#programme-show-all');
  const pagination = document.querySelector('.catalogue-pagination');
  const levelNames = { UG: 'Undergraduate', PG: 'Postgraduate', Diploma: 'Diploma' };
  let currentLevel = 'all';
  let visibleCount = 12;

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

  function renderProgrammes() {
    const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matching = programmes.filter((programme) => {
      const haystack = `${programme.title} ${programme.college} ${levelNames[programme.level] || programme.level}`.toLocaleLowerCase();
      return (currentLevel === 'all' || programme.level === currentLevel)
        && (college.value === 'all' || programme.collegeId === college.value)
        && words.every((word) => haystack.includes(word));
    });
    const visible = matching.slice(0, visibleCount);
    catalogueGrid.innerHTML = visible.map((programme) => `<article class="catalogue-card">
      <div class="catalogue-meta"><span>${escapeHTML(levelNames[programme.level] || programme.level)}</span><span aria-hidden="true">↗</span></div>
      <p class="catalogue-college">${escapeHTML(programme.college)}</p><h3>${escapeHTML(programme.title)}</h3>
      <div class="catalogue-actions"><a href="https://www.tmu.ac.in/programme/${encodeURIComponent(programme.slug)}" target="_blank" rel="noopener">Course details <span aria-hidden="true">↗</span></a><button type="button" data-programme-id="${escapeHTML(programme.id)}" aria-label="Enquire about ${escapeHTML(programme.title)}">Enquire <span aria-hidden="true">→</span></button></div></article>`).join('');
    results.textContent = `Showing ${visible.length} of ${matching.length} programmes`;
    empty.hidden = matching.length !== 0;
    pagination.hidden = visible.length >= matching.length;
    showAll.textContent = `Show all ${matching.length} programmes`;
    levelButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.level === currentLevel)));
  }

  function resetCataloguePage() {
    visibleCount = 12;
    renderProgrammes();
  }
  search.addEventListener('input', resetCataloguePage);
  college.addEventListener('change', resetCataloguePage);
  levelButtons.forEach((button) => button.addEventListener('click', () => {
    currentLevel = button.dataset.level;
    resetCataloguePage();
  }));
  document.querySelector('#programme-reset').addEventListener('click', () => {
    search.value = '';
    college.value = 'all';
    currentLevel = 'all';
    resetCataloguePage();
  });
  more.addEventListener('click', () => {
    visibleCount += 12;
    renderProgrammes();
  });
  showAll.addEventListener('click', () => {
    visibleCount = programmes.length;
    renderProgrammes();
  });
  catalogueGrid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-programme-id]');
    if (!button) return;
    const programme = programmeMap.get(button.dataset.programmeId);
    if (!programme) return;
    const stream = form.querySelector('[name="stream"]');
    if (![...stream.options].some((option) => option.value === programme.college)) {
      const option = document.createElement('option');
      option.value = programme.college;
      option.textContent = programme.college;
      stream.appendChild(option);
    }
    stream.value = programme.college;
    form.querySelector('[name="programme-type"]').value = levelNames[programme.level] || programme.level;
    const specialisation = form.querySelector('[name="specialization"]');
    specialisation.querySelectorAll('[data-catalogue-option]').forEach((option) => option.remove());
    const option = document.createElement('option');
    option.value = programme.title;
    option.textContent = programme.title;
    option.dataset.catalogueOption = 'true';
    specialisation.appendChild(option);
    specialisation.value = programme.title;
    returnToApplication('register', '[name="name"]');
  });
  renderProgrammes();
}

/* ---------- Awards & Recognition: certificate showcase ---------- */
(() => {
  /* 26 certificates: [supplied title (exact), award name, description]; images are assets/awards/<number>.webp (1:1) */
  const AWARDS = [
    ["NIRF Rank 2025 – Engineering (Band 201–300)", "NIRF Rank 2025", "Ranked in the NIRF 2025 Engineering category, placing within the 201–300 band among engineering institutions in India."],
    ["NATIONAL – Education Award", "National Education Award", "A national-level award recognising the institution’s contribution to education."],
    ["EXCELLENCE – Award for Outstanding Management", "Outstanding Management Award", "An excellence award recognising outstanding management at the institution."],
    ["AASOCHAM – GEM Certification", "AASOCHAM GEM Certification", "A GEM certification issued under the AASOCHAM banner, recognising the institution’s credentials."],
    ["RATED A+ – Quality Management Education", "A+ Rating", "Rated A+ for the quality of its management education."],
    ["CSI – Accreditation", "CSI Accreditation", "Accreditation granted by CSI, recognising the institution’s programmes against the body’s standards."],
    ["A++ RATING – for Top B-Schools", "A++ Rating", "An A++ rating that places the institution among the top B-schools."],
    ["RATED A++ – All India B-School Survey", "All India B-School Survey", "Rated A++ in the All India B-School Survey, which evaluates business schools across the country."],
    ["ASSOCHAM – GEM Certification", "ASSOCHAM GEM Certification", "A GEM certification issued by ASSOCHAM, recognising the institution’s credentials."],
    ["OBE – Excellence Award", "OBE Excellence Award", "An excellence award recognising the institution’s practice of outcome-based education (OBE)."],
    ["GOLD BAND – For Sustainability", "Gold Band for Sustainability", "A Gold Band distinction recognising the institution’s commitment to sustainability."],
    ["EXCELLENCE – in Qualified Faculty & Courses Offered", "Excellence in Faculty & Courses", "Recognises excellence in the qualifications of the faculty and in the courses the institution offers."],
    ["ENTREPRENEURIAL – Success Recognition", "Entrepreneurial Success", "A recognition for entrepreneurial success associated with the institution."],
    ["ICI – Member", "ICI Membership", "Confirms the institution’s membership of ICI."],
    ["AITMC – Recognition for Best Management", "Best Management Recognition", "A recognition from AITMC for best management practices."],
    ["NABL – Accreditation", "NABL Accreditation", "Accreditation from NABL, the national accreditation body for testing and calibration laboratories."],
    ["GOVT OF INDIA – Recognition for Innovation", "Recognition for Innovation", "A recognition from the Government of India for innovation."],
    ["NAAC A – Accreditation", "NAAC A Accreditation", "Accredited with an A grade by the National Assessment and Accreditation Council (NAAC)."],
    ["SIRO – Recognition", "SIRO Recognition", "A recognition awarded by SIRO, acknowledging the institution’s research and innovation work."],
    ["NBA – Accreditation", "NBA Accreditation", "Accreditation from the National Board of Accreditation (NBA), which assesses the quality of technical programmes."],
    ["DIAMOND BAND – in OBE Rankings 2024", "Diamond Band, OBE Rankings 2024", "Placed in the Diamond Band of the 2024 OBE Rankings for outcome-based education."],
    ["QUALITY – Control Certification", "Quality Control Certification", "A certification confirming that the institution meets quality control standards."],
    ["BEST INSTITUTION – of the Year 2013", "Best Institution of the Year 2013", "Named Best Institution of the Year in 2013."],
    ["RATED A++ – All India B-School Survey", "All India B-School Survey", "Rated A++ in the All India B-School Survey, which evaluates business schools across the country."],
    ["A+ RATING – For Quality Management Education", "A+ Rating", "An A+ rating for the quality of its management education."],
    ["UGC – Approval", "UGC Approval", "Confirms the institution’s approval by the University Grants Commission (UGC)."]
  ].map(([t, n, d], i) => ({ t, n, d, s: `assets/awards/${i + 1}.webp` }));

  const $ = (id) => document.getElementById(id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const N = AWARDS.length;
  const pad = (n) => String(n).padStart(2, '0');
  const stage = $('aw-stage'), lb = $('aw-lb'), lbImg = $('aw-lb-img'), frame = $('aw-frame'), section = $('awards');
  const certEl = $('aw-cert'), nameEl = $('aw-name'), subEl = $('aw-sub'), descEl = $('aw-desc');
  const textEls = [nameEl, subEl, descEl];

  let shown = 0;      /* index currently on screen */
  let target = 0;     /* index the user last asked for */
  let dir = 1;        /* direction of the last navigation click */
  let busy = false, closing = false;

  $('aw-all').textContent = '/ ' + pad(N);

  /* Subtitle: the supplied title with the award name removed when it leads (e.g. "Engineering (Band 201–300)"),
     otherwise the supplied title's descriptor after the dash. */
  function subtitle(a) {
    const sep = ' – ';
    if (a.t.startsWith(a.n)) return a.t.slice(a.n.length).replace(/^\s*[–-]\s*/, '');
    const k = a.t.indexOf(sep);
    return k > -1 ? a.t.slice(0, k) + sep + a.t.slice(k + sep.length) : a.t;
  }

  /* Image preloading: each certificate is fetched and decoded once, before it is ever shown */
  const cache = new Map();
  function ready(i) {
    if (!cache.has(i)) {
      const im = new Image();
      im.src = AWARDS[i].s;
      cache.set(i, im.decode ? im.decode().catch(() => {}) : new Promise((r) => { im.onload = im.onerror = r; }));
    }
    return cache.get(i);
  }

  /* Write one award's content into the page (no animation here) */
  function paint(i) {
    const a = AWARDS[i];
    shown = i;

    const img = $('aw-img');
    img.src = a.s; img.alt = a.t;
    descEl.textContent = a.d;

    /* Title: first word softer, remainder bold (matches the reference) */
    nameEl.textContent = '';
    const parts = a.n.split(' ');
    if (parts.length > 1) {
      const lead = document.createElement('span');
      lead.className = 'aw-lead';
      lead.textContent = parts.shift() + ' ';
      nameEl.append(lead, parts.join(' '));
    } else {
      nameEl.textContent = a.n;
    }
    subEl.textContent = subtitle(a);

    $('aw-cur').textContent = pad(i + 1);
    $('aw-bar').style.setProperty('--p', (i + 1) / N);
    if (lb.open) paintLb(i, true);
  }

  /* Viewer image */
  function paintLb(i, animate) {
    const a = AWARDS[i];
    lbImg.src = a.s;
    lbImg.alt = a.t;
    lbImg.classList.remove('aw-swap');
    if (animate && !RM.matches) {
      lbImg.style.setProperty('--dir', dir);
      void lbImg.offsetWidth;
      lbImg.classList.add('aw-swap');
    }
  }

  /* Coordinated transition (Web Animations API):
     OUT  – certificate and text ease away opposite to the travel direction (~140 ms)
     swap – content is replaced only once the next image is decoded, inside a single frame
     IN   – certificate slides/fades/scales in, then title, subtitle and description follow in a short stagger (~430–520 ms) */
  const EASE_OUT = 'cubic-bezier(.4, 0, 1, 1)';
  const EASE_IN = 'cubic-bezier(.16, 1, .3, 1)';
  const settle = (list) => Promise.all(list.map((a) => a.finished.catch(() => {})));

  async function show(i, d) {
    await ready(i);
    if (RM.matches || lb.open || document.hidden || !certEl.animate) { paint(i); return; }

    const slide = 26;
    const outs = [
      certEl.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * slide}px) scale(.985)` }],
        { duration: 140, easing: EASE_OUT, fill: 'forwards' }),
      ...textEls.map((el, k) => el.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-d * 12}px)` }],
        { duration: 110, delay: k * 15, easing: EASE_OUT, fill: 'forwards' }))
    ];
    await settle(outs);

    /* swap + start "in" in the same task: no frame is painted in between, so there is no flash */
    paint(i);
    outs.forEach((a) => a.cancel());
    stage.classList.remove('aw-swap'); void stage.offsetWidth; stage.classList.add('aw-swap');

    const ins = [
      certEl.animate(
        [{ opacity: 0, transform: `translateX(${d * slide}px) scale(.97)` }, { opacity: 1, transform: 'none' }],
        { duration: 430, easing: EASE_IN, fill: 'backwards' }),
      ...textEls.map((el, k) => el.animate(
        [{ opacity: 0, transform: `translateX(${d * 16}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: 30 + k * 40, easing: EASE_IN, fill: 'backwards' }))
    ];
    await settle(ins);
  }

  /* Navigation queue: rapid clicks only move the target; transitions never overlap */
  async function run() {
    if (busy) return;
    busy = true;
    try {
      while (shown !== target) await show(target, dir);
    } finally {
      busy = false;
    }
    ready((shown + 1) % N); ready((shown - 1 + N) % N);
  }

  function step(d) {
    dir = d > 0 ? 1 : -1;
    target = (target + d + N) % N;
    run();
  }

  $('aw-prev').addEventListener('click', () => step(-1));
  $('aw-next').addEventListener('click', () => step(1));

  /* Viewer open / close */
  let opener;
  function openLb(from) {
    if (lb.open) return;
    opener = from || frame;
    closing = false;
    lb.classList.remove('aw-closing');
    paintLb(shown, false);
    lb.showModal();
    document.body.classList.add('media-open');
    ready((shown + 1) % N); ready((shown - 1 + N) % N);
  }

  function closeLb() {
    if (!lb.open || closing) return;
    if (RM.matches) { lb.close(); return; }
    closing = true;
    lb.classList.add('aw-closing');
    setTimeout(() => { lb.classList.remove('aw-closing'); closing = false; if (lb.open) lb.close(); }, 240);
  }

  frame.addEventListener('click', () => openLb(frame));
  $('aw-lb-x').addEventListener('click', closeLb);
  lb.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));

  /* Explore Awards: bring the featured certificate into focus (scroll + highlight), then open the viewer */
  $('aw-explore').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    frame.classList.remove('aw-pulse'); void frame.offsetWidth;
    if (!RM.matches) frame.classList.add('aw-pulse');
    const r = frame.getBoundingClientRect();
    const visible = r.top >= 0 && r.bottom <= innerHeight;
    if (!visible) frame.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => openLb(btn), RM.matches ? 0 : (visible ? 280 : 560));
  });

  /* Click anywhere on the backdrop (not the certificate or a button) closes */
  lb.addEventListener('click', (e) => { if (!e.target.closest('button, img')) closeLb(); });

  /* Escape: animate out instead of an instant close */
  lb.addEventListener('cancel', (e) => { e.preventDefault(); closeLb(); });

  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });

  lb.addEventListener('close', () => {
    document.body.classList.remove('media-open');
    opener?.focus({ preventScroll: true });
  });

  /* Swipe left / right on touch screens */
  let tx = 0, ty = 0;
  lb.addEventListener('touchstart', (e) => { tx = e.changedTouches[0].clientX; ty = e.changedTouches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* Keyboard browsing when focus is inside the section */
  section.addEventListener('keydown', (e) => {
    if (lb.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  /* Subtle tilt + glare on the featured certificate (fine pointers only) */
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  let raf = 0;
  frame.addEventListener('pointermove', (e) => {
    if (!fine.matches || RM.matches || e.pointerType !== 'mouse') return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      frame.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
      frame.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg');
      frame.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      frame.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      frame.style.setProperty('--go', '1');
    });
  });
  frame.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    ['--rx', '--ry', '--go'].forEach((p) => frame.style.removeProperty(p));
  });

  paint(0);
  ready(1); ready(N - 1);
    
})();

const storiesSection = document.querySelector('#testimonials');
if (storiesSection) {
  const stories = [
  {
    name: 'Aarav Sharma',
    url: 'https://www.youtube.com/watch?v=2YsMcRR8szk',
    img: 'assets/testimonials/vid-banner-1.webp'
  },
  {
    name: 'Ananya Verma',
    url: 'https://www.youtube.com/watch?v=att24uD3XQE',
    img: 'assets/testimonials/vid-banner-2.webp'
  },
  {
    name: 'Rohan Mehta',
    url: 'https://www.youtube.com/watch?v=NL8D4wwUXaA',
    img: 'assets/testimonials/vid-banner-3.webp'
  },
  {
    name: 'Priya Singh',
    url: 'https://www.youtube.com/watch?v=tmzjg4HDQAI',
    img: 'assets/testimonials/vid-banner-4.webp'
  },
  {
    name: 'Arjun Malhotra',
    url: 'https://www.youtube.com/watch?v=b4ZBeRQvVgM',
    img: 'assets/testimonials/vid-banner-5.webp'
  }
];
  const storyCount = stories.length;
  let activeStory = 0;
  const storyMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storyReduce = () => storyMotionQuery.matches;
  const byId = (id) => document.getElementById(id);
  const pad2 = (value) => String(value).padStart(2, '0');
  const wrapIndex = (value) => ((value % storyCount) + storyCount) % storyCount;

  /* Source detection: a testimonial "url" is either a YouTube link (played by the official
     YouTube IFrame Player API) or a locally hosted video file such as assets/videos/name.mp4
     (played by the custom HTML5 player below). The two systems never share code paths. */
  const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
  const LOCAL_VIDEO_FILE = /\.(mp4|m4v|webm|ogv|ogg|mov)$/i;

  function youTubeId(url) {
    try {
      const parsed = new URL(url, window.location.href);
      const host = parsed.hostname.replace(/^www\./, '').replace(/^m\./, '');
      let id = '';
      if (host === 'youtu.be') {
        id = parsed.pathname.split('/')[1] || '';
      } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts[0] === 'watch') id = parsed.searchParams.get('v') || '';
        else if (['embed', 'shorts', 'live', 'v'].includes(parts[0])) id = parts[1] || '';
      }
      return YOUTUBE_ID.test(id) ? id : '';
    } catch (error) {
      return '';
    }
  }

  function detectSource(url) {
    const id = youTubeId(url);
    if (id) return { type: 'youtube', id };
    try {
      const parsed = new URL(url, window.location.href);
      if (LOCAL_VIDEO_FILE.test(parsed.pathname)) return { type: 'local', src: parsed.href };
    } catch (error) { /* fall through */ }
    return null;
  }
  stories.forEach((story) => { story.source = detectSource(story.url); });

  const nameEl = byId('ts-name');
  const kickerEl = byId('ts-kicker');
  const subEl = byId('ts-sub');
  const stripEl = byId('ts-strip');
  const switcherEl = byId('ts-sw');
  const lensEl = byId('ts-sel');
  const stageEl = byId('ts-stage');
  const posterEl = byId('ts-poster');
  const layersEl = byId('ts-layers');
  const playButton = byId('ts-play');
  const modalEl = byId('ts-modal');
  const modalClose = byId('ts-modal-close');
  const modalVideo = byId('ts-modal-video');
  const tiles = [];

  stories.forEach((story, index) => {
    const item = document.createElement('li');
    item.style.setProperty('--ts-i', index);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ts-tile';
    button.setAttribute('aria-label', `Story ${index + 1}: ${story.name}`);
    const thumb = document.createElement('span');
    thumb.className = 'ts-thumb';
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.loading = 'lazy';
    image.src = story.img;
    thumb.appendChild(image);
    const label = document.createElement('span');
    label.className = 'ts-lab';
    const number = document.createElement('b');
    number.textContent = pad2(index + 1);
    const firstName = document.createElement('span');
    firstName.textContent = story.name.split(' ')[0];
    label.append(number, firstName);
    button.append(thumb, label);
    button.addEventListener('click', () => selectStory(index));
    item.appendChild(button);
    stripEl.appendChild(item);
    tiles.push({ item, button, thumb });
  });

  /* coordinated info swap: old text eases out, new text slides in together */
  let infoTimer = 0;
  function swapInfo(story, index, first) {
    const apply = () => {
      nameEl.textContent = story.name;
      kickerEl.textContent = `Story ${index + 1} of ${storyCount}`;
    };
    window.clearTimeout(infoTimer);
    const els = [nameEl, kickerEl, subEl];
    if (first || storyReduce()) { apply(); return; }
    els.forEach((el) => { el.classList.remove('ts-in'); el.classList.add('ts-out'); });
    infoTimer = window.setTimeout(() => {
      apply();
      els.forEach((el) => { el.classList.remove('ts-out'); void el.offsetWidth; el.classList.add('ts-in'); });
    }, 260);
  }

  /* Position of an element inside the switcher from layout offsets, so running
     entrance animations (which use transforms) never skew the gold lens. */
  function offsetWithin(container, element) {
    let left = 0;
    let top = 0;
    let node = element;
    while (node && node !== container) {
      left += node.offsetLeft;
      top += node.offsetTop;
      node = node.offsetParent;
    }
    return node === container ? { left, top } : null;
  }

  /* gold lens */
  function placeLens() {
    const thumb = tiles[activeStory].thumb;
    lensEl.style.width = `${thumb.offsetWidth}px`;
    lensEl.style.height = `${thumb.offsetHeight}px`;
    let position = offsetWithin(switcherEl, thumb);
    if (!position) {
      const switcherRect = switcherEl.getBoundingClientRect();
      const thumbRect = thumb.getBoundingClientRect();
      position = { left: thumbRect.left - switcherRect.left + switcherEl.scrollLeft, top: thumbRect.top - switcherRect.top + switcherEl.scrollTop };
    }
    lensEl.style.transform = `translate(${position.left}px, ${position.top}px)`;
  }

  function revealActiveTile(smooth) {
    if (switcherEl.scrollWidth > switcherEl.clientWidth + 1) {
      const thumb = tiles[activeStory].thumb;
      const position = offsetWithin(switcherEl, thumb);
      const thumbLeft = position ? position.left : thumb.offsetLeft;
      switcherEl.scrollTo({ left: thumbLeft - (switcherEl.clientWidth - thumb.offsetWidth) / 2, behavior: smooth && !storyReduce() ? 'smooth' : 'auto' });
    }
  }

  function setPoster(index, direction, first) {
    const story = stories[index];
    const image = new Image();
    image.alt = `${story.name} video thumbnail`;
    image.draggable = false;
    image.src = story.img;
    layersEl.classList.toggle('ts-rev', direction < 0);
    /* settle any in-flight transition so nothing overlaps or flickers */
    while (layersEl.children.length > 1) layersEl.removeChild(layersEl.firstChild);
    const previous = layersEl.lastElementChild;
    layersEl.appendChild(image);
    playButton.setAttribute('aria-label', `Play video: ${story.name}`);
    if (first || storyReduce()) {
      while (image.previousSibling) layersEl.removeChild(image.previousSibling);
      return;
    }
    if (previous) previous.classList.add('ts-out');
    image.classList.add('ts-in');
    let done = false;
    const clean = () => {
      if (done) return;
      done = true;
      while (image.previousSibling) layersEl.removeChild(image.previousSibling);
      image.classList.remove('ts-in');
    };
    image.addEventListener('animationend', clean);
    window.setTimeout(clean, 1150);
  }

  function resetVideo() {
    stageEl.innerHTML = '';
    posterEl.classList.remove('ts-hidden');
  }

  function selectStory(index, direction, first) {
    index = wrapIndex(index);
    if (index === activeStory && !first) return;
    direction = direction || (index > activeStory ? 1 : -1);
    activeStory = index;
    const story = stories[index];
    swapInfo(story, index, first);
    tiles.forEach((tile, tileIndex) => {
      tile.item.classList.toggle('ts-on', tileIndex === index);
      if (tileIndex === index) tile.button.setAttribute('aria-current', 'true');
      else tile.button.removeAttribute('aria-current');
    });
    placeLens();
    revealActiveTile(!first);
    resetVideo();
    setPoster(index, direction, first);
  }

  window.addEventListener('resize', () => {
    placeLens();
    revealActiveTile(false);
  });
  window.addEventListener('load', placeLens);
  if ('ResizeObserver' in window) new ResizeObserver(placeLens).observe(switcherEl);

  /* ---------- video popup ---------- */
  let modalOpener = null;
  let modalOpen = false;
  let playSession = 0;          /* invalidates async work (API load) from an earlier open */
  let ytPlayer = null;          /* active YT.Player, if any */
  let localCleanup = null;      /* teardown for the active custom player, if any */
  const isModalOpen = () => modalOpen;

  /* ----- A. YouTube: official IFrame Player API ----- */
  let ytApiPromise = null;
  const IS_HTTP = /^https?:$/.test(window.location.protocol);

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise((resolve, reject) => {
      const previousReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousReady === 'function') previousReady();
        resolve(window.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => { ytApiPromise = null; reject(new Error('YouTube IFrame API failed to load')); };
      document.head.appendChild(script);
    });
    return ytApiPromise;
  }

  function startYouTube(videoId, session) {
    loadYouTubeApi().then((YT) => {
      /* the popup may have been closed (or reopened for another student) while the API loaded */
      if (session !== playSession || !modalOpen) return;
      const mount = document.createElement('div');
      modalVideo.appendChild(mount);
      ytPlayer = new YT.Player(mount, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          rel: 0,
          playsinline: 1,
          modestbranding: 1,
          controls: 1,
          fs: 1,
          ...(IS_HTTP ? { origin: window.location.origin } : {})
        },
        events: {
          onReady: (event) => {
            if (session === playSession && modalOpen) event.target.playVideo();
          },
          /* 2 / 5 invalid or unplayable, 100 not found, 101 / 150 embedding disabled, 153 missing referrer */
          onError: (event) => {
            /* The popup stays open: YouTube's own player reports the problem inside the frame. */
            if (session !== playSession) return;
            console.warn(`YouTube video ${videoId} cannot be played in the embedded player (error ${event.data}).` +
              (IS_HTTP ? '' : ' This page was opened from file://; serve it over http(s) for YouTube embeds to work.'));
          }
        }
      });
    }).catch((error) => {
      /* The API script is blocked or offline: use YouTube's official embed URL directly. */
      if (session !== playSession || !modalOpen) return;
      console.warn(`${error.message}; using the plain YouTube embed instead.`);
      const frame = document.createElement('iframe');
      const query = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1', modestbranding: '1' });
      if (IS_HTTP) query.set('origin', window.location.origin);
      frame.src = `https://www.youtube.com/embed/${videoId}?${query}`;
      frame.title = 'Student video';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      modalVideo.appendChild(frame);
    });
  }

  function destroyYouTube() {
    if (!ytPlayer) return;
    const player = ytPlayer;
    ytPlayer = null;
    try { if (typeof player.stopVideo === 'function') player.stopVideo(); } catch (error) { /* player not ready */ }
    try { if (typeof player.destroy === 'function') player.destroy(); } catch (error) { /* already removed */ }
  }

  /* ----- B. Local files: custom HTML5 player ----- */
  const LP_SPEEDS = [1, 1.25, 1.5, 2];
  const LP_ICONS = {
    play: '<svg class="ts-lp-ico-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>' +
      '<svg class="ts-lp-ico-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/></svg>',
    back: '<svg class="ts-lp-stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5v4.6h4.6"/><text x="12" y="15" text-anchor="middle">10</text></svg>',
    forward: '<svg class="ts-lp-stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5v4.6h-4.6"/><text x="12" y="15" text-anchor="middle">10</text></svg>',
    fullscreen: '<svg class="ts-lp-stroke ts-lp-ico-enter" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' +
      '<svg class="ts-lp-stroke ts-lp-ico-exit" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'
  };

  const formatClock = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const sec = String(total % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  };

  function makeButton(className, label, html) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    button.innerHTML = html;
    return button;
  }

  function startLocal(src) {
    const wrap = document.createElement('div');
    wrap.className = 'ts-lp';

    const video = document.createElement('video');
    video.className = 'ts-lp-video';
    video.preload = 'metadata';
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.src = src;

    const bar = document.createElement('div');
    bar.className = 'ts-lp-bar';

    const seek = document.createElement('input');
    seek.type = 'range';
    seek.className = 'ts-lp-seek';
    seek.min = '0';
    seek.max = '1000';
    seek.step = '1';
    seek.value = '0';
    seek.setAttribute('aria-label', 'Seek');

    const row = document.createElement('div');
    row.className = 'ts-lp-row';
    const playBtn = makeButton('ts-lp-btn ts-lp-play', 'Play', LP_ICONS.play);
    const backBtn = makeButton('ts-lp-btn', 'Back 10 seconds', LP_ICONS.back);
    const fwdBtn = makeButton('ts-lp-btn', 'Forward 10 seconds', LP_ICONS.forward);
    const time = document.createElement('span');
    time.className = 'ts-lp-time';
    time.textContent = '0:00 / 0:00';
    const spacer = document.createElement('span');
    spacer.className = 'ts-lp-spacer';

    const speedWrap = document.createElement('div');
    speedWrap.className = 'ts-lp-speed';
    const speedBtn = makeButton('ts-lp-btn ts-lp-speed-btn', 'Playback speed', '1x');
    speedBtn.setAttribute('aria-haspopup', 'menu');
    speedBtn.setAttribute('aria-expanded', 'false');
    const menu = document.createElement('div');
    menu.className = 'ts-lp-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    const options = LP_SPEEDS.map((rate) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'ts-lp-opt';
      option.setAttribute('role', 'menuitemradio');
      option.setAttribute('aria-checked', rate === 1 ? 'true' : 'false');
      option.textContent = `${rate}x`;
      option.addEventListener('click', () => {
        video.playbackRate = rate;
        closeMenu();
        speedBtn.focus({ preventScroll: true });
      });
      menu.appendChild(option);
      return { rate, option };
    });
    speedWrap.append(speedBtn, menu);

    const fsBtn = makeButton('ts-lp-btn ts-lp-fs', 'Fullscreen', LP_ICONS.fullscreen);
    const canFullscreen = !!(wrap.requestFullscreen || wrap.webkitRequestFullscreen || video.webkitEnterFullscreen);

    row.append(playBtn, backBtn, fwdBtn, time, seek, speedWrap);
    if (canFullscreen) row.append(fsBtn);
    bar.append(row);
    wrap.append(video, bar);
    modalVideo.appendChild(wrap);

    /* --- behaviour --- */
    let scrubbing = false;
    let idleTimer = 0;

    function closeMenu() {
      menu.hidden = true;
      speedBtn.setAttribute('aria-expanded', 'false');
    }

    function paintProgress() {
      const duration = video.duration;
      const hasDuration = Number.isFinite(duration) && duration > 0;
      const fill = hasDuration ? (video.currentTime / duration) * 100 : 0;
      let buffered = 0;
      if (hasDuration && video.buffered.length) {
        for (let i = 0; i < video.buffered.length; i += 1) {
          if (video.buffered.start(i) <= video.currentTime + 0.5) buffered = Math.max(buffered, video.buffered.end(i));
        }
      }
      if (!scrubbing) seek.value = String(Math.round(fill * 10));
      seek.style.setProperty('--ts-lp-fill', `${(Number(seek.value) / 10).toFixed(2)}%`);
      seek.style.setProperty('--ts-lp-buf', `${hasDuration ? Math.max(fill, (buffered / duration) * 100).toFixed(2) : 0}%`);
      time.textContent = `${formatClock(video.currentTime)} / ${formatClock(hasDuration ? duration : 0)}`;
    }

    function setPlayingState() {
      const playing = !video.paused && !video.ended;
      wrap.classList.toggle('ts-lp-playing', playing);
      playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      wake();
    }

    function toggle() {
      if (video.paused || video.ended) {
        const attempt = video.play();
        if (attempt && attempt.catch) attempt.catch(() => { /* interrupted or blocked: stays paused */ });
      } else {
        video.pause();
      }
    }

    function skip(delta) {
      const duration = Number.isFinite(video.duration) ? video.duration : Infinity;
      video.currentTime = Math.min(Math.max(0, video.currentTime + delta), duration);
      paintProgress();
    }

    function wake() {
      wrap.classList.remove('ts-lp-idle');
      window.clearTimeout(idleTimer);
      if (!video.paused && menu.hidden && !wrap.querySelector(':focus-visible')) {
        idleTimer = window.setTimeout(() => wrap.classList.add('ts-lp-idle'), 2800);
      }
    }

    const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    function toggleFullscreen() {
      if (fsElement()) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else if (wrap.requestFullscreen) {
        wrap.requestFullscreen().catch(() => { /* denied */ });
      } else if (wrap.webkitRequestFullscreen) {
        wrap.webkitRequestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    }
    const onFullscreenChange = () => wrap.classList.toggle('ts-lp-full', fsElement() === wrap);

    playBtn.addEventListener('click', toggle);
    video.addEventListener('click', toggle);
    backBtn.addEventListener('click', () => skip(-10));
    fwdBtn.addEventListener('click', () => skip(10));
    fsBtn.addEventListener('click', toggleFullscreen);
    video.addEventListener('dblclick', () => { if (canFullscreen) toggleFullscreen(); });
    speedBtn.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      speedBtn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    wrap.addEventListener('click', (event) => {
      if (!event.target.closest('.ts-lp-speed')) closeMenu();
    });

    seek.addEventListener('pointerdown', () => { scrubbing = true; });
    seek.addEventListener('input', () => {
      if (Number.isFinite(video.duration)) video.currentTime = (Number(seek.value) / 1000) * video.duration;
      paintProgress();
    });
    const endScrub = () => { scrubbing = false; paintProgress(); };
    seek.addEventListener('change', endScrub);
    seek.addEventListener('pointerup', endScrub);
    seek.addEventListener('pointercancel', endScrub);

    video.addEventListener('timeupdate', paintProgress);
    video.addEventListener('progress', paintProgress);
    video.addEventListener('loadedmetadata', paintProgress);
    video.addEventListener('durationchange', paintProgress);
    video.addEventListener('play', setPlayingState);
    video.addEventListener('pause', setPlayingState);
    video.addEventListener('ended', setPlayingState);
    video.addEventListener('ratechange', () => {
      speedBtn.textContent = `${video.playbackRate}x`;
      options.forEach(({ rate, option }) => option.setAttribute('aria-checked', String(rate === video.playbackRate)));
    });
    video.addEventListener('error', () => {
      console.warn(`The local video "${src}" could not be loaded.`);
    });
    wrap.addEventListener('pointermove', wake);
    wrap.addEventListener('focusin', wake);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);

    localCleanup = () => {
      window.clearTimeout(idleTimer);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      if (fsElement() === wrap) {
        try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (error) { /* ignore */ }
      }
      video.pause();
      video.removeAttribute('src');
      video.load();   /* releases the file so playback and buffering stop completely */
      wrap.remove();
    };

    paintProgress();
    const attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(() => { /* autoplay blocked: user can press play */ });
  }

  /* ----- popup open / close ----- */
  function teardownPlayers() {
    playSession += 1;
    destroyYouTube();
    if (localCleanup) { const cleanup = localCleanup; localCleanup = null; cleanup(); }
    modalVideo.textContent = '';
  }

  function playStory() {
    if (modalOpen) return;
    const story = stories[activeStory];
    const source = story && story.source;
    if (!source) {
      console.warn(`No playable video source for "${story ? story.name : 'story'}".`);
      return;
    }
    if (source.type === 'youtube' && !IS_HTTP) {
      console.warn('Opened from file://. The popup opens, but YouTube refuses embeds without an http(s) origin (error 153); serve the site over http(s), e.g. "python -m http.server".');
    }
    modalOpener = document.activeElement;
    modalOpen = true;
    teardownPlayers();
    const session = playSession;
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('media-open');
    window.requestAnimationFrame(() => {
      if (!modalOpen || session !== playSession) return;
      modalEl.classList.add('ts-modal-open');
      modalClose.focus({ preventScroll: true });
    });
    /* the player is created only now that the popup is open */
    if (source.type === 'youtube') startYouTube(source.id, session);
    else startLocal(source.src);
  }

  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modalEl.classList.remove('ts-modal-open');
    modalEl.setAttribute('aria-hidden', 'true');
    teardownPlayers();   /* destroys the YouTube player / releases the local file: playback stops completely */
    document.body.classList.remove('media-open');
    if (modalOpener && modalOpener.focus) modalOpener.focus({ preventScroll: true });
    modalOpener = null;
  }

  /* switch to the previous / next student while the popup is open */
  function switchModalStory(delta) {
    if (!modalOpen) return;
    selectStory(activeStory + delta, delta);   /* updates the story behind the popup (wraps around) */
    const story = stories[activeStory];
    const source = story && story.source;
    teardownPlayers();                         /* destroys the current YouTube / local player */
    if (!source) {
      console.warn(`No playable video source for "${story ? story.name : 'story'}".`);
      return;
    }
    const session = playSession;
    if (source.type === 'youtube') startYouTube(source.id, session);
    else startLocal(source.src);
  }

  byId('ts-modal-prev').addEventListener('click', () => switchModalStory(-1));
  byId('ts-modal-next').addEventListener('click', () => switchModalStory(1));

  modalClose.addEventListener('click', closeModal);
  modalEl.addEventListener('click', (event) => { if (!event.target.closest('.ts-modal-card')) closeModal(); });
  modalEl.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = Array.from(modalEl.querySelectorAll('button, input, iframe')).filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  posterEl.addEventListener('click', playStory);
  byId('ts-prev').addEventListener('click', () => selectStory(activeStory - 1, -1));
  byId('ts-next').addEventListener('click', () => selectStory(activeStory + 1, 1));

  /* Arrow keys work while this section is on screen, but never steal them from the
     admission form, the programme filters, open dialogs or other widgets. */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeModal(); return; }
    if (isModalOpen()) {
      /* popup open: left / right arrows switch student (the seek slider keeps its own arrow keys) */
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest && event.target.closest('input[type="range"]')) return;
      event.preventDefault();
      switchModalStory(event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!storiesSection.contains(event.target)) {
      const bounds = storiesSection.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (bounds.top > middle || bounds.bottom < middle) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.target.closest && event.target.closest('input, select, textarea, summary, [contenteditable], [role="tab"], [role="slider"]')) return;
    }
    if (event.key === 'ArrowRight') selectStory(activeStory + 1, 1);
    else selectStory(activeStory - 1, -1);
  });

  /* touch swipe on the thumbnail */
  let swipeStartX = 0;
  let swipeStartY = 0;
  posterEl.addEventListener('touchstart', (event) => {
    swipeStartX = event.touches[0].clientX;
    swipeStartY = event.touches[0].clientY;
  }, { passive: true });
  posterEl.addEventListener('touchend', (event) => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStartX;
    const dy = touch.clientY - swipeStartY;
    if (Math.abs(dx) > 56 && Math.abs(dy) < 40) selectStory(activeStory + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  /* Entrance animations were designed for page load; this section sits far down the page,
     so they start when it first scrolls into view. */
  storiesSection.classList.add('ts-js');
  selectStory(0, 1, true);
  const startStories = () => {
    storiesSection.classList.add('ts-inview');
    window.setTimeout(() => { placeLens(); lensEl.classList.add('ts-ready'); }, 900);
  };
  if ('IntersectionObserver' in window) {
    const storiesObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        storiesObserver.disconnect();
        startStories();
      }
    }, { threshold: 0.15 });
    storiesObserver.observe(storiesSection);
  } else {
    startStories();
  }
}

/* ---------- Recruiters (orbital showcase) ----------
   Self-contained: runs only when the section exists, keeps every name private to this closure. */
(function initRecruitersOrbit() {
  const root = document.getElementById('recruiters');
  if (!root || !root.querySelector('#rcr-orbit') || !root.querySelector('#rcr-scene')) return;
  if (root.dataset.rcrInit) return;
  root.dataset.rcrInit = '1';

    const RM = matchMedia('(prefers-reduced-motion: reduce)');
    const MOBILE = matchMedia('(max-width:760px)');
    const $ = (id) => document.getElementById('rcr-' + id);

    /* ---- Geometry (reference px, 1672x941). Centre of orbit, outer radii ---- */
    const CX = 836, CY = 770, RX = 625, RY = 565;
    const CARD_SCALE = .95; /* outer card container is 5% smaller; logo image size is unchanged */
    const FS_MOBILE = 1.12, FS_MOBILE_OLD = 1.28; /* phone card scale: slightly smaller so neighbouring lanes keep a gap */
    const arcPath = (p) => `M${CX - RX * p} ${CY}A${RX * p} ${RY * p} 0 0 1 ${CX + RX * p} ${CY}Z`;
    const SECTORS = { tech: 'Tech & IT', fin: 'Finance & Consulting', con: 'Consumer & Retail', core: 'Engineering & Core' };
    /* Orbit lanes. The page has five concentric rings, counted from the inside out: ring 1 = innermost (around the hub),
       2 = empty, 3 = middle, 4 = empty (its dotted track stays visible), 5 = outermost.
       Only rings 1, 3 and 5 carry recruiters: 3 on ring 1, 4 on ring 3, 5 on ring 5. dir: -1 = clockwise, +1 = anti-clockwise
       (theta grows anti-clockwise). om = angular speed (rad/s). g = which dotted track is highlighted for the lane.
       off = start angle of the lane's first slot. Lane order below: outermost, middle, innermost. */
    const LANES = [
      { rho: .97, dir: -1, om: Math.PI / 62, g: 3, off: Math.PI / 8 },        /* 5th ring (outermost): clockwise, 5 cards */
      { rho: .675, dir: 1, om: Math.PI / 50, g: 1, off: Math.PI / 8 + Math.PI / 16 }, /* 3rd ring (middle): anti-clockwise, 4 cards */
      { rho: .375, dir: -1, om: Math.PI / 44, g: 0, off: Math.PI / 8 - Math.PI / 16 } /* 1st ring (innermost): clockwise, 3 cards */
    ];
    /* [name, logo file, sector, lane, slot, width, height] - cards in a lane are evenly spaced (PI / card count apart);
       lane/slot chosen so cards on neighbouring lanes can never touch */
    const RECRUITERS = [
      ['Yokohama', 'recruiter-09.webp', 'core', 0, 0, 152, 76], ['Lenskart', 'recruiter-07.webp', 'con', 0, 1, 134, 80],
      ['Tata Consultancy Services', 'recruiter-02.webp', 'fin', 0, 2, 126, 68], ['Justdial', 'recruiter-06.webp', 'con', 0, 3, 144, 82],
      ['Vivo', 'recruiter-11.webp', 'core', 0, 4, 140, 74],
      ['ITC', 'recruiter-08.webp', 'con', 1, 0, 130, 80], ['Tech Mahindra', 'recruiter-05.webp', 'tech', 1, 1, 134, 76],
      ['Infosys', 'recruiter-01.webp', 'tech', 1, 2, 132, 76], ['KENT', 'recruiter-10.webp', 'core', 1, 3, 134, 76],
      ['ICICI Securities', 'recruiter-18.webp', 'fin', 2, 0, 154, 78], ['Wipro', 'recruiter-03.webp', 'tech', 2, 1, 140, 84],
      ['HCL', 'recruiter-04.webp', 'tech', 2, 2, 120, 66]
    ].map(([name, f, k, lane, slot, w, h]) => ({ name, src: 'assets/recruiters/' + f, tag: SECTORS[k], lane, slot, w, h }));
    LANES.forEach((L, i) => { L.n = RECRUITERS.filter((r) => r.lane === i).length; });

    /* Static rings: concentric navy bands + dotted gold tracks */
    $('bands').innerHTML =
      [[1, 'g5'], [.86, 'g4'], [.70, 'g3'], [.52, 'g2']].map(([p, g]) =>
        `<path d="${arcPath(p)}" fill="url(#rcr-${g})" stroke="#f1c04d" stroke-opacity=".38" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`).join('');
    const RING_P = [.46, .66, .84, .94];
    $('rings').innerHTML = RING_P.map((p, i) =>
      `<path class="rcr-ring" data-ring="${i + 1}" d="M${CX - RX * p} ${CY}A${RX * p} ${RY * p} 0 0 1 ${CX + RX * p} ${CY}"/>`).join('');
    const ringEls = {};
    root.querySelectorAll('.rcr-ring').forEach((el) => { ringEls[el.dataset.ring] = el; });

    /* Layout: desktop uses the full reference frame, phones use a cropped frame around the arc */
    const FRAME = () => MOBILE.matches ? { x0: 190, y0: 190, w: 1290, h: 610, s: FS_MOBILE } : { x0: 0, y0: 0, w: 1672, h: 941, s: 1 };
    const comp = $('comp'), scene = $('scene'), hubEl = $('hub'), hubK = $('hub-k'), hubName = $('hub-name'), orbit = $('orbit'), stage = $('stage');
    /* Composition scale (90%) and drop (5% of the frame height) about a fixed pivot; desktop only */
    const PY = 530;
    const T = () => MOBILE.matches ? { S: 1, dy: 0 } : { S: .9, dy: 941 * .05 };
    const toStage = (x, y) => { const { S, dy } = T(); return [CX + (x - CX) * S, PY + (y - PY) * S + dy]; };
    let F = FRAME();
    let ready = false;
    let W = 1, H = 1; /* orbit box in CSS px, cached so the animation loop never reads layout */
    let DPR = window.devicePixelRatio || 1;
    /* Snap to a whole device pixel: a moving card never lands on a sub-pixel, so logos stay crisp and don't shimmer */
    const snap = (v) => Math.round(v * DPR) / DPR;
    function layout() {
      F = FRAME();
      DPR = window.devicePixelRatio || 1;
      const r = orbit.getBoundingClientRect();
      W = r.width || 1; H = r.height || 1;
      scene.setAttribute('viewBox', `${F.x0} ${F.y0} ${F.w} ${F.h}`);
      const { S, dy } = T();
      comp.setAttribute('transform', MOBILE.matches ? '' : `translate(${CX} ${PY + dy}) scale(${S}) translate(${-CX} ${-PY})`);
      const [hx, hy] = toStage(CX, MOBILE.matches ? 668 : 648);
      hubEl.style.left = ((hx - F.x0) / F.w * 100) + '%';
      hubEl.style.top = ((hy - F.y0) / F.h * 100) + '%';
      hubEl.style.transform = `translateX(-50%) scale(${S})`;
      cards.forEach((c) => {
        const cw = c.w * F.s * S, ch = c.h * F.s * S; /* card size before the 5% reduction, in reference units */
        c.pw = cw * CARD_SCALE / F.w * W;               /* outer size in px (5% smaller) */
        c.ph = ch * CARD_SCALE / F.h * H;
        c.li.style.width = c.pw + 'px';
        c.li.style.height = c.ph + 'px';
        if (!MOBILE.matches) {
          /* padding shrinks by exactly the amount the card shrank per side -> logo image size unchanged */
          c.li.style.setProperty('--dw', (cw * (1 - CARD_SCALE) / 2).toFixed(4));
          c.li.style.setProperty('--dh', (ch * (1 - CARD_SCALE) / 2).toFixed(4));
        } else {
          /* phones: padding scales with the card, so the logo keeps its place inside it */
          const r = F.s * CARD_SCALE / FS_MOBILE_OLD;
          c.li.style.setProperty('--dw', (12 * (1 - r)).toFixed(4));
          c.li.style.setProperty('--dh', (7 * (1 - r)).toFixed(4));
        }
      });
      render(true);
      if (!ready && W > 1 && H > 1) { ready = true; orbit.classList.add('rcr-ready'); } /* reveal only once positions exist */
    }

    /* Each card keeps its own elliptical radius (rho) and starts exactly at its reference position (theta) */
        let activeEl = null, hovering = false, clearTimer = 0;
    const cards = RECRUITERS.map((r) => {
      const L = LANES[r.lane], rho = L.rho, g = L.g;
      const li = document.createElement('li'); li.className = 'rcr-card';
      li.innerHTML = `<button type="button" class="rcr-logo" aria-label="${r.name}, ${r.tag}"><img src="${r.src}" alt="${r.name}" width="180" height="90"><span class="rcr-ping" aria-hidden="true"></span></button>`;
      const c = { ...r, li, rho, g, th0: L.off + r.slot * Math.PI / L.n, pw: 0, ph: 0, op: -1 };
      const b = li.querySelector('.rcr-logo'), on = () => activate(c, b);
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') deactivate(); });
      b.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') on(); });
      b.addEventListener('focus', on); b.addEventListener('blur', deactivate);
      orbit.appendChild(li);
      return c;
    });

    /* One phase per lane: cards in a lane keep their spacing, lanes turn in alternating directions */
    const phase = LANES.map(() => 0);

    /* Position = one pixel-snapped translate3d (top-left origin). No left/top, no percentage translate. */
    function render(force) {
      const dpr = window.devicePixelRatio || 1;
      if (dpr !== DPR) DPR = dpr;
      cards.forEach((c) => {
        const th = (((c.th0 + phase[c.lane]) % Math.PI) + Math.PI) % Math.PI;
        const [x, y] = toStage(CX + RX * c.rho * Math.cos(th), CY - RY * c.rho * Math.sin(th));
        const px = (x - F.x0) / F.w * W - c.pw / 2;
        const py = (y - F.y0) / F.h * H - c.ph / 2;
        c.li.style.transform = `translate3d(${snap(px)}px,${snap(py)}px,0)`;
        const edge = Math.min(th, Math.PI - th);
        let fade = Math.max(0, Math.min(1, edge / .14));
        if (MOBILE.matches) { /* phones crop the arc: fade a card out completely before its edge reaches the screen edge */
          const inset = Math.min(px, W - (px + c.pw));
          fade = Math.min(fade, Math.max(0, Math.min(1, inset / (c.pw * .5))));
        }
        const op = Math.round(fade * 100) / 100;
        if (force || op !== c.op) { c.li.style.opacity = op; c.op = op; }
      });
    }

    /* Text swap (old and new share one grid cell, so layout never shifts) */
    function swapText(el, text) {
      const cur = el.querySelector('.rcr-sw:not(.rcr-out)');
      if (cur && cur.dataset.t === text) return;
      if (cur) { if (RM.matches) cur.remove(); else { cur.classList.add('rcr-out'); setTimeout(() => cur.remove(), 260); } }
      const next = document.createElement('span');
      next.className = 'rcr-sw' + (RM.matches ? '' : ' rcr-enter'); next.dataset.t = text;
      text.split(' ').forEach((word, i, all) => {
        const w = document.createElement('span'); w.className = 'rcr-w'; w.style.setProperty('--i', i); w.textContent = word;
        next.appendChild(w); if (i < all.length - 1) next.appendChild(document.createTextNode(' '));
      });
      el.appendChild(next);
    }
    function hub(r) {
      swapText(hubK, r ? 'Active recruiter' : 'Featured recruiters');
      swapText(hubName, r ? r.name : `${RECRUITERS.length} organisations`);
      hubName.classList.toggle('rcr-long', !!r && r.name.length > 14);
    }

    function activate(c, el) {
      clearTimeout(clearTimer);
      if (activeEl === el) return;
      if (activeEl) activeEl.classList.remove('rcr-is-active');
      Object.values(ringEls).forEach((p) => p.classList.remove('rcr-on'));
      activeEl = el; el.classList.add('rcr-is-active', 'rcr-seen');
      orbit.classList.add('rcr-has-active');
      if (ringEls[c.g + 1]) ringEls[c.g + 1].classList.add('rcr-on');
      hub(c);
    }
    function deactivate() {
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        if (!activeEl) return;
        activeEl.classList.remove('rcr-is-active'); activeEl = null;
        Object.values(ringEls).forEach((p) => p.classList.remove('rcr-on'));
        orbit.classList.remove('rcr-has-active'); hub(null);
      }, 90);
    }
    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' && activeEl && !e.target.closest('.rcr-logo')) deactivate();
    });
    /* Pause only while the mouse is over the concentric rings (or a logo), not over the rest of the section */
    function overOrbit(e) {
      if (e.target.closest && e.target.closest('.rcr-logo')) return true;
      const r = scene.getBoundingClientRect(), { S, dy } = T();
      const px = F.x0 + (e.clientX - r.left) / r.width * F.w, py = F.y0 + (e.clientY - r.top) / r.height * F.h;
      const x = CX + (px - CX) / S, y = PY + (py - dy - PY) / S;
      return y <= CY && Math.hypot((x - CX) / RX, (y - CY) / RY) <= 1;
    }
    stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') hovering = overOrbit(e); });
    stage.addEventListener('pointerleave', () => { hovering = false; });

    /* Orbit motion: each ring group sweeps at its own speed, alternating direction; paused on hover/focus/selection */
    let inView = true;
    if (window.IntersectionObserver) new IntersectionObserver((en) => { inView = en.some((x) => x.isIntersecting); }, { rootMargin: '120px' }).observe(stage);
    let last = performance.now();
    function tick(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (ready && inView && !RM.matches && !hovering && !activeEl && !document.hidden) {
        LANES.forEach((L, i) => { phase[i] = (phase[i] + L.dir * L.om * dt) % Math.PI; });
        render();
      }
      requestAnimationFrame(tick);
    }
    MOBILE.addEventListener('change', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(orbit); else addEventListener('resize', layout);
    layout();
    requestAnimationFrame(tick);
  
})();