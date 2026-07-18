const form = document.getElementById('login-form');
const intro = document.querySelector('.auth-intro');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const notifications = document.getElementById('notifications');
const submitBtn = document.getElementById('submit-btn');
const success = document.getElementById('success');
const successEmail = document.getElementById('success-email');
const successNotif = document.getElementById('success-notif');
const tryAgain = document.getElementById('try-again');
const liveRegion = document.getElementById('live-region');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(input) {
  const error = document.getElementById(`${input.id}-error`);
  const value = input.value.trim();
  const valid = input === emailInput ? EMAIL_RE.test(value) : value.length > 0;
  input.setAttribute('aria-invalid', String(!valid));
  error.hidden = valid;
  return valid;
}

// Validate on blur once touched, then reconcile live while typing
for (const input of [nameInput, emailInput]) {
  input.addEventListener('blur', () => {
    if (input.value.trim()) input.dataset.touched = 'true';
    if (input.dataset.touched) validateField(input);
  });
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') validateField(input);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const nameOk = validateField(nameInput);
  const emailOk = validateField(emailInput);
  if (!nameOk || !emailOk) {
    (nameOk ? emailInput : nameInput).focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.classList.add('is-busy');
  liveRegion.textContent = 'Sending sign-in link…';

  // Simulated request — replace with a real auth call
  setTimeout(() => {
    successEmail.textContent = emailInput.value.trim();
    successNotif.textContent = notifications.checked
      ? 'Product notifications are on. You can change this any time in settings.'
      : 'Product notifications are off. You can change this any time in settings.';
    form.hidden = true;
    intro.hidden = true;
    success.hidden = false;
    success.classList.add('is-entering');
    success.focus();
    liveRegion.textContent = `Sign-in link sent to ${emailInput.value.trim()}.`;
  }, 900);
});

tryAgain.addEventListener('click', () => {
  success.hidden = true;
  success.classList.remove('is-entering');
  form.hidden = false;
  intro.hidden = false;
  submitBtn.disabled = false;
  submitBtn.classList.remove('is-busy');
  liveRegion.textContent = '';
  emailInput.focus();
  emailInput.select();
});
