const checkboxes = [...document.querySelectorAll('[data-task]')];
const storageKey = 'rsl-ad-checklist-v1';

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    checkboxes.forEach((box) => { box.checked = Boolean(saved[box.dataset.task]); });
  } catch (_) {
    localStorage.removeItem(storageKey);
  }
  updateProgress();
}

function updateProgress() {
  const completed = checkboxes.filter((box) => box.checked).length;
  const percent = checkboxes.length ? (completed / checkboxes.length) * 100 : 0;
  document.querySelector('#progress-label').textContent = `${completed} из ${checkboxes.length} выполнено`;
  document.querySelector('#progress-bar').style.width = `${percent}%`;
}

checkboxes.forEach((box) => box.addEventListener('change', () => {
  const state = Object.fromEntries(checkboxes.map((item) => [item.dataset.task, item.checked]));
  localStorage.setItem(storageKey, JSON.stringify(state));
  updateProgress();
}));

document.querySelector('#reset-progress').addEventListener('click', () => {
  checkboxes.forEach((box) => { box.checked = false; });
  localStorage.removeItem(storageKey);
  updateProgress();
  showToast('Отметки сброшены');
});

const formatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const calcFields = ['cost', 'target-clients', 'telegram-leads', 'confirmed', 'paying'];

function showCost(resultId, cost, count) {
  document.querySelector(resultId).textContent = cost > 0 && count > 0 ? `${formatter.format(cost / count)} ₽` : '—';
}

function calculate() {
  const value = (id) => Number(document.querySelector(`#${id}`).value);
  const cost = value('cost');
  showCost('#result-target', cost, value('target-clients'));
  showCost('#result-lead', cost, value('telegram-leads'));
  showCost('#result-booking', cost, value('confirmed'));
  showCost('#result-paying', cost, value('paying'));
}

calcFields.forEach((id) => document.querySelector(`#${id}`).addEventListener('input', calculate));

let toastTimer;
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

document.querySelector('#copy-message').addEventListener('click', async () => {
  const message = document.querySelector('#telegram-message').textContent;
  try {
    await navigator.clipboard.writeText(message);
    showToast('Сообщение скопировано');
  } catch (_) {
    showToast('Не удалось скопировать');
  }
});

loadProgress();
