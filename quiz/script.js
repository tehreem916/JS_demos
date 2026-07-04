const loadingState = document.getElementById("loadingState");
const quizStage = document.getElementById("quizStage");
const resultState = document.getElementById("resultState");
const currentStep = document.getElementById("currentStep");
const scoreValue = document.getElementById("scoreValue");
const questionCount = document.getElementById("questionCount");
const progressLabel = document.getElementById("progressLabel");
const questionText = document.getElementById("questionText");
const optionsForm = document.getElementById("optionsForm");
const nextBtn = document.getElementById("nextBtn");
const feedbackText = document.getElementById("feedbackText");
const optionTemplate = document.getElementById("optionTemplate");

const quizState = createQuizSession();

// Hoisting example: this function declaration can be used before it appears later in the file.
initializeQuiz();

function createQuizSession() {
  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let selectedAnswer = null;

  return {
    setQuestions(nextQuestions) {
      questions = nextQuestions;
    },
    getQuestions() {
      return questions;
    },
    getCurrentQuestion() {
      return questions[currentIndex];
    },
    setSelectedAnswer(answer) {
      selectedAnswer = answer;
    },
    getSelectedAnswer() {
      return selectedAnswer;
    },
    clearSelectedAnswer() {
      selectedAnswer = null;
    },
    submitCurrentAnswer() {
      const currentQuestion = questions[currentIndex];

      if (selectedAnswer === currentQuestion.answer) {
        score += 1;
      }

      currentIndex += 1;
      selectedAnswer = null;
    },
    getCurrentIndex() {
      return currentIndex;
    },
    getScore() {
      return score;
    },
    isFinished() {
      return currentIndex >= questions.length;
    }
  };
}

function loadQuestions() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          category: "Language",
          question: "Which keyword creates a block-scoped variable?",
          options: ["var", "let", "static", "constable"],
          answer: "let"
        },
        {
          category: "Async",
          question: "What does a Promise represent?",
          options: ["A future value", "A CSS selector", "A loop", "A DOM node"],
          answer: "A future value"
        },
        {
          category: "DOM",
          question: "Which method is used to attach an event listener?",
          options: ["addEventListener", "appendChild", "querySelector", "setTimeout"],
          answer: "addEventListener"
        },
        {
          category: "Arrays",
          question: "Which method adds an item to the end of an array?",
          options: ["slice", "push", "find", "sort"],
          answer: "push"
        },
        {
          category: "Events",
          question: "Which event commonly runs when a button is clicked?",
          options: ["hover", "click", "focusout", "submitonly"],
          answer: "click"
        },
        {
          category: "Promises",
          question: "Which method handles a successful Promise result?",
          options: ["catch", "then", "finally", "awaited"],
          answer: "then"
        },
        {
          category: "Timing",
          question: "Which function can run code after a delay?",
          options: ["setTimeout", "parseFloat", "slice", "map"],
          answer: "setTimeout"
        }
      ]);
    }, 900);
  });
}

async function initializeQuiz() {
  const questions = await loadQuestions();

  quizState.setQuestions(questions);
  questionCount.textContent = questions.length;
  loadingState.classList.add("hidden");
  quizStage.classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  const question = quizState.getCurrentQuestion();

  if (!question) {
    showResults();
    return;
  }

  // DOM manipulation: update the question text and rebuild the options list.
  currentStep.textContent = quizState.getCurrentIndex() + 1;
  scoreValue.textContent = quizState.getScore();
  progressLabel.textContent = `Question ${quizState.getCurrentIndex() + 1} of ${quizState.getQuestions().length}`;
  questionText.textContent = question.question;
  nextBtn.textContent = quizState.getCurrentIndex() === quizState.getQuestions().length - 1 ? "Finish" : "Next";
  feedbackText.textContent = "";
  nextBtn.disabled = false;

  optionsForm.innerHTML = "";

  question.options.forEach((option) => {
    const optionNode = optionTemplate.content.firstElementChild.cloneNode(true);
    optionNode.querySelector("input").value = option;
    optionNode.querySelector("span").textContent = option;
    optionsForm.appendChild(optionNode);
  });

  quizState.clearSelectedAnswer();
}

function showResults() {
  quizStage.classList.add("hidden");
  resultState.classList.remove("hidden");

  const total = quizState.getQuestions().length;
  const score = quizState.getScore();
  const percentage = Math.round((score / total) * 100);

  resultState.innerHTML = `
    <div>
      <p class="eyebrow">Quiz complete</p>
      <h2>Final Result</h2>
      <div class="result-score">${score} / ${total}</div>
      <p>You answered ${score} question${score === 1 ? "" : "s"} correctly. Final score: ${percentage}%.</p>
      <button type="button" class="primary" id="restartBtn">Play again</button>
    </div>
  `;

  document.getElementById("restartBtn").addEventListener("click", () => {
    window.location.reload();
  });
}

// Event handling: capture the selected answer from the radio inputs.
optionsForm.addEventListener("change", (event) => {
  const target = event.target;

  if (target.matches("input[type='radio']")) {
    quizState.setSelectedAnswer(target.value);
  }
});

function colorAnswers() {
  const currentQuestion = quizState.getCurrentQuestion();
  const selectedAnswer = quizState.getSelectedAnswer();

  optionsForm.querySelectorAll(".option").forEach((optionLabel) => {
    const optionValue = optionLabel.querySelector("input").value;

    optionLabel.classList.remove("correct", "wrong");

    if (optionValue === currentQuestion.answer) {
      optionLabel.classList.add("correct");
    }

    if (selectedAnswer && optionValue === selectedAnswer && selectedAnswer !== currentQuestion.answer) {
      optionLabel.classList.add("wrong");
    }

    optionLabel.querySelector("input").disabled = true;
  });
}

// Event handling: move to the next question or finish the quiz.
nextBtn.addEventListener("click", () => {
  if (!quizState.getSelectedAnswer()) {
    feedbackText.textContent = "Pick an answer first.";
    return;
  }

  nextBtn.disabled = true;
  colorAnswers();

  const currentQuestion = quizState.getCurrentQuestion();
  const isCorrect = quizState.getSelectedAnswer() === currentQuestion.answer;
  feedbackText.textContent = isCorrect ? "Correct answer." : `Wrong answer. Correct: ${currentQuestion.answer}.`;

  setTimeout(() => {
  quizState.submitCurrentAnswer();
  scoreValue.textContent = quizState.getScore();

  if (quizState.isFinished()) {
    showResults();
    return;
  }

  renderQuestion();
  }, 900);
});

// Block scope example: `let` here only exists inside this block.
if (true) {
  let quizReadyMessage = "Quiz ready.";
  console.log(quizReadyMessage);
}