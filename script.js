const addBtn = document.getElementById("addBtn");
const modal = document.querySelector(".modal");
const saveTaskBtn = document.getElementById("saveTask");
const taskTitle = document.getElementById("taskTitle");
const taskDesc = document.getElementById("taskDesc");
const columns = document.querySelectorAll(".column");
const toast = document.getElementById("toast");
const searchInput = document.getElementById("searchInput");
const themeToggle = document.getElementById("themeToggle");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editId = null;

function saveToLocal() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

function renderTasks() {
  document.querySelectorAll(".taskContainer").forEach(c => c.innerHTML = "");

  tasks.forEach(task => {
    if (task.title.toLowerCase().includes(searchInput.value.toLowerCase())) {
      const div = document.createElement("div");
      div.className = "task";
      div.draggable = true;
      div.innerHTML = `
        <h4>${task.title}</h4>
        <p>${task.desc}</p>
        <div class="actions">
          <button onclick="editTask(${task.id})">✏️</button>
          <button onclick="deleteTask(${task.id})">🗑️</button>
        </div>
      `;

      div.addEventListener("dragstart", () => {
        div.classList.add("dragging");
      });

      div.addEventListener("dragend", () => {
        div.classList.remove("dragging");
      });

      document.querySelector(`[data-status="${task.status}"] .taskContainer`).appendChild(div);
    }
  });
}

addBtn.onclick = () => {
  modal.classList.remove("hidden");
};

saveTaskBtn.onclick = () => {
  if (!taskTitle.value) return;

  if (editId) {
    tasks = tasks.map(t =>
      t.id === editId ? { ...t, title: taskTitle.value, desc: taskDesc.value } : t
    );
    showToast("Task Updated");
    editId = null;
  } else {
    tasks.push({
      id: Date.now(),
      title: taskTitle.value,
      desc: taskDesc.value,
      status: "todo"
    });
    showToast("Task Added");
  }

  saveToLocal();
  renderTasks();
  modal.classList.add("hidden");
  taskTitle.value = "";
  taskDesc.value = "";
};

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveToLocal();
  renderTasks();
  showToast("Task Deleted");
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  taskTitle.value = task.title;
  taskDesc.value = task.desc;
  editId = id;
  modal.classList.remove("hidden");
}

columns.forEach(column => {
  column.addEventListener("dragover", e => {
    e.preventDefault();
    column.classList.add("dragover");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("dragover");
  });

  column.addEventListener("drop", () => {
    const dragging = document.querySelector(".dragging");
    const id = Number(dragging.querySelector("button").getAttribute("onclick").match(/\d+/)[0]);
    tasks = tasks.map(t =>
      t.id === id ? { ...t, status: column.dataset.status } : t
    );
    saveToLocal();
    renderTasks();
  });
});

searchInput.addEventListener("input", renderTasks);

themeToggle.onclick = () => {
  document.body.classList.toggle("light");
};

renderTasks();