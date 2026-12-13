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
const url = "https://api.thecatapi.com/v1/images/search";

async function fetchCatImage() {
  output.textContent = "Loading...";
  fetchBtn.textContent = "Finding a cat...";

  try {
    const response = await fetch(url, {
      method: "GET"
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const catImage = document.createElement("img");
    catImage.src = data[0].url;
    catImage.alt = "Random cat";
    output.replaceChildren(catImage);
    fetchBtn.textContent = "Show me another cat";
  } catch (error) {
    output.textContent = `Error: ${error.message}`;
    fetchBtn.textContent = "Try again";
  }
}

fetchBtn.addEventListener("click", fetchCatImage);

const moodInput = document.querySelector("#mood-input");
const addMoodButton = document.querySelector("#add-mood-btn");
const moodList = document.querySelector("#mood-list");

moodInput.addEventListener("input", () => {
  const inputLength = moodInput.value.length;
  const greenAmount = Math.min(inputLength * 12, 180);
  moodInput.style.borderColor = inputLength > 0
    ? `rgb(${75 - greenAmount / 3}, ${120 + greenAmount}, 160)`
    : "";
  moodInput.style.backgroundColor = inputLength > 0 ? "#f1fbf4" : "";
});

function addMood() {
  const mood = moodInput.value.trim();
  if (!mood) {
    moodInput.focus();
    return;
  }

  const listItem = document.createElement("li");
  const moodText = document.createElement("span");
  const removeButton = document.createElement("button");

  moodText.textContent = mood;
  removeButton.type = "button";
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${mood}`);
  removeButton.addEventListener("click", () => {
    listItem.remove();
  });

  listItem.appendChild(moodText);
  listItem.appendChild(removeButton);
  moodList.appendChild(listItem);

  moodInput.value = "";
  moodInput.style.borderColor = "";
  moodInput.style.backgroundColor = "";
  moodInput.focus();
}

addMoodButton.addEventListener("click", addMood);
moodInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addMood();
  }
});