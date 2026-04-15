
const state = {
  route: 'home',
  calcStep: 1,
  category: 'groceries',
  theme: 'light',
  latestNeedMap: {},
  cart: []
};

const routes = {
  home: 'Home',
  calculator: 'Need Calculator',
  products: 'Products',
  offers: 'Offers',
  cart: 'Cart',
  account: 'Login / Signup'
};

const productData = {
  groceries: [
    { id: 'rice', name: 'Daily Rice Pack', unit: 'g', basePack: 250, price: 45 },
    { id: 'wheat', name: 'Fresh Atta Pack', unit: 'g', basePack: 500, price: 38 },
    { id: 'pulses', name: 'Protein Pulses', unit: 'g', basePack: 250, price: 52 },
    { id: 'oil', name: 'Cooking Oil', unit: 'ml', basePack: 500, price: 85 }
  ],
  food: [
    { id: 'snacks', name: 'Healthy Snack Box', unit: 'g', basePack: 100, price: 35 },
    { id: 'readymeal', name: 'Quick Curry Bowl', unit: 'g', basePack: 250, price: 90 },
    { id: 'milk', name: 'Fresh Milk', unit: 'ml', basePack: 500, price: 34 }
  ],
  household: [
    { id: 'cleaning', name: 'Surface Cleaner', unit: 'ml', basePack: 250, price: 75 },
    { id: 'detergent', name: 'Detergent Pack', unit: 'g', basePack: 500, price: 62 },
    { id: 'wipes', name: 'Kitchen Wipes', unit: 'pcs', basePack: 10, price: 40 }
  ]
};

function qs(sel, root=document){ return root.querySelector(sel); }
function qsa(sel, root=document){ return [...root.querySelectorAll(sel)]; }

