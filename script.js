const pageLinks = document.querySelectorAll('[data-page]');
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const mainNav = document.querySelector('.main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const siteHeader = document.querySelector('.site-header');
const themeToggle = document.getElementById('theme-toggle');
const toast = document.getElementById('toast');
const listingDialog = document.getElementById('listing-dialog');
const listingsGrid = document.querySelector('.listings-grid');
const filterControl = document.querySelector('.filter-control');
const listingsEmpty = document.getElementById('listings-empty');
const appearanceLayer = document.querySelector('.ambient-sparkles');

function showPage(pageId) {
  pages.forEach((page) => page.classList.toggle('active', page.id === pageId));
  navLinks.forEach((link) => link.classList.toggle('active', link.dataset.page === pageId));
  window.location.hash = pageId;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

pageLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    if (link.tagName === 'A') event.preventDefault();
    showPage(link.dataset.page);
  });
});

function closeMobileNav() {
  siteHeader.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
}

menuToggle.addEventListener('click', () => {
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  siteHeader.classList.toggle('menu-open', !isExpanded);
  menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  menuToggle.setAttribute('aria-label', isExpanded ? 'Open navigation menu' : 'Close navigation menu');
});

mainNav.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('.nav-link')) closeMobileNav();
});

document.addEventListener('click', (event) => {
  if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMobileNav();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMobileNav();
    menuToggle.focus();
  }
});

window.matchMedia('(min-width: 1201px)').addEventListener('change', (event) => {
  if (event.matches) closeMobileNav();
});

try {
  if (localStorage.getItem('bnx-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
} catch (error) {
  console.warn('Could not read the saved appearance preference', error);
}

function updateThemeButton() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

const appearanceDefaults = {
  frost: '#f7fbfd', surface: '#ffffff', text: '#17212b', muted: '#667681',
  darkFrost: '#25282b', darkSurface: '#303438', darkText: '#edf5f7', darkMuted: '#adb8bd',
  line: '#dce8ed', blue: '#89c7eb', blueStrong: '#64b1df',
  sparkleBlue: '#89c7eb', sparkleWhite: '#ffffff', density: 45, speed: 18
};

function readAppearanceSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem('bnx-appearance') || '{}');
    return { ...appearanceDefaults, ...stored };
  } catch (error) {
    console.warn('Could not read the saved colour scheme', error);
    return { ...appearanceDefaults };
  }
}

let appearanceSettings = readAppearanceSettings();

function renderSparkles(count) {
  if (!appearanceLayer) return;
  appearanceLayer.replaceChildren();
  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement('span');
    particle.className = 'ambient-sparkle';
    particle.style.left = `${seededRandom(index + 1).toFixed(4) * 100}%`;
    particle.style.top = `${seededRandom(index + 31).toFixed(4) * 100}%`;
    particle.style.setProperty('--sparkle-color', index % 3 === 0 ? 'var(--sparkle-white)' : 'var(--sparkle-blue)');
    particle.style.setProperty('--sparkle-size', `${seededRandom(index + 71) > .72 ? 4 : 2}px`);
    particle.style.setProperty('--sparkle-duration', `${appearanceSettings.speed + seededRandom(index + 111) * 12}s`);
    particle.style.animationDelay = `${-seededRandom(index + 151) * 20}s`;
    appearanceLayer.append(particle);
  }
}

function applyAppearance() {
  const root = document.documentElement;
  const isDark = root.dataset.theme === 'dark';
  root.style.setProperty('--sparkle-blue', appearanceSettings.sparkleBlue);
  root.style.setProperty('--sparkle-white', appearanceSettings.sparkleWhite);
  root.style.setProperty('--sparkle-speed', `${appearanceSettings.speed}s`);
  root.style.setProperty('--sparkle-opacity', String(isDark ? .42 : .55));
  root.style.setProperty('--frost', isDark ? appearanceSettings.darkFrost : appearanceSettings.frost);
  root.style.setProperty('--surface', isDark ? appearanceSettings.darkSurface : appearanceSettings.surface);
  root.style.setProperty('--text', isDark ? appearanceSettings.darkText : appearanceSettings.text);
  root.style.setProperty('--muted', isDark ? appearanceSettings.darkMuted : appearanceSettings.muted);
  root.style.setProperty('--line', appearanceSettings.line);
  root.style.setProperty('--blue', appearanceSettings.blue);
  root.style.setProperty('--blue-strong', appearanceSettings.blueStrong);
  renderSparkles(Number(appearanceSettings.density));
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = 'dark';
  }
  try {
    localStorage.setItem('bnx-theme', isDark ? 'light' : 'dark');
  } catch (error) {
    console.warn('Could not save the appearance preference', error);
  }
  updateThemeButton();
  applyAppearance();
});
updateThemeButton();
applyAppearance();

