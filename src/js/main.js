console.log("ready");

const form = document.querySelector("main .form");

if (form) {
  const status = form.querySelector(".form__status");

  const messages = {
    email: {
      valueMissing: "Enter your email.",
      typeMismatch: "Enter a valid email address.",
    },
    password: {
      valueMissing: "Enter a password.",
      tooShort: "Password must be at least 8 characters.",
    },
  };

  function showError(input) {
    const error = document.getElementById(`${input.id}-error`);
    const map = messages[input.name] || {};
    const text =
      (input.validity.valueMissing && map.valueMissing) ||
      (input.validity.typeMismatch && map.typeMismatch) ||
      (input.validity.tooShort && map.tooShort) ||
      input.validationMessage;

    input.classList.toggle("is-invalid", !input.validity.valid);
    input.setAttribute("aria-invalid", String(!input.validity.valid));

    if (error) {
      error.hidden = input.validity.valid;
      error.textContent = input.validity.valid ? "" : text;
    }
  }

  form.addEventListener("input", (event) => {
    if (event.target.matches("input")) showError(event.target);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const inputs = [...form.querySelectorAll("input")];
    inputs.forEach(showError);

    const firstInvalid = inputs.find((input) => !input.validity.valid);

    if (firstInvalid) {
      firstInvalid.focus();
      status.hidden = true;
      status.textContent = "";
      return;
    }

    status.hidden = false;
    status.textContent = "Looks good.";
  });
}

const loader = document.querySelector(".loader");

if (loader) {
  loader.addEventListener("click", () => {
    if (loader.classList.contains("is-loading")) return;

    loader.classList.add("is-loading");
    loader.setAttribute("aria-busy", "true");
    loader.disabled = true;

    window.setTimeout(() => {
      loader.classList.remove("is-loading");
      loader.setAttribute("aria-busy", "false");
      loader.disabled = false;
    }, 3000);
  });
}

const toastBtn = document.querySelector(".toast-btn");
const toast = document.querySelector(".toast");

if (toastBtn && toast) {
  const toastClose = toast.querySelector(".toast__close");
  let hideTimer;
  let hiddenTimer;

  function hideToast() {
    window.clearTimeout(hideTimer);
    window.clearTimeout(hiddenTimer);
    toast.classList.remove("is-visible");
    hiddenTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 200);
  }

  function showToast() {
    window.clearTimeout(hideTimer);
    window.clearTimeout(hiddenTimer);
    toast.hidden = false;
    toast.offsetWidth;
    toast.classList.add("is-visible");
    hideTimer = window.setTimeout(hideToast, 4000);
  }

  toastBtn.addEventListener("click", showToast);

  if (toastClose) {
    toastClose.addEventListener("click", hideToast);
  }
}

document.querySelectorAll("[data-open-modal]").forEach((button) => {
  const dialog = document.getElementById(button.dataset.openModal);

  if (!dialog) return;

  button.addEventListener("click", () => {
    dialog.showModal();
    dialog.dispatchEvent(new Event("shown"));
  });

  dialog.querySelector(".modal__close")?.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

const readModal = document.getElementById("read-modal");

if (readModal) {
  const body = readModal.querySelector(".modal__body");
  const fill = readModal.querySelector(".modal__progress-fill");
  const bar = readModal.querySelector(".modal__progress");

  function updateReadProgress() {
    const max = body.scrollHeight - body.clientHeight;
    const pct = max <= 0 ? 100 : Math.round((body.scrollTop / max) * 100);

    fill.style.width = `${pct}%`;
    bar.setAttribute("aria-valuenow", String(pct));
  }

  body.addEventListener("scroll", updateReadProgress, { passive: true });

  readModal.addEventListener("shown", () => {
    body.scrollTop = 0;
    updateReadProgress();
  });
}

const formModal = document.getElementById("form-modal");

if (formModal) {
  const modalForm = formModal.querySelector(".modal__form");
  const saveBtn = modalForm.querySelector(".modal__save");
  const ringFill = modalForm.querySelector(".modal__ring-fill");
  const circumference = 2 * Math.PI * 12;

  ringFill.setAttribute("stroke-dasharray", String(circumference));

  function updateSaveState() {
    const inputs = [...modalForm.querySelectorAll("input")];
    const validCount = inputs.filter((input) => input.checkValidity()).length;
    const ready = validCount === inputs.length;

    ringFill.style.strokeDashoffset = String(
      circumference * (1 - validCount / inputs.length),
    );
    saveBtn.disabled = !ready;
    saveBtn.classList.toggle("is-ready", ready);
  }

  modalForm.addEventListener("input", updateSaveState);
  modalForm.addEventListener("change", updateSaveState);

  formModal.addEventListener("close", () => {
    modalForm.reset();
    updateSaveState();
  });

  modalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (saveBtn.disabled) return;
    formModal.close();
  });

  updateSaveState();
}

const typewriter = document.querySelector(".typewriter");
const typewriterReplay = document.querySelector(".typewriter__replay");

if (typewriter) {
  function playTypewriter() {
    typewriter.classList.remove("is-typing");
    typewriter.offsetWidth;
    typewriter.classList.add("is-typing");
  }

  typewriterReplay?.addEventListener("click", playTypewriter);
  playTypewriter();
}

const layoutToggle = document.getElementById("layout-toggle");
const lab = document.querySelector(".lab");
const prev = document.querySelector(".slider-nav--prev");
const next = document.querySelector(".slider-nav--next");
const dotsWrap = document.querySelector(".slider-dots");
const cards = [...(lab?.querySelectorAll(".card") ?? [])];

if (layoutToggle && lab && prev && next && dotsWrap && cards.length) {
  let index = 0;

  cards.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.append(dot);
  });

  function goTo(i) {
    index = (i + cards.length) % cards.length;
    lab.style.setProperty("--slide", String(index));
    dotsWrap.querySelectorAll("button").forEach((dot, n) => {
      const active = n === index;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", active ? "true" : "false");
    });
  }

  function setSlider(on) {
    document.body.classList.toggle("is-slider", on);
    prev.hidden = !on;
    next.hidden = !on;
    dotsWrap.hidden = !on;
    if (on) goTo(index);
  }

  layoutToggle.addEventListener("change", () => {
    setSlider(layoutToggle.checked);
  });

  prev.addEventListener("click", () => goTo(index - 1));
  next.addEventListener("click", () => goTo(index + 1));

  document.addEventListener("keydown", (event) => {
    if (!layoutToggle.checked) return;
    if (document.querySelector("dialog[open]")) return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) {
      return;
    }
    if (event.key === "ArrowLeft") goTo(index - 1);
    if (event.key === "ArrowRight") goTo(index + 1);
  });

  goTo(0);
}
