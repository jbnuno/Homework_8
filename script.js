const form = document.querySelector("#contact-form");
const fields = [...form.querySelectorAll("input[required], textarea[required]")];
const errorSummary = document.querySelector("#error-summary");
const successMessage = document.querySelector("#success-message");
const errors = new Map();


function renderErrors() {
  for (const field of fields) {
    const message = errors.get(field.id) || "";
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.setAttribute("aria-invalid", String(Boolean(message)));
  }

  if (errors.size > 0) {
    errorSummary.textContent = `Please correct the following: ${[...errors.values()].join(" ")}`;
    errorSummary.hidden = false;
  } else {
    errorSummary.textContent = "";
    errorSummary.hidden = true;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errors.clear();
  successMessage.hidden = true;

  for (const field of fields) {
    const value = field.value.trim();

    if (!value) {
      errors.set(field.id, `${field.labels[0].textContent} is required.`);
    } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.set(field.id, "Enter email address in the format name@example.com.");
    }
  }

  renderErrors();

  if (errors.size === 0) {
    const submission = Object.fromEntries(
      fields.map((field) => [field.name, field.value.trim()])
    );

    try {
      localStorage.setItem("contactFormSubmission", JSON.stringify(submission));
      successMessage.textContent = "Your message was sent";
      successMessage.dataset.error = "false";
    } catch (error) {
      console.error("Could not save form data to localStorage.", error);
      successMessage.textContent = "Your message could not be sent.";
      successMessage.dataset.error = "true";
    }

    successMessage.hidden = false;
  }
});

form.addEventListener("input", (event) => {
  if (!fields.includes(event.target)) {
    return;
  }

  errors.delete(event.target.id);
  successMessage.hidden = true;
  renderErrors();
});

const fetchBtn = document.querySelector("#fetch-btn");
const output = document.querySelector("#output");
const apiKey = "live_gliobQtJfYbm64zv9VrypIn4OjmKV89PkUW0hDoxp57JYuX1IQuO274HnUkSjgcl";
const url = "https://api.thecatapi.com/v1/images/search";

async function fetchCatImage() {
  output.textContent = "Loading...";

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    output.innerHTML = `<img src="${data[0].url}" alt="Random cat">`;
  } catch (error) {
    output.textContent = `Error: ${error.message}`;
  }
}

fetchBtn.addEventListener("click", fetchCatImage);