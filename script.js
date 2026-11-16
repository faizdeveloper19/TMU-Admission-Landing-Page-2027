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

function prepareMediaDialog(dialog, onClose) {
  let opener;
  dialog.querySelector('.media-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    onClose?.();
    document.body.classList.remove('media-open');
    opener?.focus({ preventScroll: true });
  });
  return (button) => {
    opener = button;
    dialog.showModal();
    document.body.classList.add('media-open');
  };
}

const awardDialog = document.querySelector('#award-dialog');
if (awardDialog) {
  const openAward = prepareMediaDialog(awardDialog);
  document.querySelectorAll('[data-award]').forEach((button) => button.addEventListener('click', () => {
    const sourceImage = button.querySelector('img');
    const detailImage = awardDialog.querySelector('#award-detail-image');
    detailImage.src = sourceImage.src;
    detailImage.alt = sourceImage.alt;
    awardDialog.querySelector('#award-detail-title').textContent = `${button.querySelector('strong').textContent} · ${button.querySelector('.recognition-year').textContent}`;
    openAward(button);
  }));
}

const testimonialDialog = document.querySelector('#testimonial-dialog');
if (testimonialDialog) {
  const player = testimonialDialog.querySelector('iframe');
  const openTestimonial = prepareMediaDialog(testimonialDialog, () => player.removeAttribute('src'));
  document.querySelectorAll('[data-youtube]').forEach((button) => button.addEventListener('click', () => {
    const videoId = button.dataset.youtube;
    if (!/^[\w-]{11}$/.test(videoId)) return;
    testimonialDialog.querySelector('#testimonial-video-title').textContent = `${button.dataset.student} · Student story`;
    player.title = `${button.dataset.student} — TMU video testimonial`;
    player.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
    testimonialDialog.querySelector('#testimonial-youtube-link').href = `https://www.youtube.com/watch?v=${videoId}`;
    openTestimonial(button);
  }));
}

const testimonialRail = document.querySelector('#testimonial-rail');
if (testimonialRail) {
  const previous = document.querySelector('#testimonials-prev');
  const next = document.querySelector('#testimonials-next');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateTestimonialControls() {
    previous.disabled = testimonialRail.scrollLeft <= 1;
    next.disabled = testimonialRail.scrollLeft + testimonialRail.clientWidth >= testimonialRail.scrollWidth - 2;
  }
  function scrollTestimonials(direction) {
    testimonialRail.scrollBy({ left: direction * testimonialRail.clientWidth * .85, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }
  previous.addEventListener('click', () => scrollTestimonials(-1));
  next.addEventListener('click', () => scrollTestimonials(1));
  testimonialRail.addEventListener('scroll', updateTestimonialControls, { passive: true });
  window.addEventListener('resize', updateTestimonialControls);
  updateTestimonialControls();
}
