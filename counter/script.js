const countValue = document.getElementById("countValue");
const stepInput = document.getElementById("stepInput");
const increaseBtn = document.getElementById("increaseBtn");
const decreaseBtn = document.getElementById("decreaseBtn");
const resetBtn = document.getElementById("resetBtn");
const goalInput = document.getElementById("goalInput");
const setGoalBtn = document.getElementById("setGoalBtn");
const goalStatus = document.getElementById("goalStatus");
const achievementStatus = document.getElementById("achievementStatus");
const historyList = document.getElementById("historyList");

// Hoisting example: this function can be called before its definition because function declarations are hoisted.
showHoistingMessage();

function showHoistingMessage() {
  return true;
}

function createCounter(startValue = 0) {
  let count = startValue;
  let goal = Number(goalInput.value) || 5;
  let achieved = false;

  return {
    getValue() {
      return count;
    },
    getGoal() {
      return goal;
    },
    setGoal(newGoal) {
      goal = newGoal;
      achieved = false;
      return goal;
    },
    update(step) {
      count = Math.max(0, count + step);
      return count;
    },
    reset() {
      count = 0;
      achieved = false;
      return count;
    },
    hasReachedGoal() {
      return achieved;
    },
    markGoalReached() {
      achieved = true;
    }
  };
}

const counter = createCounter();

function renderCount() {
  countValue.textContent = counter.getValue();
}

function renderGoalStatus() {
  goalStatus.textContent = `Goal set to ${counter.getGoal()}.`;
}

function showAchievement() {
  achievementStatus.textContent = `Achievement unlocked: you reached ${counter.getGoal()}!`;
}

function clearAchievement() {
  achievementStatus.textContent = "";
}

function getStepSize() {
  const parsedStep = Number(stepInput.value);
  return Number.isNaN(parsedStep) || parsedStep < 1 ? 1 : parsedStep;
}

function checkGoal() {
  const currentValue = counter.getValue();

  if (currentValue >= counter.getGoal() && !counter.hasReachedGoal()) {
    counter.markGoalReached();
    showAchievement();
    addHistoryEntry(`Goal reached at ${currentValue}.`);
  }
}

function addHistoryEntry(message) {
  // DOM manipulation: create a new element and add it to the page.
  const item = document.createElement("li");
  item.textContent = message;
  historyList.prepend(item);
}

function handleChange(direction) {
  const step = getStepSize();
  const nextValue = counter.update(direction * step);
  renderCount();
  if (direction < 0 && nextValue === 0) {
    addHistoryEntry(`Count stopped at 0. New value: ${nextValue}.`);
  } else {
    addHistoryEntry(`Count changed by ${direction * step}. New value: ${nextValue}.`);
  }

  checkGoal();
}

// Block scope example: `let` only exists inside this block.
if (true) {
  let blockScopedMessage = "Ready.";
  addHistoryEntry(blockScopedMessage);
}

increaseBtn.addEventListener("click", () => {
  handleChange(1);
});

decreaseBtn.addEventListener("click", () => {
  handleChange(-1);
});

resetBtn.addEventListener("click", () => {
  counter.reset();
  renderCount();
  clearAchievement();
  addHistoryEntry("Counter reset to 0.");
});

setGoalBtn.addEventListener("click", () => {
  const parsedGoal = Number(goalInput.value);

  if (Number.isNaN(parsedGoal) || parsedGoal < 1) {
    goalInput.value = 5;
    counter.setGoal(5);
  } else {
    counter.setGoal(parsedGoal);
  }

  clearAchievement();
  renderGoalStatus();
  addHistoryEntry(`Goal updated to ${counter.getGoal()}.`);
  checkGoal();
});

// Function scope example: `var` is function-scoped, not block-scoped.
function showFunctionScopeExample() {
  if (true) {
    var functionScopedMessage = "Counter loaded.";
  }

  return functionScopedMessage;
}

addHistoryEntry(showFunctionScopeExample());
renderCount();
renderGoalStatus();