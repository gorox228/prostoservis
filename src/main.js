import './styles.css';
import {
  ORG,
  PRICE_CATEGORIES,
  PRICE_ITEMS,
  EXTRA_SERVICES,
  GALLERY_PHOTOS,
  HERO_PHOTO,
  FACADE_PHOTO,
  REVIEWS,
} from './data.js';

function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
}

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
   2. PRICE LIST TABS & WORK-ORDER TABLE
   ============================================================================ */
let activeCategory = 'all';

function renderPriceTabs() {
  const container = document.getElementById('price-tabs');
  if (!container) return;

  container.innerHTML = PRICE_CATEGORIES.map((cat) => {
    const count =
      cat.id === 'all'
        ? PRICE_ITEMS.length
        : PRICE_ITEMS.filter((item) => item.category === cat.id).length;
    const selected = cat.id === activeCategory;
    return `
      <button
        type="button"
        role="tab"
        class="price-tab"
        data-category="${cat.id}"
        aria-selected="${selected}"
      >
        ${cat.label} <span class="mono" style="opacity:.65">(${count})</span>
      </button>
    `;
  }).join('');

  container.querySelectorAll('.price-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category;
      renderPriceTabs();
      renderPriceRows();
    });
  });
}

function renderPriceRows() {
  const container = document.getElementById('price-rows');
  if (!container) return;

  const items =
    activeCategory === 'all'
      ? PRICE_ITEMS
      : PRICE_ITEMS.filter((item) => item.category === activeCategory);

  container.innerHTML = items
    .map(
      (item) => `
      <div class="wo-row" role="row">
        <div class="wo-code" role="cell">${item.code}</div>
        <div class="wo-info" role="cell">
          <div class="wo-name">${item.title}</div>
          ${item.note ? `<div class="wo-note">${item.note}</div>` : ''}
        </div>
        <div class="wo-price" role="cell">
          <span class="wo-price-prefix">от</span>${formatPrice(item.price)}
        </div>
        <div class="wo-action" role="cell">
          <button
            type="button"
            class="btn btn-ghost btn-sm js-book-service"
            data-service="${item.title}"
          >
            Записаться
          </button>
        </div>
      </div>
    `
    )
    .join('');

  container.querySelectorAll('.js-book-service').forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceInput = document.getElementById('booking-service');
      const carInput = document.getElementById('booking-car');
      const formSection = document.getElementById('booking');
      if (serviceInput) {
        serviceInput.value = btn.dataset.service;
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

function renderExtraServices() {
  const list = document.getElementById('extra-services-list');
  if (!list) return;
  list.innerHTML = EXTRA_SERVICES.map((name) => `<li>${name}</li>`).join('');
}

/* ============================================================================
   3. DOCUMENTARY GALLERY + LIGHTBOX
   ============================================================================ */
const allLightboxPhotos = [HERO_PHOTO, ...GALLERY_PHOTOS, FACADE_PHOTO];
let lightboxIndex = 0;

function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  grid.innerHTML = GALLERY_PHOTOS.map((photo, idx) => {
    const lbIdx = idx + 1;
    return `
      <figure
        class="photo-card photo-card--${photo.layout}"
        tabindex="0"
        role="button"
        aria-label="Открыть фото: ${photo.caption}"
        data-lightbox-index="${lbIdx}"
      >
        <div class="photo-frame">
          <img src="${photo.src}" alt="${photo.alt}" loading="lazy" decoding="async" />
        </div>
        <figcaption class="photo-caption-bar">
          <span class="photo-caption-text">${photo.caption}</span>
          <span class="photo-zoom-hint">[+]</span>
        </figcaption>
      </figure>
    `;
  }).join('');

  document.querySelectorAll('[data-lightbox-index]').forEach((el) => {
    const open = () => openLightbox(Number(el.dataset.lightboxIndex));
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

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
   4. REVIEWS FROM YANDEX MAPS
   ============================================================================ */
function renderReviews() {
  const grid = document.getElementById('reviews-grid');
  if (!grid) return;

  grid.innerHTML = REVIEWS.map(
    (review) => `
    <article class="review-item">
      <div>
        <div class="review-meta">
          <span class="review-author">${review.author}</span>
          <span class="review-right">
            <span>${review.date}</span>
            <span class="review-rating">${review.rating}</span>
          </span>
        </div>
        <p class="review-text" style="margin-top:14px">${review.text}</p>
      </div>
    </article>
  `
  ).join('');
}

/* ============================================================================
   5. PHONE MASK (+7 (___) ___-__-__), BOOKING FORM & MESSENGERS (TG / WA / MAX)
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

function initDirectMessengerActions() {
  // MAX messenger has no universal max.ru/+7... deep-link, so copy the service number
  // (or booking text + number) before opening MAX to make contacting effortless.
  document.querySelectorAll('.js-max-link').forEach((link) => {
    link.addEventListener('click', async () => {
      const payload = link.dataset.useBooking && latestBookingMessage
        ? `${latestBookingMessage}\nКонтакт сервиса в Max: ${ORG.phoneDisplay}`
        : ORG.phoneDisplay;
      const copied = await copyTextSafe(payload);
      if (copied) {
        showToast(
          link.dataset.useBooking && latestBookingMessage
            ? `Текст заявки и номер ${ORG.phoneDisplay} скопированы — найдите нас по номеру в Max`
            : `Номер ${ORG.phoneDisplay} скопирован — введите его в поиске контактов Max`
        );
      }
    });
  });

  document.querySelectorAll('.js-tg-booking').forEach((link) => {
    link.addEventListener('click', async () => {
      if (!latestBookingMessage) return;
      const copied = await copyTextSafe(latestBookingMessage);
      if (copied) {
        showToast('Текст заявки скопирован — вставьте его в открывшийся чат Telegram');
      }
    });
  });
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
  const tgLink = document.getElementById('booking-tg-link');
  const maxLink = document.getElementById('booking-max-link');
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
      successSummary.textContent = `${requestLine}. Отправьте готовую заявку напрямую в удобный мессенджер или позвоните мастеру.`;
    }

    if (waLink) {
      waLink.href = `${ORG.messengers.whatsappBaseUrl}?text=${encodeURIComponent(
        latestBookingMessage
      )}`;
    }
    if (tgLink) {
      tgLink.href = ORG.messengers.telegramUrl;
    }
    if (maxLink) {
      maxLink.href = ORG.messengers.maxUrl;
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
   6. COPY COORDINATES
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
renderPriceTabs();
renderPriceRows();
renderExtraServices();
renderGallery();
initLightboxControls();
renderReviews();
initDirectMessengerActions();
initBookingForm();
initCopyCoords();
