function createField({
  id, label, type = 'text', required = false, pattern, message, autocomplete,
}) {
  const wrapper = document.createElement('div');
  wrapper.className = 'contact-form-field';

  const labelEl = document.createElement('label');
  labelEl.htmlFor = id;
  labelEl.textContent = required ? label : `${label} (optional)`;

  const input = type === 'textarea'
    ? document.createElement('textarea')
    : document.createElement('input');
  if (type !== 'textarea') input.type = type;
  input.id = id;
  input.name = id;
  input.required = required;
  if (pattern) input.pattern = pattern;
  if (message) input.dataset.message = message;
  if (autocomplete) input.autocomplete = autocomplete;

  const error = document.createElement('p');
  error.className = 'contact-form-error';
  error.id = `${id}-error`;
  error.hidden = true;
  input.setAttribute('aria-describedby', error.id);

  wrapper.append(labelEl, input, error);
  return wrapper;
}

function validateField(input) {
  // Clear any earlier custom message first, or the field stays invalid forever
  input.setCustomValidity('');
  if (input.validity.patternMismatch && input.dataset.message) {
    input.setCustomValidity(input.dataset.message);
  }
  const error = document.getElementById(`${input.id}-error`);
  const valid = input.checkValidity();
  error.hidden = valid;
  error.textContent = valid ? '' : input.validationMessage;
  input.setAttribute('aria-invalid', String(!valid));
  return valid;
}

export default function decorate(block) {
  const form = document.createElement('form');
  form.noValidate = true;

  form.append(
    createField({
      id: 'name',
      label: 'Your name',
      required: true,
      pattern: '[^0-9]+',
      message: 'Please enter your name without numbers.',
      autocomplete: 'name',
    }),
    createField({
      id: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      autocomplete: 'email',
    }),
    createField({
      id: 'phone',
      label: 'Phone',
      type: 'tel',
      pattern: '[0-9+\\s\\-]{7,15}',
      message: 'Use 7 to 15 digits. You may use +, spaces or dashes.',
      autocomplete: 'tel',
    }),
    createField({
      id: 'message', label: 'Message', type: 'textarea', required: true,
    }),
  );

  const button = document.createElement('button');
  button.type = 'submit';
  button.textContent = 'Send';
  form.append(button);

  const status = document.createElement('p');
  status.className = 'contact-form-status';
  status.setAttribute('role', 'status');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const inputs = [...form.querySelectorAll('input, textarea')];
    const allValid = inputs.map(validateField).every(Boolean);
    if (!allValid) {
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    button.disabled = true;
    const data = Object.fromEntries(new FormData(form));
    // Sandbox: no backend yet. A real project would fetch() an endpoint here.
    // eslint-disable-next-line no-console
    console.log('Would send:', data);
    status.textContent = 'Thanks! Your message was received.';
    form.reset();
    button.disabled = false;
  });

  block.replaceChildren(form, status);
}
