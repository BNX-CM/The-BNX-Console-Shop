const pageLinks = document.querySelectorAll('[data-page]');
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');
const themeToggle = document.getElementById('theme-toggle');
const basketToggle = document.getElementById('basket-toggle');
const basketClose = document.getElementById('basket-close');
const basketDrawer = document.getElementById('basket-drawer');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const basketCount = document.getElementById('basket-count');
const basketItems = document.getElementById('basket-items');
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
});
updateThemeButton();

document.getElementById('management-toggle').addEventListener('click', () => managementDialog.showModal());
document.getElementById('management-close').addEventListener('click', () => managementDialog.close());
managementDialog.addEventListener('click', (event) => {
  if (event.target === managementDialog) managementDialog.close();
});

function openBasket() {
  basketDrawer.classList.add('open');
  drawerBackdrop.classList.add('open');
  basketDrawer.setAttribute('aria-hidden', 'false');
}

function closeBasket() {
  basketDrawer.classList.remove('open');
  drawerBackdrop.classList.remove('open');
  basketDrawer.setAttribute('aria-hidden', 'true');
}

basketToggle.addEventListener('click', openBasket);
basketClose.addEventListener('click', closeBasket);
drawerBackdrop.addEventListener('click', closeBasket);

let basket = [];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2200);
}

const priceInputs = document.querySelectorAll('[data-price-for]');
let savedPrices = {};
try {
  savedPrices = JSON.parse(localStorage.getItem('bnx-prices') || '{}');
} catch {
  savedPrices = {};
}

function renderProductPrice(productId, amount) {
  const card = document.querySelector(`[data-product-id="${productId}"]`);
  if (!card || !Number.isFinite(amount) || amount < 0) return;
  card.querySelector('.listing-footer strong').textContent = new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP'
  }).format(amount);
}

priceInputs.forEach((input) => {
  const productId = input.dataset.priceFor;
  const savedPrice = Number(savedPrices[productId]);
  if (Number.isFinite(savedPrice) && savedPrice >= 0) {
    input.value = savedPrice.toFixed(2);
    renderProductPrice(productId, savedPrice);
  }

  input.addEventListener('change', () => {
    const amount = Number(input.value);
    if (!Number.isFinite(amount) || amount < 0) {
      input.value = Number(savedPrices[productId] ?? input.defaultValue).toFixed(2);
      return;
    }
    savedPrices[productId] = amount;
    localStorage.setItem('bnx-prices', JSON.stringify(savedPrices));
    renderProductPrice(productId, amount);
  });
});

const photoSlots = document.querySelectorAll('[data-photo-slot]');
let savedPhotos = {};
try {
  savedPhotos = JSON.parse(localStorage.getItem('bnx-photos') || '{}');
} catch {
  savedPhotos = {};
}

function applyPhoto(slot, source) {
  const photo = document.querySelector(`[data-photo-slot="${slot}"]`);
  if (!photo) return;
  photo.src = source;
  photo.closest('.listing-image')?.classList.add('has-photo');
}

Object.entries(savedPhotos).forEach(([slot, source]) => applyPhoto(slot, source));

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

function renderBasket() {
  basketCount.textContent = basket.length;
  if (basket.length === 0) {
    basketItems.innerHTML = '<p class="basket-empty">Your basket is empty.</p>';
    return;
  }
  basketItems.innerHTML = basket.map((item) => `
    <div class="basket-item">
      <div class="basket-item-thumb">360</div>
      <div>
        <div class="basket-item-name">${item.name}</div>
        <div class="basket-item-price">${item.price}</div>
      </div>
      <button class="icon-button basket-remove" type="button" data-name="${item.name}" aria-label="Remove ${item.name}">×</button>
    </div>
  `).join('');

  document.querySelectorAll('.basket-remove').forEach((button) => {
    button.addEventListener('click', () => {
      basket = basket.filter((item) => item.name !== button.dataset.name);
      renderBasket();
    });
  });
}

const listingButtons = document.querySelectorAll('.listing-open');
listingButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.listing-card');
    const name = card.querySelector('h2').textContent;
    const specs = card.querySelector('.listing-content p').textContent;
    const price = card.querySelector('.listing-footer strong').textContent;

    document.getElementById('dialog-name').textContent = name;
    document.getElementById('dialog-specs').textContent = specs;
    document.getElementById('dialog-price').textContent = price;

    document.getElementById('add-to-basket').dataset.name = name;
    document.getElementById('add-to-basket').dataset.price = price;
    listingDialog.showModal();
  });
});

document.getElementById('dialog-close').addEventListener('click', () => listingDialog.close());
listingDialog.addEventListener('click', (event) => {
  if (event.target === listingDialog) listingDialog.close();
});

document.getElementById('add-to-basket').addEventListener('click', (event) => {
  basket.push({ name: event.currentTarget.dataset.name, price: event.currentTarget.dataset.price });
  renderBasket();
  listingDialog.close();
  showToast('Added to demo basket');
});

document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-button').forEach((filter) => filter.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.listing-card').forEach((card) => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

document.getElementById('checkout-button').addEventListener('click', () => {
  showToast(basket.length ? 'Demo checkout only' : 'Add a console first');
});

document.getElementById('email-copy').addEventListener('click', () => {
  const email = document.getElementById('email-address').textContent;
  if (email === 'Add email address here') {
    showToast('Email address placeholder');
  }
});

document.getElementById('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  showToast('Demo enquiry ready to send');
  event.currentTarget.reset();
});

const initialPage = window.location.hash.replace('#', '');
if (['landing', 'listings', 'contact'].includes(initialPage)) showPage(initialPage);
