// script.js
// Single-file JS untuk seluruh project

const STORAGE_KEY = "iklima_tasks_v1";

// DOM Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const msg = document.getElementById("msg");
const filterSelect = document.getElementById("filterSelect");
const searchInput = document.getElementById("searchInput");
const deleteAllBtn = document.getElementById("deleteAllBtn");

const totalCount = document.getElementById("totalCount");
const doneCount = document.getElementById("doneCount");
const pendingCount = document.getElementById("pendingCount");
const progressPercent = document.getElementById("progressPercent");
const progressBarFill = document.getElementById("progressBarFill");
const themeToggle = document.getElementById("themeToggle");

// Data
let tasks = loadTasks();

// --- Utilities ---
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}

// --- Render ---
function renderTasks() {
  const filter = filterSelect.value;
  const q = searchInput.value.trim().toLowerCase();

  taskList.innerHTML = "";

  const visible = tasks.filter(t => {
    if (filter === "done" && !t.done) return false;
    if (filter === "pending" && t.done) return false;
    if (q && !t.text.toLowerCase().includes(q)) return false;
    return true;
  });

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "task-item";
    empty.innerHTML = `<div class="task-main"><p class="task-title" style="opacity:.6">No tasks found</p></div>`;
    taskList.appendChild(empty);
  } else {
    visible.forEach(task => {
      const li = document.createElement("li");
      li.className = "task-item" + (task.done ? " done" : "");
      li.dataset.id = task.id;

      const main = document.createElement("div");
      main.className = "task-main";
      const title = document.createElement("p");
      title.className = "task-title";
      title.textContent = task.text;
      const meta = document.createElement("div");
      meta.className = "task-meta";
      meta.textContent = `Due: ${task.date || "-"}`;

      main.appendChild(title);
      main.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const toggleBtn = document.createElement("button");
      toggleBtn.className = "action-btn done";
      toggleBtn.title = task.done ? "Mark as pending" : "Mark as done";
      toggleBtn.innerHTML = task.done ? "↺" : "✓";
      toggleBtn.addEventListener("click", () => {
        toggleTask(task.id);
      });

      const delBtn = document.createElement("button");
      delBtn.className = "action-btn delete";
      delBtn.title = "Delete task";
      delBtn.innerHTML = "🗑";
      delBtn.addEventListener("click", () => {
        deleteTask(task.id);
      });

      actions.appendChild(toggleBtn);
      actions.appendChild(delBtn);

      li.appendChild(main);
      li.appendChild(actions);

      taskList.appendChild(li);
    });
  }

  updateStats();
}

// --- CRUD operations ---
function addTaskObj(text, date) {
  const newTask = {
    id: uid(),
    text,
    date,
    done: false,
    createdAt: new Date().toISOString()
  };
  tasks.unshift(newTask); // newest on top
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  tasks[idx].done = !tasks[idx].done;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function deleteAllTasks() {
  if (!confirm("Are you sure you want to delete ALL tasks? This cannot be undone.")) return;
  tasks = [];
  saveTasks();
  renderTasks();
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pending = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  totalCount.textContent = total;
  doneCount.textContent = done;
  pendingCount.textContent = pending;
  progressPercent.textContent = `${percent}%`;
  progressBarFill.style.width = `${percent}%`;
}

// --- Validation ---
function validateForm(text, date) {
  if (!text || text.trim().length === 0) {
    showMessage("Task cannot be empty", true);
    return false;
  }
  if (date) {
    const selected = new Date(date);
    const today = new Date(todayISO());
    if (selected < today) {
      showMessage("Due date cannot be in the past", true);
      return false;
    }
  }
  return true;
}

// --- Messages ---
let msgTimer = null;
function showMessage(text, isError=false) {
  clearTimeout(msgTimer);
  msg.textContent = text;
  msg.style.color = isError ? "#b91c1c" : "#374151";
  msgTimer = setTimeout(()=>{ msg.textContent = ""; }, 3500);
}

// --- Events ---
taskForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const text = taskInput.value.trim();
  const date = dateInput.value || "";
  if (!validateForm(text, date)) return;
  addTaskObj(text, date);
  taskInput.value = "";
  dateInput.value = "";
  showMessage("Task added");
});

filterSelect.addEventListener("change", renderTasks);
searchInput.addEventListener("input", renderTasks);
deleteAllBtn.addEventListener("click", deleteAllTasks);

// Optional keyboard shortcut: Enter in taskInput triggers submit (default), Ctrl+F focuses search
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key.toLowerCase() === "f") {
    e.preventDefault();
    searchInput.focus();
  }
});

// --- Theme toggle (bonus) ---
function setTheme(dark){
  if (dark) {
    document.documentElement.style.setProperty('--bg','#0f1724');
    document.documentElement.style.setProperty('--card','#0b1220');
    document.documentElement.style.setProperty('--muted','#9aa0a6');
    document.documentElement.style.setProperty('--text','#e6eef8');
    document.documentElement.style.setProperty('--glass','rgba(10,10,20,0.45)');
    themeToggle.textContent = "☀️";
  } else {
    document.documentElement.style.removeProperty('--bg');
    document.documentElement.style.removeProperty('--card');
    document.documentElement.style.removeProperty('--muted');
    document.documentElement.style.removeProperty('--text');
    document.documentElement.style.removeProperty('--glass');
    themeToggle.textContent = "🌗";
  }
}
themeToggle.addEventListener("click", () => {
  const isDark = themeToggle.textContent === "🌗";
  setTheme(isDark);
});

// On first load
(function init(){
  // set minimum for date input to today to help validation UX
  dateInput.setAttribute("min", todayISO());
  renderTasks();
})();