function seededRandom(seed) {
  const value = Math.sin(seed * 999) * 10000;
  return value - Math.floor(value);
}

window.addEventListener('storage', (event) => {
  if (event.key === 'bnx-appearance') {
    appearanceSettings = readAppearanceSettings();
    applyAppearance();
  }
  if (event.key === 'bnx-theme') {
    if (event.newValue === 'dark') {
      document.documentElement.dataset.theme = 'dark';
    } else {
      delete document.documentElement.dataset.theme;
    }
    updateThemeButton();
    applyAppearance();
  }
});

document.querySelectorAll('[data-policy-open]').forEach((button) => {
  button.addEventListener('click', () => {
    document.getElementById(`${button.dataset.policyOpen}-dialog`).showModal();
  });
});

document.querySelectorAll('.policy-dialog').forEach((dialog) => {
  dialog.querySelectorAll('[data-policy-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2200);
}

function formatPrice(amount) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}

function getListingUrl(productId, listings) {
  const listing = listings.find((item) => item.id === productId);
  if (!listing || typeof listing.url !== 'string' || !listing.url.trim()) return '';
  try {
    const url = new URL(listing.url.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function setListingStatus(statusElement, value) {
  const status = String(value);
  statusElement.textContent = status;
  statusElement.classList.toggle('is-out-of-stock', status.toLowerCase() === 'out of stock');
}

function createListingCard(listing) {
  const card = document.createElement('article');
  card.className = 'listing-card';
  card.dataset.category = listing.category;
  card.dataset.productId = listing.id;

  const openButton = document.createElement('button');
  openButton.className = 'listing-open';
  openButton.type = 'button';
  openButton.setAttribute('aria-label', `View ${listing.name} details`);

  const imageArea = document.createElement('div');
  imageArea.className = `listing-image ${listing.theme || 'custom'}`;
  const consoleShape = document.createElement('div');
  consoleShape.className = 'mini-console';
  consoleShape.append(document.createElement('span'));
  const photo = document.createElement('img');
  photo.className = 'listing-photo';
  photo.alt = `${listing.name} console`;
  if (typeof listing.photo === 'string' && listing.photo) {
    photo.src = listing.photo;
    imageArea.classList.add('has-photo');
  }
  imageArea.append(consoleShape, photo);

  const content = document.createElement('div');
  content.className = 'listing-content';
  const meta = document.createElement('div');
  meta.className = 'listing-meta';
  const category = document.createElement('span');
  category.textContent = listing.category;
  const status = document.createElement('span');
  setListingStatus(status, listing.status);
  meta.append(category, status);

  const name = document.createElement('h2');
  name.textContent = listing.name;
  const specs = document.createElement('p');
  specs.textContent = listing.specs;
  const footer = document.createElement('div');
  footer.className = 'listing-footer';
  const price = document.createElement('strong');
  price.textContent = formatPrice(Number(listing.price));
  const viewLabel = document.createElement('span');
  viewLabel.textContent = 'View build →';
  footer.append(price, viewLabel);

  content.append(meta, name, specs, footer);
  openButton.append(imageArea, content);
  card.append(openButton);
  listingsGrid.append(card);
}

let activeListingFilter = 'all';
const standardCategories = ['Xbox 360', 'PS3', 'Nintendo Switch', 'Nintendo DSi'];

function updateListingsEmptyState() {
  const cards = [...listingsGrid.querySelectorAll('.listing-card')];
  const visibleCount = cards.filter((card) => !card.classList.contains('hidden')).length;
  listingsEmpty.hidden = visibleCount > 0;
  listingsEmpty.textContent = cards.length > 0 && activeListingFilter !== 'all'
    ? `No ${activeListingFilter} listings are available yet.`
    : 'No console listings are available.';
}

function applyListingFilter() {
  listingsGrid.querySelectorAll('.listing-card').forEach((card) => {
    card.classList.toggle('hidden', activeListingFilter !== 'all' && card.dataset.category !== activeListingFilter);
  });
  filterControl.querySelectorAll('.filter-button').forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === activeListingFilter);
  });
  updateListingsEmptyState();
}

function renderListingFilters() {
  const usedCategories = Array.from(listingsGrid.querySelectorAll('.listing-card'), (card) => card.dataset.category);
  const categories = [...new Set([...standardCategories, ...usedCategories])];
  if (activeListingFilter !== 'all' && !categories.includes(activeListingFilter)) activeListingFilter = 'all';
  filterControl.replaceChildren();

  [...new Set(['all', ...categories])].forEach((category) => {
    const button = document.createElement('button');
    button.className = 'filter-button';
    button.type = 'button';
    button.dataset.filter = category;
    button.textContent = category === 'all' ? 'All' : category;
    filterControl.append(button);
  });
  applyListingFilter();
}

async function loadPublicListings() {
  try {
    const response = await fetch('./data/listings.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Listings request failed: ${response.status}`);
    const listings = await response.json();
    if (!Array.isArray(listings)) throw new Error('Listings data is not an array');
    return listings;
  } catch (error) {
    console.error('Could not load public listings', error);
    showToast('Listings could not be loaded');
    return [];
  }
}

const publicListings = await loadPublicListings();
publicListings.forEach(createListingCard);
renderListingFilters();

filterControl.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-button');
  if (!button) return;
  activeListingFilter = button.dataset.filter;
  applyListingFilter();
});

