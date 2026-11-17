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

const storiesSection = document.querySelector('#testimonials');
if (storiesSection) {
  /* Replace the instagram / linkedin links per student whenever you are ready. */
  const stories = [
    {
      name: 'Aarav Sharma', url: 'https://www.youtube.com/watch?v=2YsMcRR8szk', img: 'vid-banner-1.webp',
      socials: { instagram: 'https://www.instagram.com/', linkedin: 'https://www.linkedin.com/' }
    },
    {
      name: 'Ananya Verma', url: 'https://www.youtube.com/watch?v=att24uD3XQE', img: 'vid-banner-2.webp',
      socials: { instagram: 'https://www.instagram.com/', linkedin: 'https://www.linkedin.com/' }
    },
    {
      name: 'Rohan Mehta', url: 'https://www.youtube.com/watch?v=NL8D4wwUXaA', img: 'vid-banner-3.webp',
      socials: { instagram: 'https://www.instagram.com/', linkedin: 'https://www.linkedin.com/' }
    },
    {
      name: 'Priya Singh', url: 'https://www.youtube.com/watch?v=tmzjg4HDQAI', img: 'vid-banner-4.webp',
      socials: { instagram: 'https://www.instagram.com/', linkedin: 'https://www.linkedin.com/' }
    },
    {
      name: 'Arjun Malhotra', url: 'https://www.youtube.com/watch?v=b4ZBeRQvVgM', img: 'vid-banner-5.webp',
      socials: { instagram: 'https://www.instagram.com/', linkedin: 'https://www.linkedin.com/' }
    }
  ];
  const storyCount = stories.length;
  let activeStory = 0;
  const storyMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storyReduce = () => storyMotionQuery.matches;
  const byId = (id) => document.getElementById(id);
  const pad2 = (value) => String(value).padStart(2, '0');
  const wrapIndex = (value) => ((value % storyCount) + storyCount) % storyCount;

  function youTubeId(url) {
    try {
      const parsed = new URL(url);
      return parsed.hostname.includes('youtu.be') ? parsed.pathname.slice(1) : (parsed.searchParams.get('v') || '');
    } catch (error) {
      return '';
    }
  }
  stories.forEach((story) => { story.id = youTubeId(story.url); });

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
  const fallbackEl = byId('ts-fallback');
  const fallbackMessage = byId('ts-fbmsg');
  const fallbackLink = byId('ts-fblink');
  const socialButton = byId('ts-socbtn');
  const socialPanel = byId('ts-panel');
  const socialTitle = byId('ts-ptitle');
  const instagramLink = byId('ts-iglink');
  const linkedinLink = byId('ts-lilink');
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
      const [given, ...rest] = story.name.split(' ');
      nameEl.textContent = '';
      nameEl.append(given);
      if (rest.length) nameEl.append(document.createElement('br'), rest.join(' '));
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
    fallbackEl.hidden = true;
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
    /* socials follow the selected student */
    instagramLink.href = story.socials.instagram;
    linkedinLink.href = story.socials.linkedin;
    socialTitle.textContent = `Connect with ${story.name.split(' ')[0]}`;
    socialButton.setAttribute('aria-label', `Socials for ${story.name}`);
    instagramLink.setAttribute('aria-label', `${story.name} on Instagram (opens in a new tab)`);
    linkedinLink.setAttribute('aria-label', `${story.name} on LinkedIn (opens in a new tab)`);
    if (isPanelOpen()) window.requestAnimationFrame(placePanel);
  }

  /* ---------- socials panel ---------- */
  function isPanelOpen() { return socialPanel.classList.contains('ts-open'); }
  function placePanel() {
    const rect = socialButton.getBoundingClientRect();
    const panelWidth = socialPanel.offsetWidth;
    const panelHeight = socialPanel.offsetHeight;
    const margin = 12;
    const left = Math.min(Math.max(margin, rect.left), window.innerWidth - panelWidth - margin);
    const below = window.innerHeight - rect.bottom - margin - 8;
    const above = rect.top - margin - 8;
    const up = below < panelHeight && above > below;
    let top = up ? rect.top - 8 - panelHeight : rect.bottom + 8;
    top = Math.min(Math.max(margin, top), Math.max(margin, window.innerHeight - panelHeight - margin));
    socialPanel.style.left = `${left}px`;
    socialPanel.style.top = `${top}px`;
    socialPanel.setAttribute('data-side', up ? 'up' : 'down');
    socialPanel.style.transformOrigin = up ? 'left bottom' : 'left top';
  }
  function openPanel() {
    placePanel();
    socialPanel.classList.add('ts-open');
    socialButton.setAttribute('aria-expanded', 'true');
  }
  function closePanel(refocus) {
    if (!isPanelOpen()) return;
    socialPanel.classList.remove('ts-open');
    socialButton.setAttribute('aria-expanded', 'false');
    if (refocus) socialButton.focus();
  }
  socialButton.addEventListener('click', (event) => {
    event.stopPropagation();
    if (isPanelOpen()) closePanel();
    else {
      openPanel();
      if (event.detail === 0) instagramLink.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (isPanelOpen() && !socialPanel.contains(event.target) && !socialButton.contains(event.target)) closePanel();
  });
  [instagramLink, linkedinLink].forEach((link) => link.addEventListener('click', () => window.setTimeout(() => closePanel(), 120)));
  window.addEventListener('resize', () => {
    if (isPanelOpen()) placePanel();
    placeLens();
    revealActiveTile(false);
  });
  window.addEventListener('scroll', () => { if (isPanelOpen()) placePanel(); }, { passive: true });
  window.addEventListener('load', placeLens);
  if ('ResizeObserver' in window) new ResizeObserver(placeLens).observe(switcherEl);

  /* ---------- video ---------- */
  function playStory() {
    const story = stories[activeStory];
    /* Embeds need http(s); on file:// open YouTube instead */
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      window.open(story.url, '_blank', 'noopener');
      fallbackMessage.textContent = 'Embedded playback needs the page served over http(s). The video opened on YouTube.';
      fallbackLink.href = story.url;
      fallbackEl.hidden = false;
      return;
    }
    stageEl.innerHTML = '';
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube.com/embed/${story.id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
    frame.title = `Student story: ${story.name}`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    stageEl.appendChild(frame);
    posterEl.classList.add('ts-hidden');
    fallbackLink.href = story.url;
  }

  posterEl.addEventListener('click', playStory);
  byId('ts-prev').addEventListener('click', () => selectStory(activeStory - 1, -1));
  byId('ts-next').addEventListener('click', () => selectStory(activeStory + 1, 1));

  /* Arrow keys work while this section is on screen, but never steal them from the
     admission form, the programme filters, open dialogs or other widgets. */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closePanel(true); return; }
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