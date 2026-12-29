const themeToggle = document.getElementById("themeBtn");
const themeImage = document.getElementById("themeImage");
const htmlElement = document.documentElement;
themeToggle.addEventListener("click", () => {
  const currentTheme = htmlElement.getAttribute("data-theme");
  if (currentTheme === "light") {
    themeImage.src =
      "https://cdn-icons-png.flaticon.com/128/10480/10480655.png";
    htmlElement.setAttribute("data-theme", "dark");
    themeToggle.setAttribute("aria-label", "Switch to light theme");
  } else {
    htmlElement.setAttribute("data-theme", "light");
    themeImage.src = "https://cdn-icons-png.flaticon.com/128/7549/7549325.png";
    themeToggle.setAttribute("aria-label", "Switch to dark theme");
  }
});

const STORAGE_KEY = "todo-app:tasks";

function loadTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch (error) {
    return [];
  }
}

let toDoList = loadTasks();
let currentFilter = "all";

function renderTasks() {
  const tasksContainer = document.getElementById("Tasks");
  tasksContainer.innerHTML = "";

  toDoList.forEach((taskItem, index) => {
    if (currentFilter === "active" && taskItem.completed) return;
    if (currentFilter === "completed" && !taskItem.completed) return;

    const taskDiv = document.createElement("div");
    taskDiv.className = "task";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = taskItem.completed;
    checkbox.setAttribute(
      "aria-label",
      `Mark "${taskItem.text}" as ${taskItem.completed ? "not done" : "done"}`
    );

    checkbox.addEventListener("change", () => {
      toDoList[index].completed = checkbox.checked;
      saveData();
      renderTasks();
    });

    const p = document.createElement("p");
    p.textContent = taskItem.text;
    if (taskItem.completed) {
      p.style.textDecoration = "line-through";
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.setAttribute("aria-label", `Delete "${taskItem.text}"`);

    const delImg = document.createElement("img");
    delImg.src = "https://cdn-icons-png.flaticon.com/128/9790/9790368.png";
    delImg.alt = "";
    delImg.draggable = false;
    deleteButton.appendChild(delImg);

    deleteButton.addEventListener("click", () => {
      toDoList.splice(index, 1);
      saveData();
      renderTasks();
    });

    taskDiv.append(checkbox, p, deleteButton);
    tasksContainer.appendChild(taskDiv);
  });

  countTask();
}

document.getElementById("addBtn").addEventListener("click", addTask);

function addTask() {
  const input = document.getElementById("task");
  const text = input.value.trim();
  if (text === "") return;

  toDoList.push({ text, completed: false });
  saveData();
  renderTasks();
  input.value = "";
}

document.getElementById("task").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

const statusMessage = document.getElementById("status");

function showStatus(message) {
  statusMessage.textContent = message;
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toDoList));
    showStatus("");
  } catch (error) {
    showStatus("Could not save tasks. They will be lost when you leave the page.");
  }
}

const completedTask = document.getElementById("completedTask");
completedTask.addEventListener("click", () => {
  currentFilter = "completed";
  updateFilterUI(completedTask);
});

const activeTask = document.getElementById("activeTask");
activeTask.addEventListener("click", () => {
  currentFilter = "active";
  updateFilterUI(activeTask);
});

const allTask = document.getElementById("allTask");
allTask.addEventListener("click", () => {
  currentFilter = "all";
  updateFilterUI(allTask);
});

function updateFilterUI(selectedButton) {
  const filterButtons = document.querySelectorAll(".list span");
  filterButtons.forEach((btn) => {
    btn.classList.remove("selected");
    btn.setAttribute("aria-pressed", "false");
  });
  selectedButton.classList.add("selected");
  selectedButton.setAttribute("aria-pressed", "true");
  renderTasks();
}

[allTask, activeTask, completedTask].forEach((filterButton) => {
  filterButton.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      filterButton.click();
    }
  });
});

function countTask() {
  const activeCount = toDoList.filter((task) => !task.completed).length;
  document.getElementById("totalTask").textContent =
    activeCount + " Items Left";
}

// Initial Run
renderTasks();