function showToast(message) {
  let toast = qs('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function setRoute(route) {
  state.route = route;
  qsa('.view').forEach(v => v.classList.remove('active'));
  qs('#view-' + route)?.classList.add('active');
  qsa('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.route === route));
  qs('#pageTitle').textContent = routes[route] || 'Home';
}

function updateCalcStep() {
  qsa('.wizard-step').forEach(el => el.classList.toggle('active', Number(el.dataset.step) === state.calcStep));
  qsa('.step-chip').forEach(el => el.classList.toggle('active', Number(el.dataset.step) === state.calcStep));
  qs('#prevStepBtn').style.visibility = state.calcStep === 1 ? 'hidden' : 'visible';
  qs('#nextStepBtn').textContent = state.calcStep === 4 ? 'Recalculate' : 'Next';
}

function calculateNeed() {
  const size = Number(qs('#householdSize').value || 0);
  const children = Number(qs('#children').value || 0);
  const adults = Number(qs('#adults').value || 0);
  const seniors = Number(qs('#seniors').value || 0);
  const mealsPerWeek = Number(qs('#mealsPerWeek').value || 14);
  const diet = qs('#dietPreference').value;
  const storage = qs('#storageCapacity').value;
  const delivery = qs('#deliveryFrequency').value;

  const totalPersons = children + adults + seniors || size || 1;
  let days = delivery === 'daily' ? 1 : delivery === '3-days' ? 3 : 7;
  if (storage === 'small') days = Math.min(days, 3);
  if (storage === 'large') days += 2;
  const mealFactor = mealsPerWeek / 14;
  const personFactor = totalPersons / 3;

  const base = {
    rice: 90, wheat: 90, pulses: 35, vegetables: 120, milk: 220,
    oil: 20, snacks: 25, cleaning: 10, detergent: 12
  };

  if (diet === 'veg') base.pulses *= 1.15;
  if (diet === 'non-veg') base.pulses *= 0.85;

  const rows = [
    ['Rice', 'rice', 'g'],
    ['Wheat flour', 'wheat', 'g'],
    ['Pulses', 'pulses', 'g'],
    ['Vegetables', 'vegetables', 'g'],
    ['Milk', 'milk', 'ml'],
    ['Cooking oil', 'oil', 'ml'],
    ['Snacks', 'snacks', 'g'],
    ['Cleaning liquid', 'cleaning', 'ml'],
    ['Detergent', 'detergent', 'g']
  ];

  state.latestNeedMap = {};
  const body = qs('#resultsBody');
  body.innerHTML = '';

  rows.forEach(([label, key, unit]) => {
    const qty = Math.max(50, Math.round((base[key] * days * personFactor * mealFactor) / 50) * 50);
    state.latestNeedMap[key] = qty;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${label}</td><td>${qty} ${unit}</td><td>${days} day(s)</td>`;
    body.appendChild(tr);
  });

  qs('#resultStrip').textContent = `You are ordering just enough for ${days} day(s) for ${totalPersons} person(s).`;
  qs('#homeSaving').textContent = `Up to ₹${Math.round(days * personFactor * 60)} / order`;
  qs('#homeWaste').textContent = `Around ${(days * personFactor * 0.15).toFixed(1)} kg / period`;
  renderProducts();
}

function renderProducts() {
  const grid = qs('#productGrid');
  const items = productData[state.category] || [];
  grid.innerHTML = '';

  items.forEach(item => {
    const recommended = state.latestNeedMap[item.id] || item.basePack;
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-top">
        <div>
          <h3>${item.name}</h3>
          <div class="product-meta">Base pack: ${item.basePack} ${item.unit}</div>
        </div>
        <span class="product-badge">Best fit</span>
      </div>
      <div class="product-note">Recommended: ${recommended} ${item.unit}</div>
      <div class="product-meta">Price: ₹${item.price}</div>
      <div class="qty-row">
        <label style="flex:1"><span>Qty</span><input type="number" min="${item.basePack}" step="${item.basePack}" value="${recommended}"></label>
        <button class="primary-btn">Add</button>
      </div>
    `;
    const btn = qs('button', card);
    const input = qs('input', card);
    btn.addEventListener('click', () => addToCart(item, Number(input.value || item.basePack)));
    grid.appendChild(card);
  });
}

function addToCart(item, qty) {
  const existing = state.cart.find(x => x.id === item.id);
  if (existing) existing.qty += qty;
  else state.cart.push({ ...item, qty });
  updateCartUI();
  showToast(item.name + ' added to cart');
}

function updateCartUI() {
  qs('#cartCount').textContent = state.cart.length;
  const list = qs('#cartList');
  list.innerHTML = '';
  if (!state.cart.length) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = 'Your cart is empty. Add products from the products page.';
    list.appendChild(li);
  } else {
    state.cart.forEach(item => {
      const total = Math.round((item.qty / item.basePack) * item.price);
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.innerHTML = `<div><strong>${item.name}</strong><div class="product-meta">${item.qty} ${item.unit}</div></div><strong>₹${total}</strong>`;
      list.appendChild(li);
    });
  }
  const subtotal = state.cart.reduce((sum, item) => sum + Math.round((item.qty / item.basePack) * item.price), 0);
  const discount = subtotal >= 499 ? Math.min(150, Math.round(subtotal * 0.20)) : 0;
  const delivery = subtotal >= 299 ? 0 : (state.cart.length ? 30 : 0);
  const total = Math.max(0, subtotal - discount + delivery);
  qs('#summarySubtotal').textContent = '₹' + subtotal;
  qs('#summaryDiscount').textContent = '- ₹' + discount;
  qs('#summaryDelivery').textContent = '₹' + delivery;
  qs('#summaryTotal').textContent = '₹' + total;
}

function switchAuth(mode) {
  qs('#loginCard').classList.toggle('active', mode === 'login');
  qs('#signupCard').classList.toggle('active', mode === 'signup');
}

function init() {
  qsa('.nav-item, .route-btn').forEach(btn => btn.addEventListener('click', () => setRoute(btn.dataset.route)));
  qsa('.big-tab').forEach(btn => btn.addEventListener('click', () => {
    state.category = btn.dataset.category;
    qsa('.big-tab').forEach(x => x.classList.toggle('active', x === btn));
    renderProducts();
  }));

  qsa('.step-chip').forEach(btn => btn.addEventListener('click', () => {
    state.calcStep = Number(btn.dataset.step);
    if (state.calcStep === 4) calculateNeed();
    updateCalcStep();
  }));

  qs('#prevStepBtn').addEventListener('click', () => {
    state.calcStep = Math.max(1, state.calcStep - 1);
    updateCalcStep();
  });

  qs('#nextStepBtn').addEventListener('click', () => {
    if (state.calcStep < 4) {
      state.calcStep += 1;
      if (state.calcStep === 4) calculateNeed();
      updateCalcStep();
    } else {
      calculateNeed();
      showToast('Need recalculated');
    }
  });

  ['householdSize','children','adults','seniors','mealsPerWeek','dietPreference','storageCapacity','deliveryFrequency'].forEach(id => {
    qs('#' + id).addEventListener('change', () => { if (state.calcStep === 4) calculateNeed(); });
  });

  qs('#themeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
  });

  qs('#cartNavBtn').addEventListener('click', () => setRoute('cart'));
  qs('#showSignupBtn').addEventListener('click', () => switchAuth('signup'));
  qs('#showLoginBtn').addEventListener('click', () => switchAuth('login'));

  qs('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    qs('#authStatus').textContent = 'Login successful (demo).';
    showToast('Logged in successfully');
    setRoute('home');
  });

  qs('#signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    qs('#authStatus').textContent = 'Signup successful (demo).';
    showToast('Account created successfully');
    switchAuth('login');
  });

  updateCalcStep();
  renderProducts();
  updateCartUI();
  setRoute('home');
}

window.addEventListener('DOMContentLoaded', init);
