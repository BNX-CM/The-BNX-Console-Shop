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
    const imageClass = card.querySelector('.listing-image').className;

    document.getElementById('dialog-name').textContent = name;
    document.getElementById('dialog-specs').textContent = specs;
    document.getElementById('dialog-price').textContent = price;
    const dialogImage = document.getElementById('dialog-image');
    dialogImage.className = 'dialog-image';
    if (imageClass.includes('midnight')) dialogImage.style.background = '#cfd8dc';
    if (imageClass.includes('glacier')) dialogImage.style.background = '#bde0f2';
    if (imageClass.includes('classic')) dialogImage.style.background = '#edf1f2';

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

document.getElementById('discord-link').addEventListener('click', (event) => {
  event.preventDefault();
  showToast('Discord link coming soon');
});

document.getElementById('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  showToast('Demo enquiry ready to send');
  event.currentTarget.reset();
});

const initialPage = window.location.hash.replace('#', '');
if (['landing', 'listings', 'contact'].includes(initialPage)) showPage(initialPage);
