// Select elements
const category = document.querySelector(".category span");
const count = document.querySelector(".count span");
const quizArea = document.querySelector(".quiz-area");
const answersArea = document.querySelector(".answers-area");
const submit = document.querySelector("button");
const bulletsContainer = document.querySelector(".bullets");
const bullets = document.querySelector(".spans");
const time = document.querySelector(".count-down");
const section = document.querySelector(".section");
const resultContainer = document.querySelector(".results");

let currentIndex = 0;
let mark = 0;
let intervalId;

const questionDuration = 3;

category.textContent = "HTML";

fetch("quizz.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("Failed to load quiz data.");
    }

    return response.json();
  })
  .then((data) => {
    if (!Array.isArray(data) || data.length === 0) {
      showMessage("No quiz questions were found.");
      return;
    }

    count.textContent = data.length;
    renderQuestion(data[currentIndex]);
    createBullets(data.length);
    startCountDown(questionDuration);

    submit.addEventListener("click", () => {
      const rightAnswer = data[currentIndex].right_answer;

      checkAnswer(rightAnswer);
      currentIndex++;
      clearInterval(intervalId);

      if (currentIndex < data.length) {
        renderQuestion(data[currentIndex]);
        handleBullets();
        startCountDown(questionDuration);
        return;
      }

      showResults(data.length);
    });
  })
  .catch(() => {
    showMessage("Unable to load the quiz data.");
  });

function renderQuestion(questionData) {
  quizArea.innerHTML = "";
  answersArea.innerHTML = "";

  createQuestion(questionData.title);
  createAnswers(questionData);
}

function createQuestion(question) {
  const h2 = document.createElement("h2");
  h2.textContent = question;
  quizArea.appendChild(h2);
}

function createAnswers(questionData) {
  for (let i = 1; i <= 4; i++) {
    const div = document.createElement("div");
    div.className = "answer";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "questions";
    input.id = `answer_${i}`;
    input.dataset.answer = questionData[`answer_${i}`];

    const label = document.createElement("label");
    label.htmlFor = `answer_${i}`;
    label.textContent = questionData[`answer_${i}`];

    div.appendChild(input);
    div.appendChild(label);
    answersArea.appendChild(div);

    if (i === 1) {
      input.checked = true;
    }
  }
}

function createBullets(totalQuestions) {
  bullets.innerHTML = "";

  for (let i = 0; i < totalQuestions; i++) {
    const span = document.createElement("span");

    if (i === 0) {
      span.className = "on";
    }

    bullets.appendChild(span);
  }
}

function handleBullets() {
  const spans = document.querySelectorAll(".spans span");

  spans.forEach((span, index) => {
    span.className = currentIndex === index ? "on" : "";
  });
}

function checkAnswer(rightAnswer) {
  const answers = document.getElementsByName("questions");
  let chosenAnswer = "";

  for (let i = 0; i < answers.length; i++) {
    if (answers[i].checked) {
      chosenAnswer = answers[i].dataset.answer;
      break;
    }
  }

  if (rightAnswer === chosenAnswer) {
    mark++;
  }
}

function startCountDown(duration) {
  updateTimer(duration);

  intervalId = setInterval(() => {
    duration--;

    if (duration < 0) {
      clearInterval(intervalId);
      submit.click();
      return;
    }

    updateTimer(duration);
  }, 1000);
}

function updateTimer(duration) {
  const minutes = String(Math.floor(duration / 60)).padStart(2, "0");
  const seconds = String(duration % 60).padStart(2, "0");

  time.textContent = `${minutes} : ${seconds}`;
}

function showResults(totalQuestions) {
  if (currentIndex !== totalQuestions) {
    return;
  }

  quizArea.innerHTML = "";
  answersArea.remove();
  submit.remove();
  bulletsContainer.remove();

  if (mark === totalQuestions) {
    resultContainer.textContent = `Best result, your mark is ${mark} from ${totalQuestions}.`;
    return;
  }

  if (mark > totalQuestions / 2) {
    resultContainer.textContent = `Good result, your mark is ${mark} from ${totalQuestions}.`;
    return;
  }

  resultContainer.textContent = `Bad result, your mark is ${mark} from ${totalQuestions}.`;
}

function showMessage(message) {
  section.innerHTML = "";
  bulletsContainer.remove();
  resultContainer.textContent = message;
}
