const pageLinks = document.querySelectorAll('[data-page]');
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const mainNav = document.querySelector('.main-nav');
const menuToggle = document.querySelector('.menu-toggle');
const siteHeader = document.querySelector('.site-header');
const themeToggle = document.getElementById('theme-toggle');
const toast = document.getElementById('toast');
const listingDialog = document.getElementById('listing-dialog');
const managementDialog = document.getElementById('management-dialog');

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

const savedTheme = localStorage.getItem('bnx-theme');
if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';

function updateThemeButton() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    delete document.documentElement.dataset.theme;
    localStorage.setItem('bnx-theme', 'light');
  } else {
    document.documentElement.dataset.theme = 'dark';
    localStorage.setItem('bnx-theme', 'dark');
  }
  updateThemeButton();
  applyAppearance();
});
updateThemeButton();

const appearanceDialog = document.getElementById('appearance-dialog');
const appearanceToggle = document.getElementById('appearance-toggle');
const appearanceLayer = document.querySelector('.ambient-sparkles');
const appearanceDefaults = {
  frost: '#f7fbfd', surface: '#ffffff', text: '#17212b', muted: '#667681',
  darkFrost: '#25282b', darkSurface: '#303438', darkText: '#edf5f7', darkMuted: '#adb8bd',
  line: '#dce8ed', blue: '#89c7eb', blueStrong: '#64b1df',
  sparkleBlue: '#89c7eb', sparkleWhite: '#ffffff', density: 45, speed: 18
};
let appearanceSettings = { ...appearanceDefaults, ...readStoredData('bnx-appearance', {}) };

function seededRandom(seed) {
  const value = Math.sin(seed * 999) * 10000;
  return value - Math.floor(value);
}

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

  const densityOutput = document.getElementById('appearance-density-output');
  const speedOutput = document.getElementById('appearance-speed-output');
  if (densityOutput) densityOutput.textContent = String(appearanceSettings.density);
  if (speedOutput) speedOutput.textContent = `${appearanceSettings.speed}s`;
  renderSparkles(Number(appearanceSettings.density));
}

function syncAppearanceControls() {
  document.querySelectorAll('[data-appearance]').forEach((control) => {
    const key = control.dataset.appearance;
    if (Object.prototype.hasOwnProperty.call(appearanceSettings, key)) {
      control.value = appearanceSettings[key];
    }
  });
}

appearanceToggle.addEventListener('click', () => {
  syncAppearanceControls();
  appearanceDialog.showModal();
});
document.getElementById('appearance-close').addEventListener('click', () => appearanceDialog.close());
appearanceDialog.addEventListener('click', (event) => {
  if (event.target === appearanceDialog) appearanceDialog.close();
});

document.querySelectorAll('[data-appearance]').forEach((control) => {
  control.addEventListener('input', () => {
    appearanceSettings[control.dataset.appearance] = control.type === 'range' ? Number(control.value) : control.value;
    saveStoredData('bnx-appearance', appearanceSettings);
    syncAppearanceControls();
    applyAppearance();
  });
});

document.getElementById('appearance-reset').addEventListener('click', () => {
  appearanceSettings = { ...appearanceDefaults };
  saveStoredData('bnx-appearance', appearanceSettings);
  syncAppearanceControls();
  applyAppearance();
  showToast('Appearance reset to defaults');
});

syncAppearanceControls();
applyAppearance();

