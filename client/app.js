const apiUrl = "/api/flashcards";

const form = document.getElementById("flashcard-form");
const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const cardIdInput = document.getElementById("card-id");
const questionInput = document.getElementById("question");
const answerInput = document.getElementById("answer");
const deckInput = document.getElementById("deck");
const difficultyInput = document.getElementById("difficulty");

const searchInput = document.getElementById("search-input");
const deckFilter = document.getElementById("deck-filter");
const difficultyFilter = document.getElementById("difficulty-filter");
const showStudiedToggle = document.getElementById("show-studied-toggle");
const resetSessionBtn = document.getElementById("reset-session-btn");

const totalCount = document.getElementById("total-count");
const remainingCount = document.getElementById("remaining-count");
const studiedCount = document.getElementById("studied-count");

const flashcardsContainer = document.getElementById("flashcards-container");
const toast = document.getElementById("toast");

let flashcards = [];
let revealedCards = new Set();

async function fetchFlashcards() {
  try {
    const res = await fetch(apiUrl);
    flashcards = await res.json();
    populateDeckFilter();
    renderFlashcards();
    renderStats();
  } catch (error) {
    flashcardsContainer.innerHTML = `
      <div class="empty-state">
        <h3>Could not load flashcards</h3>
        <p>Please check that your server and database are running.</p>
      </div>
    `;
  }
}

function populateDeckFilter() {
  const decks = [...new Set(flashcards.map((card) => card.deck))].sort();
  const currentValue = deckFilter.value;

  deckFilter.innerHTML = `<option value="All">All</option>`;

  decks.forEach((deck) => {
    const option = document.createElement("option");
    option.value = deck;
    option.textContent = deck;
    deckFilter.appendChild(option);
  });

  if ([...deckFilter.options].some((opt) => opt.value === currentValue)) {
    deckFilter.value = currentValue;
  }
}

function getFilteredFlashcards() {
  const searchValue = searchInput.value.trim().toLowerCase();
  const selectedDeck = deckFilter.value;
  const selectedDifficulty = difficultyFilter.value;
  const showStudied = showStudiedToggle.checked;

  return flashcards.filter((card) => {
    const matchesSearch =
      card.question.toLowerCase().includes(searchValue) ||
      card.answer.toLowerCase().includes(searchValue) ||
      card.deck.toLowerCase().includes(searchValue);

    const matchesDeck = selectedDeck === "All" || card.deck === selectedDeck;
    const matchesDifficulty =
      selectedDifficulty === "All" || card.difficulty === selectedDifficulty;
    const matchesStudied = showStudied ? true : !card.studied;

    return matchesSearch && matchesDeck && matchesDifficulty && matchesStudied;
  });
}

function renderStats() {
  const total = flashcards.length;
  const studied = flashcards.filter((card) => card.studied).length;
  const remaining = total - studied;

  totalCount.textContent = total;
  studiedCount.textContent = studied;
  remainingCount.textContent = remaining;
}

function renderFlashcards() {
  const filteredCards = getFilteredFlashcards();

  if (filteredCards.length === 0) {
    flashcardsContainer.innerHTML = `
      <div class="empty-state">
        <h3>No flashcards found</h3>
        <p>Try changing your filters, or add a new card above.</p>
      </div>
    `;
    return;
  }

  flashcardsContainer.innerHTML = filteredCards
    .map((card) => {
      const isRevealed = revealedCards.has(card._id);

      return `
        <div class="card">
          <div class="card-top" onclick="toggleReveal('${card._id}')">
            <h3>${escapeHtml(card.question)}</h3>

            ${
              isRevealed
                ? `<div class="answer-box">Answer: ${escapeHtml(card.answer)}</div>`
                : `<div class="answer-hidden">Click card to reveal answer</div>`
            }

            <p class="meta"><strong>Deck:</strong> ${escapeHtml(card.deck)}</p>
            <p class="meta"><strong>Difficulty:</strong> ${escapeHtml(card.difficulty)}</p>
            <p class="meta"><strong>Status:</strong> ${card.studied ? "Studied" : "Active"}</p>
          </div>

          <div class="card-actions">
            <button class="card-btn primary-btn" onclick="editFlashcard('${card._id}')">Edit</button>
            <button class="card-btn danger-btn" onclick="deleteFlashcard('${card._id}')">Delete</button>
            <button class="card-btn success-btn full-width" onclick="toggleStudied('${card._id}', ${!card.studied})">
              ${card.studied ? "Mark as Active" : "Mark as Studied"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function resetForm() {
  form.reset();
  cardIdInput.value = "";
  formTitle.textContent = "Add Flashcard";
  submitBtn.textContent = "Save Flashcard";
  cancelEditBtn.classList.add("hidden");
  difficultyInput.value = "Medium";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");

  setTimeout(() => {
    toast.classList.add("hidden");
  }, 2500);
}

function toggleReveal(id) {
  if (revealedCards.has(id)) {
    revealedCards.delete(id);
  } else {
    revealedCards.add(id);
  }
  renderFlashcards();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const flashcardData = {
    question: questionInput.value.trim(),
    answer: answerInput.value.trim(),
    deck: deckInput.value.trim(),
    difficulty: difficultyInput.value,
  };

  try {
    if (cardIdInput.value) {
      await fetch(`${apiUrl}/${cardIdInput.value}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(flashcardData),
      });
      showToast("Flashcard updated");
    } else {
      await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(flashcardData),
      });
      showToast("Flashcard created");
    }

    resetForm();
    fetchFlashcards();
  } catch (error) {
    alert("Failed to save flashcard.");
  }
});

cancelEditBtn.addEventListener("click", () => {
  resetForm();
});

searchInput.addEventListener("input", renderFlashcards);
deckFilter.addEventListener("change", renderFlashcards);
difficultyFilter.addEventListener("change", renderFlashcards);
showStudiedToggle.addEventListener("change", renderFlashcards);

resetSessionBtn.addEventListener("click", async () => {
  try {
    await fetch(`${apiUrl}/reset/session`, {
      method: "PATCH",
    });
    revealedCards.clear();
    showToast("Study session reset");
    fetchFlashcards();
  } catch (error) {
    alert("Failed to reset study session.");
  }
});

async function deleteFlashcard(id) {
  const confirmed = confirm("Are you sure you want to delete this flashcard?");
  if (!confirmed) return;

  try {
    await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
    revealedCards.delete(id);
    showToast("Flashcard deleted");
    fetchFlashcards();
  } catch (error) {
    alert("Failed to delete flashcard.");
  }
}

function editFlashcard(id) {
  const card = flashcards.find((c) => c._id === id);
  if (!card) return;

  cardIdInput.value = card._id;
  questionInput.value = card.question;
  answerInput.value = card.answer;
  deckInput.value = card.deck;
  difficultyInput.value = card.difficulty;

  formTitle.textContent = "Edit Flashcard";
  submitBtn.textContent = "Update Flashcard";
  cancelEditBtn.classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

async function toggleStudied(id, studiedState) {
  try {
    await fetch(`${apiUrl}/${id}/study`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studied: studiedState }),
    });

    if (studiedState) {
      revealedCards.delete(id);
      showToast("Marked as studied");
    } else {
      showToast("Marked as active");
    }

    fetchFlashcards();
  } catch (error) {
    alert("Failed to update study status.");
  }
}

window.editFlashcard = editFlashcard;
window.deleteFlashcard = deleteFlashcard;
window.toggleStudied = toggleStudied;
window.toggleReveal = toggleReveal;

fetchFlashcards();