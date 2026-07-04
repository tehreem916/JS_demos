const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoDate = document.getElementById("todoDate");
const todoPriority = document.getElementById("todoPriority");
const todoPomodoros = document.getElementById("todoPomodoros");
const todoList = document.getElementById("todoList");
const todoTemplate = document.getElementById("todoItemTemplate");
const emptyState = document.getElementById("emptyState");
const totalCount = document.getElementById("totalCount");
const doneCount = document.getElementById("doneCount");
const leftCount = document.getElementById("leftCount");
const clearCompleted = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll("[data-filter]");
const timerDisplay = document.getElementById("timerDisplay");
const timerMode = document.getElementById("timerMode");
const timerStart = document.getElementById("timerStart");
const timerPause = document.getElementById("timerPause");
const timerReset = document.getElementById("timerReset");

const today = new Date();
todoDate.value = formatDate(today);

const pomodoro = {
  workSeconds: 25 * 60,
  breakSeconds: 5 * 60,
  remainingSeconds: 25 * 60,
  mode: "work",
  intervalId: null,
  running: false
};

function createStore() {
  let tasks = [];
  let activeFilter = "all";
  let nextId = 1;

  return {
    addTask(text) {
      tasks = [...tasks, {
        id: nextId++,
        text,
        completed: false,
        date: todoDate.value || formatDate(new Date()),
        priority: todoPriority.value,
        pomodoros: Number(todoPomodoros.value) || 1
      }];
    },
    toggleTask(id) {
      tasks = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
    },
    moveTaskToNextDay(id) {
      tasks = tasks.map((task) => {
        if (task.id !== id || task.completed) return task;

        return {
          ...task,
          date: formatDate(addDays(parseDate(task.date), 1))
        };
      });
    },
    removeTask(id) {
      tasks = tasks.filter((task) => task.id !== id);
    },
    clearCompleted() {
      tasks = tasks.filter((task) => !task.completed);
    },
    setFilter(filter) {
      activeFilter = filter;
    },
    getFilter() {
      return activeFilter;
    },
    getTasks() {
      return tasks;
    }
  };
}

const store = createStore();

// Hoisting example: this function can be used before its declaration because function declarations are hoisted.
updateStats();

function getVisibleTasks() {
  const tasks = store.getTasks();

  if (store.getFilter() === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (store.getFilter() === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function parseDate(dateString) {
  return new Date(`${dateString}T00:00:00`);
}

function addDays(date, amount) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + amount);
  return nextDate;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function prettyDate(dateString) {
  const date = parseDate(dateString);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

function updateStats() {
  const tasks = store.getTasks();
  const completedTotal = tasks.filter((task) => task.completed).length;

  totalCount.textContent = tasks.length;
  doneCount.textContent = completedTotal;
  leftCount.textContent = tasks.length - completedTotal;
  emptyState.style.display = tasks.length === 0 ? "block" : "none";
}

function renderTasks() {
  todoList.innerHTML = "";

  const visibleTasks = getVisibleTasks();
  const groupedTasks = visibleTasks.reduce((groups, task) => {
    if (!groups[task.date]) {
      groups[task.date] = [];
    }

    groups[task.date].push(task);
    return groups;
  }, {});

  const sortedDates = Object.keys(groupedTasks).sort();

  sortedDates.forEach((date) => {
    const sectionTitle = document.createElement("li");
    sectionTitle.className = "date-group";
    sectionTitle.textContent = prettyDate(date);
    todoList.appendChild(sectionTitle);

    groupedTasks[date].forEach((task) => {
      // DOM manipulation: create each task element dynamically from a template.
      const item = todoTemplate.content.firstElementChild.cloneNode(true);
      item.dataset.id = task.id;
      item.classList.toggle("done", task.completed);
      item.querySelector(".task-text").textContent = task.text;
      item.querySelector(".task-date").textContent = prettyDate(task.date);
      const priorityBadge = item.querySelector(".priority-badge");
      priorityBadge.textContent = task.priority;
      priorityBadge.className = `priority-badge ${task.priority}`;
      const pomodoroBadge = item.querySelector(".pomodoro-badge");
      pomodoroBadge.textContent = `${task.pomodoros} pomodoro${task.pomodoros === 1 ? "" : "s"}`;
      pomodoroBadge.className = "pomodoro-badge";
      item.querySelector(".toggle-btn").textContent = task.completed ? "✓" : "○";
      item.querySelector(".move-btn").disabled = task.completed;
      item.querySelector(".move-btn").title = task.completed ? "Completed tasks stay on this day" : "Move to next day";
      todoList.appendChild(item);
    });
  });

  updateStats();
}

function setActiveFilter(filter) {
  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) {
    todoInput.focus();
    return;
  }

  store.addTask(text);
  todoInput.value = "";
  todoDate.value = formatDate(new Date());
  todoPriority.value = "medium";
  todoPomodoros.value = "1";
  renderTasks();
  todoInput.focus();
});

// Event delegation: one listener handles clicks for all current and future list buttons.
todoList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const item = event.target.closest(".todo-item");
  if (!item) return;

  const taskId = Number(item.dataset.id);

  if (button.classList.contains("toggle-btn")) {
    store.toggleTask(taskId);
    renderTasks();
  }

  if (button.classList.contains("move-btn")) {
    store.moveTaskToNextDay(taskId);
    renderTasks();
  }

  if (button.classList.contains("remove-btn")) {
    store.removeTask(taskId);
    renderTasks();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    store.setFilter(filter);
    setActiveFilter(filter);
    renderTasks();
  });
});

clearCompleted.addEventListener("click", () => {
  store.clearCompleted();
  renderTasks();
});

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function renderPomodoro() {
  timerDisplay.textContent = formatTime(pomodoro.remainingSeconds);
  timerMode.textContent = pomodoro.mode === "work" ? "Work" : "Break";
}

function stopPomodoroTimer() {
  if (pomodoro.intervalId) {
    clearInterval(pomodoro.intervalId);
    pomodoro.intervalId = null;
  }

  pomodoro.running = false;
}

function switchPomodoroMode() {
  pomodoro.mode = pomodoro.mode === "work" ? "break" : "work";
  pomodoro.remainingSeconds = pomodoro.mode === "work" ? pomodoro.workSeconds : pomodoro.breakSeconds;
  renderPomodoro();
}

function startPomodoroTimer() {
  if (pomodoro.running) {
    return;
  }

  pomodoro.running = true;
  pomodoro.intervalId = setInterval(() => {
    if (pomodoro.remainingSeconds > 0) {
      pomodoro.remainingSeconds -= 1;
      renderPomodoro();
      return;
    }

    switchPomodoroMode();
  }, 1000);
}

timerStart.addEventListener("click", startPomodoroTimer);
timerPause.addEventListener("click", stopPomodoroTimer);
timerReset.addEventListener("click", () => {
  stopPomodoroTimer();
  pomodoro.mode = "work";
  pomodoro.remainingSeconds = pomodoro.workSeconds;
  renderPomodoro();
});

// Function scope example: `var` is visible throughout the whole function.
function createMessage() {
  if (true) {
    var statusMessage = "Tasks stay in memory until the page is refreshed.";
  }

  return statusMessage;
}

store.addTask("Try the filters");
store.addTask("Mark a task complete");
renderTasks();
renderPomodoro();