window.addEventListener('storage', (event) => {
  if (event.key === 'bnx-appearance') {
    appearanceSettings = { ...appearanceDefaults, ...readStoredData('bnx-appearance', {}) };
    syncAppearanceControls();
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


document.getElementById('management-toggle').addEventListener('click', () => managementDialog.showModal());
document.getElementById('management-close').addEventListener('click', () => managementDialog.close());
managementDialog.addEventListener('click', (event) => {
  if (event.target === managementDialog) managementDialog.close();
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

function readStoredData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function saveStoredData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    const storageStatus = document.getElementById('listing-storage-status');
    if (storageStatus) {
      storageStatus.textContent = 'Could not save changes in browser storage. Export a backup or free browser storage space.';
    }
    return false;
  }
}

try {
  localStorage.setItem('bnx-storage-check', '1');
  localStorage.removeItem('bnx-storage-check');
  const storageStatus = document.getElementById('listing-storage-status');
  if (storageStatus) storageStatus.textContent = 'Persistent browser storage is active.';
  const storageOrigin = document.getElementById('listing-storage-origin');
  if (storageOrigin) storageOrigin.textContent = `This browser saves listings for ${window.location.origin}. Reopen this same address in the same browser to see them.`;
} catch {
  const storageStatus = document.getElementById('listing-storage-status');
  if (storageStatus) storageStatus.textContent = 'Persistent storage is unavailable in this browser mode.';
}

const listingsGrid = document.querySelector('.listings-grid');
const listingSettings = document.getElementById('listing-settings');
const photoTarget = document.getElementById('photo-target');
const filterControl = document.querySelector('.filter-control');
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
let savedPrices = readStoredData('bnx-prices', {});
let savedNames = readStoredData('bnx-names', {});
let savedCategories = readStoredData('bnx-categories', {});
let savedListingUrls = readStoredData('bnx-listing-urls', {});
let savedStatuses = readStoredData('bnx-statuses', {});
let savedPhotos = readStoredData('bnx-photos', {});
let customListings = readStoredData('bnx-custom-listings', []);
let removedListings = readStoredData('bnx-removed-listings', []);
if (!Array.isArray(customListings)) customListings = [];
if (!Array.isArray(removedListings)) removedListings = [];
customListings = customListings.filter((listing) => (
  listing && typeof listing.id === 'string' && listing.id.startsWith('custom-') &&
  typeof listing.name === 'string' && typeof listing.specs === 'string' &&
  Number.isFinite(Number(listing.price)) && Number(listing.price) >= 0
)).map((listing) => ({ ...listing, category: listing.category || 'Xbox 360' }));
const publicListingIds = new Set(publicListings.map((listing) => listing.id));

function formatPrice(amount) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
}

function normalizeListingUrl(value) {
  const trimmedValue = value.trim();
  if (!trimmedValue) return '';
  try {
    const url = new URL(trimmedValue);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function getListingUrl(productId) {
  const customListing = customListings.find((listing) => listing.id === productId);
  const publicListing = publicListings.find((listing) => listing.id === productId);
  const value = customListing ? customListing.url : savedListingUrls[productId] || publicListing?.url;
  return typeof value === 'string' ? normalizeListingUrl(value) || '' : '';
}

function applyPhoto(slot, source) {
  const photo = document.querySelector(`[data-photo-slot="${slot}"]`);
  if (!photo) return;
  photo.src = source;
  photo.closest('.listing-image')?.classList.add('has-photo');
}

function addPhotoTargetOption(productId, name) {
  const value = `listing-${productId}`;
  let option = Array.from(photoTarget.options).find((item) => item.value === value);
  if (!option) {
    option = document.createElement('option');
    option.value = value;
    photoTarget.append(option);
  }
  option.textContent = `Listing · ${name}`;
}

function renderProductPrice(productId, amount) {
  const card = listingsGrid.querySelector(`[data-product-id="${productId}"]`);
  if (!card || !Number.isFinite(amount) || amount < 0) return;
  card.querySelector('.listing-footer strong').textContent = formatPrice(amount);
}

function updateListingName(card, name) {
  const productId = card.dataset.productId;
  card.querySelector('.listing-content h2').textContent = name;
  card.querySelector('.listing-open').setAttribute('aria-label', `View ${name} details`);
  addPhotoTargetOption(productId, name);
  const listing = customListings.find((item) => item.id === productId);
  if (listing) {
    listing.name = name;
    saveStoredData('bnx-custom-listings', customListings);
  } else {
    savedNames[productId] = name;
    saveStoredData('bnx-names', savedNames);
  }
}

function updateListingCategory(card, category) {
  const productId = card.dataset.productId;
  card.dataset.category = category;
  card.querySelector('.listing-meta span:first-child').textContent = category;
  const listing = customListings.find((item) => item.id === productId);
  if (listing) {
    listing.category = category;
    saveStoredData('bnx-custom-listings', customListings);
  } else {
    savedCategories[productId] = category;
    saveStoredData('bnx-categories', savedCategories);
  }
  renderListingFilters();
}

function updateListingUrl(card, value) {
  const productId = card.dataset.productId;
  const url = normalizeListingUrl(value);
  if (url === null) return false;
  const customListing = customListings.find((listing) => listing.id === productId);
  if (customListing) {
    customListing.url = url;
    saveStoredData('bnx-custom-listings', customListings);
  } else if (url) {
    savedListingUrls[productId] = url;
    saveStoredData('bnx-listing-urls', savedListingUrls);
  } else {
    delete savedListingUrls[productId];
    saveStoredData('bnx-listing-urls', savedListingUrls);
  }
  return true;
}

function updateListingPrice(card, amount) {
  const productId = card.dataset.productId;
  renderProductPrice(productId, amount);
  const listing = customListings.find((item) => item.id === productId);
  if (listing) {
    listing.price = amount;
    saveStoredData('bnx-custom-listings', customListings);
  } else {
    savedPrices[productId] = amount;
    saveStoredData('bnx-prices', savedPrices);
  }
}

function setListingStatus(statusElement, value) {
  const status = String(value);
  statusElement.textContent = status;
  statusElement.classList.toggle('is-out-of-stock', status.toLowerCase() === 'out of stock');
}

function createCustomListingCard(listing) {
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
  photo.dataset.photoSlot = `listing-${listing.id}`;
  photo.alt = `${listing.name} console`;
  if (listing.photo) {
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
  price.textContent = formatPrice(listing.price);
  const viewLabel = document.createElement('span');
  viewLabel.textContent = 'View build →';
  footer.append(price, viewLabel);
  content.append(meta, name, specs, footer);
  openButton.append(imageArea, content);
  card.append(openButton);
  listingsGrid.append(card);
  addPhotoTargetOption(listing.id, listing.name);
}

publicListings.forEach((listing) => {
  const savedListing = customListings.find((item) => item.id === listing.id);
  const mergedListing = savedListing
    ? { ...listing, ...savedListing, photo: savedListing.photo || listing.photo }
    : listing;
  createCustomListingCard(mergedListing);
});

document.querySelectorAll('.listing-card').forEach((card) => {
  const productId = card.dataset.productId;
  if (removedListings.includes(productId)) {
    card.remove();
    return;
  }
  if (typeof savedNames[productId] === 'string') {
    card.querySelector('.listing-content h2').textContent = savedNames[productId];
  }
  const savedPrice = Number(savedPrices[productId]);
  if (Number.isFinite(savedPrice) && savedPrice >= 0) renderProductPrice(productId, savedPrice);
  const category = savedCategories[productId] || card.dataset.category || 'Xbox 360';
  card.dataset.category = category;
  card.querySelector('.listing-meta span:first-child').textContent = category;
  const status = savedStatuses[productId] || card.querySelector('.listing-meta span:last-child').textContent;
  setListingStatus(card.querySelector('.listing-meta span:last-child'), status);
});

customListings
  .filter((listing) => !publicListingIds.has(listing.id))
  .forEach((listing) => createCustomListingCard(listing));
document.querySelectorAll('.listing-card').forEach((card) => {
  const productId = card.dataset.productId;
  addPhotoTargetOption(productId, card.querySelector('.listing-content h2').textContent);
});
Object.entries(savedPhotos).forEach(([slot, source]) => applyPhoto(slot, source));

const gallerySlideshow = document.getElementById('gallery-slideshow');
const gallerySlideLabel = document.getElementById('gallery-slide-label');
const gallerySlides = gallerySlideshow ? Array.from(gallerySlideshow.querySelectorAll('.gallery-slide')) : [];
const gallerySources = [
  'images/consoles/1.webp',
  'images/consoles/2.webp',
  'images/consoles/3.webp'
];

function getGallerySource(index) {
  const replacement = savedPhotos[`gallery-${index + 1}`];
  return typeof replacement === 'string' && replacement ? replacement : gallerySources[index];
}

if (gallerySlides.length === 2 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let activeIndex = 0;
  let incomingLayer = 1;
  gallerySlides[0].src = getGallerySource(0);
  gallerySlides[1].src = getGallerySource(1);
  gallerySlides[0].classList.add('is-panning');

  window.setInterval(() => {
    const outgoing = gallerySlides[incomingLayer === 1 ? 0 : 1];
    const incoming = gallerySlides[incomingLayer];
    const nextIndex = (activeIndex + 1) % gallerySources.length;

    outgoing.classList.remove('is-panning');
    outgoing.classList.remove('active');

    incoming.classList.remove('is-panning');
    incoming.src = getGallerySource(nextIndex);
    incoming.classList.add('active');

    window.setTimeout(() => {
      incoming.classList.add('is-panning');
      gallerySlideLabel.textContent = `Console build ${String(nextIndex + 1).padStart(2, '0')}`;
    }, 1500);

    incomingLayer = incomingLayer === 0 ? 1 : 0;
    activeIndex = nextIndex;
  }, 5000);
}

const listingsEmpty = document.getElementById('listings-empty');
let activeListingFilter = 'all';
const standardCategories = ['Xbox 360', 'PS3', 'Nintendo Switch', 'Nintendo DSi'];

function updateListingsEmptyState() {
  const cards = [...listingsGrid.querySelectorAll('.listing-card')];
  const visibleCount = cards.filter((card) => !card.classList.contains('hidden')).length;
  listingsEmpty.hidden = visibleCount > 0;
  if (cards.length === 0) {
    listingsEmpty.textContent = 'No console listings are available.';
  } else if (activeListingFilter !== 'all') {
    listingsEmpty.textContent = `No ${activeListingFilter} listings are available yet.`;
  } else {
    listingsEmpty.textContent = 'No console listings are available.';
  }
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

  const allButton = document.createElement('button');
  allButton.className = 'filter-button';
  allButton.type = 'button';
  allButton.dataset.filter = 'all';
  allButton.textContent = 'All';
  filterControl.append(allButton);

  categories.forEach((category) => {
    const button = document.createElement('button');
    button.className = 'filter-button';
    button.type = 'button';
    button.dataset.filter = category;
    button.textContent = category;
    filterControl.append(button);
  });
  applyListingFilter();
}

renderListingFilters();
filterControl.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-button');
  if (!button) return;
  activeListingFilter = button.dataset.filter;
  applyListingFilter();
});

function renderListingSettings() {
  listingSettings.replaceChildren();
  const cards = listingsGrid.querySelectorAll('.listing-card');
  if (cards.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'management-note';
    emptyMessage.textContent = 'No active listings. Add a console below.';
    listingSettings.append(emptyMessage);
    return;
  }
  cards.forEach((card) => {
    const productId = card.dataset.productId;
    const row = document.createElement('div');
    row.className = 'listing-setting-row';
    row.dataset.productId = productId;

    const nameField = document.createElement('div');
    nameField.className = 'listing-setting-field';
    nameField.dataset.settingField = 'name';
    const nameLabel = document.createElement('label');
    nameLabel.htmlFor = `setting-name-${productId}`;
    nameLabel.textContent = 'Listing name';
    const nameInput = document.createElement('input');
    nameInput.id = nameLabel.htmlFor;
    nameInput.type = 'text';
    nameInput.maxLength = 60;
    nameInput.value = card.querySelector('.listing-content h2').textContent;
    nameInput.dataset.setting = 'name';
    nameField.append(nameLabel, nameInput);

    const categoryField = document.createElement('div');
    categoryField.className = 'listing-setting-field';
    categoryField.dataset.settingField = 'category';
    const categoryLabel = document.createElement('label');
    categoryLabel.htmlFor = `setting-category-${productId}`;
    categoryLabel.textContent = 'Category / item type';
    const categoryInput = document.createElement('input');
    categoryInput.id = categoryLabel.htmlFor;
    categoryInput.type = 'text';
    categoryInput.maxLength = 40;
    categoryInput.setAttribute('list', 'listing-category-suggestions');
    categoryInput.value = card.dataset.category;
    categoryInput.dataset.setting = 'category';
    categoryField.append(categoryLabel, categoryInput);

    const statusField = document.createElement('div');
    statusField.className = 'listing-setting-field';
    statusField.dataset.settingField = 'status';
    const statusLabel = document.createElement('label');
    statusLabel.htmlFor = `setting-status-${productId}`;
    statusLabel.textContent = 'Availability';
    const statusSelect = document.createElement('select');
    statusSelect.id = statusLabel.htmlFor;
    statusSelect.dataset.setting = 'status';
    ['In stock', 'Made to order', 'Out of stock', 'Sold / unavailable'].forEach((status) => {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      statusSelect.append(option);
    });
    statusSelect.value = card.querySelector('.listing-meta span:last-child').textContent;
    statusField.append(statusLabel, statusSelect);

    const urlField = document.createElement('div');
    urlField.className = 'listing-setting-field';
    urlField.dataset.settingField = 'url';
    const urlLabel = document.createElement('label');
    urlLabel.htmlFor = `setting-url-${productId}`;
    urlLabel.textContent = 'Marketplace listing URL';
    const urlInput = document.createElement('input');
    urlInput.id = urlLabel.htmlFor;
    urlInput.type = 'url';
    urlInput.placeholder = 'https://www.ebay.co.uk/itm/...';
    urlInput.value = getListingUrl(productId);
    urlInput.dataset.setting = 'url';
    urlField.append(urlLabel, urlInput);

    const priceField = document.createElement('div');
    priceField.className = 'listing-setting-field';
    priceField.dataset.settingField = 'price';
    const priceLabel = document.createElement('label');
    priceLabel.htmlFor = `setting-price-${productId}`;
    priceLabel.textContent = 'Price';
    const priceWrap = document.createElement('div');
    priceWrap.className = 'price-input-wrap';
    const currency = document.createElement('span');
    currency.textContent = '£';
    const priceInput = document.createElement('input');
    priceInput.id = priceLabel.htmlFor;
    priceInput.type = 'number';
    priceInput.min = '0';
    priceInput.step = '0.01';
    priceInput.value = Number(card.querySelector('.listing-footer strong').textContent.replace(/[^\d.]/g, '')).toFixed(2);
    priceInput.dataset.setting = 'price';
    priceWrap.append(currency, priceInput);
    priceField.append(priceLabel, priceWrap);
    const removeButton = document.createElement('button');
    removeButton.className = 'remove-listing-button';
    removeButton.type = 'button';
    removeButton.setAttribute('aria-label', `Remove listing ${nameInput.value}`);
    removeButton.title = 'Remove listing';
    removeButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>';
    row.append(nameField, categoryField, statusField, urlField, priceField, removeButton);
    listingSettings.append(row);
  });
}

renderListingSettings();
listingSettings.addEventListener('change', (event) => {
  const input = event.target.closest('[data-setting]');
  if (!input) return;
  const row = input.closest('.listing-setting-row');
  const card = listingsGrid.querySelector(`[data-product-id="${row.dataset.productId}"]`);
  if (input.dataset.setting === 'name') {
    const name = input.value.trim();
    if (!name) {
      input.value = card.querySelector('.listing-content h2').textContent;
      return;
    }
    input.value = name;
    updateListingName(card, name);
    row.querySelector('.remove-listing-button').setAttribute('aria-label', `Remove listing ${name}`);
    return;
  }

  if (input.dataset.setting === 'status') {
    const status = input.value;
    const listing = customListings.find((item) => item.id === row.dataset.productId);
    setListingStatus(card.querySelector('.listing-meta span:last-child'), status);
    if (listing) {
      listing.status = status;
      saveStoredData('bnx-custom-listings', customListings);
    } else {
      savedStatuses[row.dataset.productId] = status;
      saveStoredData('bnx-statuses', savedStatuses);
    }
    return;
  }

  if (input.dataset.setting === 'category') {
    const category = input.value.trim();
    if (!category) {
      input.value = card.dataset.category;
      return;
    }
    input.value = category;
    updateListingCategory(card, category);
    return;
  }

  if (input.dataset.setting === 'url') {
    if (!updateListingUrl(card, input.value)) {
      input.value = getListingUrl(card.dataset.productId);
      showToast('Enter a full http or https listing URL');
    }
    return;
  }

  const amount = Number(input.value);
  if (input.value === '' || !Number.isFinite(amount) || amount < 0) {
    input.value = Number(card.querySelector('.listing-footer strong').textContent.replace(/[^\d.]/g, '')).toFixed(2);
    return;
  }
  updateListingPrice(card, amount);
});

const removeListingDialog = document.getElementById('remove-listing-dialog');
let listingToRemove = null;
listingSettings.addEventListener('click', (event) => {
  const removeButton = event.target.closest('.remove-listing-button');
  if (!removeButton) return;
  const row = removeButton.closest('.listing-setting-row');
  const card = listingsGrid.querySelector(`[data-product-id="${row.dataset.productId}"]`);
  listingToRemove = card.dataset.productId;
  const name = card.querySelector('.listing-content h2').textContent;
  document.getElementById('remove-listing-description').textContent = `${name} will be removed from the storefront and this browser's saved listings.`;
  removeListingDialog.showModal();
});

document.getElementById('cancel-listing-removal').addEventListener('click', () => {
  listingToRemove = null;
  removeListingDialog.close();
});

document.getElementById('confirm-listing-removal').addEventListener('click', () => {
  if (!listingToRemove) return;
  const productId = listingToRemove;
  const card = listingsGrid.querySelector(`[data-product-id="${productId}"]`);
  const customListing = customListings.some((listing) => listing.id === productId);
  if (customListing) {
    customListings = customListings.filter((listing) => listing.id !== productId);
    saveStoredData('bnx-custom-listings', customListings);
  } else {
    removedListings = [...new Set([...removedListings, productId])];
    saveStoredData('bnx-removed-listings', removedListings);
  }

  delete savedPrices[productId];
  delete savedNames[productId];
  delete savedCategories[productId];
  delete savedListingUrls[productId];
  delete savedStatuses[productId];
  delete savedPhotos[`listing-${productId}`];
  saveStoredData('bnx-prices', savedPrices);
  saveStoredData('bnx-names', savedNames);
  saveStoredData('bnx-categories', savedCategories);
  saveStoredData('bnx-listing-urls', savedListingUrls);
  saveStoredData('bnx-statuses', savedStatuses);
  saveStoredData('bnx-photos', savedPhotos);
  Array.from(photoTarget.options).find((option) => option.value === `listing-${productId}`)?.remove();
  if (photoTarget.value === `listing-${productId}`) photoTarget.value = 'gallery-1';
  card.remove();
  renderListingSettings();
  renderListingFilters();
  updateListingsEmptyState();
  listingToRemove = null;
  removeListingDialog.close();
  showToast('Listing removed');
});

const listingStorageKeys = [
  'bnx-prices', 'bnx-names', 'bnx-categories', 'bnx-statuses',
  'bnx-listing-urls', 'bnx-photos', 'bnx-custom-listings', 'bnx-removed-listings'
];

function getListingStorageSnapshot() {
  const snapshot = { version: 1, exportedAt: new Date().toISOString(), data: {} };
  listingStorageKeys.forEach((key) => {
    snapshot.data[key] = localStorage.getItem(key);
  });
  return snapshot;
}

document.getElementById('export-listings').addEventListener('click', () => {
  const snapshot = getListingStorageSnapshot();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const download = document.createElement('a');
  download.href = url;
  download.download = 'bnx-listings.json';
  download.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.getElementById('listing-storage-status').textContent = 'Listings exported successfully.';
});

document.getElementById('import-listings').addEventListener('change', async (event) => {
  const fileInput = event.currentTarget;
  const [file] = fileInput.files;
  if (!file) return;
  try {
    const snapshot = JSON.parse(await file.text());
    if (!snapshot || snapshot.version !== 1 || !snapshot.data || typeof snapshot.data !== 'object') {
      throw new Error('Invalid BNX listings file');
    }
    listingStorageKeys.forEach((key) => {
      const value = snapshot.data[key];
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, value);
      }
    });
    document.getElementById('listing-storage-status').textContent = 'Listings imported. Reloading...';
    window.setTimeout(() => window.location.reload(), 350);
  } catch {
    document.getElementById('listing-storage-status').textContent = 'That file could not be imported.';
  } finally {
    fileInput.value = '';
  }
});

removeListingDialog.addEventListener('click', (event) => {
  if (event.target === removeListingDialog) {
    listingToRemove = null;
    removeListingDialog.close();
  }
});

document.getElementById('listing-create-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.elements.name.value.trim();
  const category = form.elements.category.value.trim();
  const specs = form.elements.specs.value.trim();
  const price = Number(form.elements.price.value);
  const listingUrl = normalizeListingUrl(form.elements.listingUrl.value);
  if (!name || !category || !specs || form.elements.price.value === '' || !Number.isFinite(price) || price < 0) return;
  if (listingUrl === null) {
    document.getElementById('listing-create-message').textContent = 'Use a full http or https marketplace URL.';
    return;
  }

  const photoFile = form.elements.photo.files[0];
  let photoSource = '';
  if (photoFile) {
    try {
      photoSource = await optimizePhoto(photoFile);
    } catch {
      document.getElementById('listing-create-message').textContent = 'Could not load that image. Choose a different file.';
      return;
    }
  }

  const uniqueId = globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const listing = {
    id: `custom-${uniqueId}`,
    name,
    category,
    specs,
    price,
    url: listingUrl,
    status: form.elements.status.value
  };
  customListings.push(listing);
  if (!saveStoredData('bnx-custom-listings', customListings)) {
    customListings.pop();
    document.getElementById('listing-create-message').textContent = 'Could not save this listing in browser storage.';
    return;
  }

  if (photoSource) {
    const photoSlot = `listing-${listing.id}`;
    savedPhotos[photoSlot] = photoSource;
    if (!saveStoredData('bnx-photos', savedPhotos)) {
      delete savedPhotos[photoSlot];
      document.getElementById('listing-create-message').textContent = 'Listing saved, but its photo could not be stored in this browser.';
    }
  }

  createCustomListingCard(listing);
  if (photoSource && savedPhotos[`listing-${listing.id}`]) applyPhoto(`listing-${listing.id}`, photoSource);
  renderListingSettings();
  renderListingFilters();
  updateListingsEmptyState();
  form.reset();
  document.getElementById('listing-create-message').textContent = `${name} added to listings.`;
  showToast('Listing created');
});

function optimizePhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

document.getElementById('photo-file').addEventListener('change', async (event) => {
  const fileInput = event.currentTarget;
  const [file] = fileInput.files;
  if (!file) return;

  const slot = document.getElementById('photo-target').value;
  try {
    const source = await optimizePhoto(file);
    applyPhoto(slot, source);
    savedPhotos[slot] = source;
    try {
      localStorage.setItem('bnx-photos', JSON.stringify(savedPhotos));
      document.getElementById('photo-file-name').textContent = `${file.name} saved for this browser.`;
    } catch {
      delete savedPhotos[slot];
      document.getElementById('photo-file-name').textContent = `${file.name} is previewed, but could not be saved in browser storage.`;
    }
  } catch {
    document.getElementById('photo-file-name').textContent = 'Could not load that image. Choose a different file.';
  }
  fileInput.value = '';
});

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
  const listingUrl = getListingUrl(card.dataset.productId);
  listingLink.href = listingUrl || '#';
  listingLink.setAttribute('aria-disabled', String(!listingUrl));
  listingLink.classList.toggle('listing-link-disabled', !listingUrl);
  listingLink.title = listingUrl ? 'Open the marketplace listing in a new tab' : 'Add a marketplace URL in Shop Settings';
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
    showToast('Add a marketplace URL in Shop Settings first');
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
