import './styles.css';
import { ORG, GALLERY_PHOTOS, HERO_PHOTO, FACADE_PHOTO } from './data.js';

/* ============================================================================
   TOAST FEEDBACK
   ============================================================================ */
let toastTimer = null;

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 4200);
}

async function copyTextSafe(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/* ============================================================================
   1. LIVE WORKING HOURS STATUS (Europe/Moscow — Cherepovets, UTC+3)
   Schedule: Mon–Fri 09:00–19:00, Sat–Sun closed
   ============================================================================ */
function updateLiveStatus() {
  const pill = document.getElementById('work-status');
  const textEl = document.getElementById('work-status-text');
  if (!pill || !textEl) return;

  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Moscow',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const day = map.weekday;
    const hour = Number(map.hour);
    const minute = Number(map.minute);
    const totalMin = hour * 60 + minute;

    const isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);
    const openMin = 9 * 60;
    const closeMin = 19 * 60;

    if (isWeekday && totalMin >= openMin && totalMin < closeMin) {
      pill.dataset.open = 'true';
      textEl.textContent = 'Открыто сейчас · до 19:00';
    } else {
      pill.dataset.open = 'false';
      if (isWeekday && totalMin < openMin) {
        textEl.textContent = 'Откроемся сегодня в 09:00';
      } else if (day === 'Fri' || day === 'Sat' || day === 'Sun') {
        textEl.textContent = 'Сейчас закрыто · Пн с 09:00';
      } else {
        textEl.textContent = 'Сейчас закрыто · завтра с 09:00';
      }
    }
  } catch {
    pill.dataset.open = 'true';
    textEl.textContent = 'Пн–Пт 09:00–19:00';
  }
}

/* ============================================================================
   2. PRICE LIST TABS & BOOKING PRE-FILL (HYDRATES STATIC HTML FOR SEO)
   ============================================================================ */
function initPriceTable() {
  const tabs = document.querySelectorAll('#price-tabs .price-tab');
  const rows = document.querySelectorAll('#price-rows .wo-row');

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category || 'all';
      tabs.forEach((t) => {
        t.setAttribute('aria-selected', String(t === btn));
      });
      rows.forEach((row) => {
        const visible = category === 'all' || row.dataset.category === category;
        row.hidden = !visible;
      });
    });
  });

  document.querySelectorAll('.js-book-service').forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceInput = document.getElementById('booking-service');
      const carInput = document.getElementById('booking-car');
      const formSection = document.getElementById('booking');
      if (serviceInput) {
        serviceInput.value = btn.dataset.service || '';
      }
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => {
        if (carInput) carInput.focus({ preventScroll: true });
      }, 360);
    });
  });
}

/* ============================================================================
   3. DOCUMENTARY GALLERY LIGHTBOX (HYDRATES STATIC HTML FOR SEO)
   ============================================================================ */
const allLightboxPhotos = [HERO_PHOTO, ...GALLERY_PHOTOS, FACADE_PHOTO];
let lightboxIndex = 0;