const gallerySlideshow = document.getElementById('gallery-slideshow');
const gallerySlideLabel = document.getElementById('gallery-slide-label');
const gallerySlides = gallerySlideshow ? Array.from(gallerySlideshow.querySelectorAll('.gallery-slide')) : [];
const gallerySources = [
  'images/consoles/1.webp',
  'images/consoles/2.webp',
  'images/consoles/3.webp'
];

if (gallerySlides.length === 2 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let activeIndex = 0;
  let incomingLayer = 1;
  gallerySlides[0].src = gallerySources[0];
  gallerySlides[1].src = gallerySources[1];
  gallerySlides[0].classList.add('is-panning');

  window.setInterval(() => {
    const outgoing = gallerySlides[incomingLayer === 1 ? 0 : 1];
    const incoming = gallerySlides[incomingLayer];
    const nextIndex = (activeIndex + 1) % gallerySources.length;

    outgoing.classList.remove('is-panning', 'active');
    incoming.classList.remove('is-panning');
    incoming.src = gallerySources[nextIndex];
    incoming.classList.add('active');

    window.setTimeout(() => {
      incoming.classList.add('is-panning');
      gallerySlideLabel.textContent = `Console build ${String(nextIndex + 1).padStart(2, '0')}`;
    }, 1500);

    incomingLayer = incomingLayer === 0 ? 1 : 0;
    activeIndex = nextIndex;
  }, 5000);
}

listingsGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.listing-open');
  if (!button) return;
  const card = button.closest('.listing-card');
  const name = card.querySelector('h2').textContent;
  const specs = card.querySelector('.listing-content p').textContent;
  const price = card.querySelector('.listing-footer strong').textContent;
  const photoSource = card.querySelector('.listing-photo')?.getAttribute('src');
  const dialogImage = document.getElementById('dialog-image');
  const dialogPhoto = document.getElementById('dialog-photo');

  document.getElementById('dialog-name').textContent = name;
  document.getElementById('dialog-category').textContent = card.dataset.category;
  document.getElementById('dialog-specs').textContent = specs;
  document.getElementById('dialog-price').textContent = price;
  const listingLink = document.getElementById('take-to-listing');
  const listingUrl = getListingUrl(card.dataset.productId, publicListings);
  listingLink.href = listingUrl || '#';
  listingLink.setAttribute('aria-disabled', String(!listingUrl));
  listingLink.classList.toggle('listing-link-disabled', !listingUrl);
  listingLink.title = listingUrl ? 'Open the marketplace listing in a new tab' : 'No marketplace listing is available';
  if (photoSource) {
    dialogPhoto.src = photoSource;
    dialogImage.classList.add('has-photo');
  } else {
    dialogPhoto.removeAttribute('src');
    dialogImage.classList.remove('has-photo');
  }
  listingDialog.showModal();
});

document.getElementById('take-to-listing').addEventListener('click', (event) => {
  if (event.currentTarget.getAttribute('aria-disabled') === 'true') {
    event.preventDefault();
    showToast('This listing does not have a marketplace link.');
  }
});

document.getElementById('dialog-close').addEventListener('click', () => listingDialog.close());
listingDialog.addEventListener('click', (event) => {
  if (event.target === listingDialog) listingDialog.close();
});

document.getElementById('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const message = form.elements.message.value.trim();
  const subject = `BNX Console Shop enquiry from ${name}`;
  const body = `Name: ${name}\n\n${message}`;
  window.location.href = `mailto:mxvzopvf1@duck.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const initialPage = window.location.hash.replace('#', '');
if (['landing', 'listings', 'contact'].includes(initialPage)) showPage(initialPage);
