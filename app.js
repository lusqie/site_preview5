// Замініть image на шлях до реального фото після погодження з власницею.
const categories = [
  { id: 'zefir', title: 'Зефір і зефірні тюльпани', description: 'Ніжний зефір у формі квітів, крафтове пакування та стрічка.', image: 'assets/zefir.svg' },
  { id: 'savory', title: 'М’ясні та сирні композиції', description: 'Добірні м’ясні делікатеси й сири в подарунковій композиції.', image: 'assets/savory.svg' },
  { id: 'dried', title: 'Набори із сухофруктів', description: 'Сухофрукти та горіхи в охайному подарунковому наборі.', image: 'assets/dried.svg' },
  { id: 'box', title: 'Снеки та подарункові бокси', description: 'Добірка снеків і смаколиків у святковому пакуванні.', image: 'assets/box.svg' },
  { id: 'season', title: 'Сезонні композиції', description: 'Святкові та новорічні букети з сезонними деталями.', image: 'assets/season.svg' }
];

const grid = document.querySelector('#catalog-grid');
const category = document.querySelector('#category');
const form = document.querySelector('#order-form');
const date = document.querySelector('#date');
const hint = document.querySelector('#date-hint');
const prepared = document.querySelector('#prepared');
const message = document.querySelector('#message');

for (const item of categories) {
  const card = document.createElement('article');
  card.className = 'category-card';
  // Дані каталогу задані автором у масиві вище.
  card.innerHTML = `
    <img class="category-image" src="${item.image}" alt="Ілюстрація: ${item.title}" width="480" height="325" loading="lazy">
    <div class="category-body">
      <h3>${item.title}</h3><p>${item.description}</p>
      <span class="lead-time">Передзамовлення за 2–4 дні</span>
      <button type="button" class="quick-button">Запитати про букет ↗</button>
    </div>`;
  card.querySelector('button').addEventListener('click', () => {
    category.value = item.id;
    prepared.hidden = true;
    document.querySelector('#order').scrollIntoView({ behavior: 'smooth' });
    category.focus({ preventScroll: true });
  });
  grid.append(card);
  category.add(new Option(item.title, item.id));
}

// Дати порівнюються за місцевим календарем, без перетворення на UTC.
function localDateAfter(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function validateDate() {
  const minimum = localDateAfter(2);
  date.min = minimum;
  const tooSoon = Boolean(date.value && date.value < minimum);
  date.setCustomValidity(tooSoon ? 'Оберіть дату щонайменше через 2 дні.' : '');
  hint.classList.toggle('error', tooSoon);
  hint.textContent = tooSoon
    ? 'Оберіть дату щонайменше через 2 дні.'
    : date.value && date.value < localDateAfter(4)
      ? 'До цієї дати менше ніж 4 дні. Можливість виготовлення потрібно підтвердити.'
      : 'На виготовлення потрібно 2–4 дні. Точну дату узгодимо у повідомленнях.';
  return !tooSoon;
}
validateDate();
date.addEventListener('change', validateDate);
form.addEventListener('input', () => {
  prepared.hidden = true;
  document.querySelector('#copy-status').textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!validateDate() || !form.reportValidity()) return;
  const data = new FormData(form);
  const title = categories.find(item => item.id === data.get('category'))?.title;
  const [year, month, day] = String(data.get('date')).split('-');
  message.value = [
    'Вітаю! Хочу замовити композицію у sashka.buket.',
    `Ім’я: ${String(data.get('name')).trim()}`,
    `Контакт: ${String(data.get('contact')).trim()}`,
    `Категорія: ${title}`,
    `Бажана дата: ${day}.${month}.${year}`,
    `Коментар: ${String(data.get('comment')).trim() || '—'}`
  ].join('\n');
  prepared.hidden = false;
  prepared.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  message.focus({ preventScroll: true });
});
document.querySelector('#copy').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = 'Текст скопійовано. Вставте його в повідомлення Instagram.';
  } catch {
    message.focus();
    message.select();
    status.textContent = 'Текст виділено. Скопіюйте його вручну.';
  }
});
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    toggle.focus();
  }
});
