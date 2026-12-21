const selectContainer = document.getElementById('delivery-select');
const trigger = selectContainer.querySelector('.custom-select__trigger');
const valueDisplay = document.getElementById('select-value');
const listbox = document.getElementById('select-listbox');
const options = Array.from(listbox.querySelectorAll('.custom-select__option'));
const liveRegion = document.getElementById('live-region');

let isOpen = false;
let focusedIndex = 0;

function toggleSelect(open) {
  isOpen = open;
  trigger.setAttribute('aria-expanded', String(isOpen));
  listbox.hidden = !isOpen;
  selectContainer.classList.toggle('custom-select--open', isOpen);

  if (isOpen) {
    focusedIndex = options.findIndex(
      (opt) => opt.getAttribute('aria-selected') === 'true'
    );
    if (focusedIndex < 0) focusedIndex = 0;
    updateFocusedOption();
    listbox.focus();
  } else {
    clearFocusedOption();
  }
}

function updateFocusedOption() {
  options.forEach((opt, index) => {
    if (index === focusedIndex) {
      opt.classList.add('custom-select__option--focused');
      listbox.setAttribute('aria-activedescendant', opt.id);
    } else {
      opt.classList.remove('custom-select__option--focused');
    }
  });
}

function clearFocusedOption() {
  options.forEach((opt) => opt.classList.remove('custom-select__option--focused'));
  listbox.removeAttribute('aria-activedescendant');
}

function selectOption(index) {
  const selectedOpt = options[index];
  if (!selectedOpt) return;

  options.forEach((opt) => {
    opt.setAttribute('aria-selected', 'false');
    opt.classList.remove('custom-select__option--selected');
  });

  selectedOpt.setAttribute('aria-selected', 'true');
  selectedOpt.classList.add('custom-select__option--selected');
  valueDisplay.textContent = selectedOpt.textContent.trim();

  liveRegion.textContent = `Выбран город: ${selectedOpt.textContent.trim()}`;

  toggleSelect(false);
  trigger.focus();
}

trigger.addEventListener('click', () => {
  toggleSelect(!isOpen);
});

trigger.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    toggleSelect(true);
  }
});

listbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    focusedIndex = (focusedIndex + 1) % options.length;
    updateFocusedOption();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    focusedIndex = (focusedIndex - 1 + options.length) % options.length;
    updateFocusedOption();
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    selectOption(focusedIndex);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    toggleSelect(false);
    trigger.focus();
  }
});

options.forEach((opt, index) => {
  opt.addEventListener('click', () => {
    selectOption(index);
  });
});

document.addEventListener('click', (e) => {
  if (isOpen && !selectContainer.contains(e.target)) {
    toggleSelect(false);
  }
});