function updateLightboxSlide() {
  const photo = allLightboxPhotos[lightboxIndex];
  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const counter = document.getElementById('lightbox-counter');
  if (!photo || !img || !caption || !counter) return;

  img.src = photo.src;
  img.alt = photo.alt;
  caption.textContent = photo.caption;
  counter.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(
    allLightboxPhotos.length
  ).padStart(2, '0')}`;
}

function openLightbox(index) {
  const modal = document.getElementById('lightbox');
  if (!modal) return;
  lightboxIndex = (index + allLightboxPhotos.length) % allLightboxPhotos.length;
  updateLightboxSlide();
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.getElementById('lightbox-close')?.focus();
}

function closeLightbox() {
  const modal = document.getElementById('lightbox');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function initLightboxControls() {
  document.querySelectorAll('[data-lightbox-index]').forEach((el) => {
    const raw = el.dataset.lightboxIndex;
    const targetIdx =
      raw === 'facade' ? allLightboxPhotos.length - 1 : Number(raw);
    const open = () => openLightbox(targetIdx);
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  const modal = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  closeBtn?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex - 1 + allLightboxPhotos.length) % allLightboxPhotos.length;
    updateLightboxSlide();
  });
  nextBtn?.addEventListener('click', () => {
    lightboxIndex = (lightboxIndex + 1) % allLightboxPhotos.length;
    updateLightboxSlide();
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal || e.target.id === 'lightbox-stage') {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') {
      lightboxIndex = (lightboxIndex - 1 + allLightboxPhotos.length) % allLightboxPhotos.length;
      updateLightboxSlide();
    }
    if (e.key === 'ArrowRight') {
      lightboxIndex = (lightboxIndex + 1) % allLightboxPhotos.length;
      updateLightboxSlide();
    }
  });
}

/* ============================================================================
   4. PHONE MASK (+7 (___) ___-__-__), BOOKING FORM & WHATSAPP HANDOFF
   ============================================================================ */
let latestBookingMessage = '';

function formatPhoneMask(raw) {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits[0] === '8' || digits[0] === '7') {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  let out = '+7';
  if (digits.length > 0) out += ' (' + digits.slice(0, 3);
  if (digits.length >= 3) out += ')';
  if (digits.length > 3) out += ' ' + digits.slice(3, 6);
  if (digits.length > 6) out += '-' + digits.slice(6, 8);
  if (digits.length > 8) out += '-' + digits.slice(8, 10);
  return out;
}

function getPhoneDigits(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('7') || digits.startsWith('8')) {
    digits = digits.slice(1);
  }
  return digits;
}

function initBookingForm() {
  const form = document.getElementById('booking-form');
  const phoneInput = document.getElementById('booking-phone');
  const carInput = document.getElementById('booking-car');
  const serviceInput = document.getElementById('booking-service');
  const phoneError = document.getElementById('booking-phone-error');
  const carError = document.getElementById('booking-car-error');
  const successBox = document.getElementById('booking-success');
  const successSummary = document.getElementById('booking-success-summary');
  const waLink = document.getElementById('booking-wa-link');
  const copyBtn = document.getElementById('booking-copy-btn');
  const resetBtn = document.getElementById('booking-reset');

  if (!form || !phoneInput) return;

  phoneInput.addEventListener('focus', () => {
    if (!phoneInput.value) {
      phoneInput.value = '+7 (';
    }
  });

  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatPhoneMask(phoneInput.value);
    phoneInput.classList.remove('is-invalid');
    if (phoneError) phoneError.textContent = '';
  });

  phoneInput.addEventListener('blur', () => {
    if (phoneInput.value === '+7 (' || phoneInput.value === '+7') {
      phoneInput.value = '';
    }
  });

  carInput?.addEventListener('input', () => {
    carInput.classList.remove('is-invalid');
    if (carError) carError.textContent = '';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const carVal = (carInput?.value || '').trim();
    const serviceVal = (serviceInput?.value || '').trim();
    const phoneDigits = getPhoneDigits(phoneInput.value);
    const channelVal =
      form.querySelector('input[name="channel"]:checked')?.value || 'Звонок';

    if (carVal.length < 2) {
      carInput?.classList.add('is-invalid');
      if (carError) carError.textContent = 'Укажите марку и модель автомобиля';
      valid = false;
    }

    if (phoneDigits.length !== 10) {
      phoneInput.classList.add('is-invalid');
      if (phoneError) phoneError.textContent = 'Введите 10 цифр номера в формате +7 (___) ___-__-__';
      valid = false;
    }

    if (!valid) return;

    const formattedPhone = formatPhoneMask('7' + phoneDigits);
    latestBookingMessage = [
      'Здравствуйте! Хочу записаться в ПроСтоСервис (ул. Краснодонцев, 3/2).',
      `Авто: ${carVal}`,
      serviceVal ? `Работа / проблема: ${serviceVal}` : null,
      `Телефон: ${formattedPhone}`,
      `Удобный канал связи: ${channelVal}`,
    ]
      .filter(Boolean)
      .join('\n');

    const requestLine = [
      `Авто: ${carVal}`,
      serviceVal ? `Работа: ${serviceVal}` : null,
      `Телефон: ${formattedPhone}`,
      `Канал: ${channelVal}`,
    ]
      .filter(Boolean)
      .join(' · ');

    if (successSummary) {
      successSummary.textContent = `${requestLine}. Отправьте готовую заявку сразу в WhatsApp или позвоните мастеру.`;
    }

    if (waLink) {
      waLink.href = `${ORG.messengers.whatsappBaseUrl}?text=${encodeURIComponent(
        latestBookingMessage
      )}`;
    }

    form.style.display = 'none';
    successBox?.classList.add('is-visible');
  });

  copyBtn?.addEventListener('click', async () => {
    if (!latestBookingMessage) return;
    const copied = await copyTextSafe(latestBookingMessage);
    if (copied) showToast('Текст заявки скопирован в буфер обмена');
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    latestBookingMessage = '';
    form.style.display = '';
    successBox?.classList.remove('is-visible');
    carInput?.focus();
  });
}

/* ============================================================================
   5. COPY COORDINATES
   ============================================================================ */
function initCopyCoords() {
  const btn = document.getElementById('copy-coords-btn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const copied = await copyTextSafe(ORG.coordsRaw);
    if (copied) {
      showToast(`Координаты ${ORG.coordsRaw} скопированы`);
    }
  });
}

/* ============================================================================
   INIT
   ============================================================================ */
updateLiveStatus();
setInterval(updateLiveStatus, 60000);
initPriceTable();
initLightboxControls();
initBookingForm();
initCopyCoords();
