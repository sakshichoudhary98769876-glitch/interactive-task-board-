// Get HTML elements
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const submitBtn = document.getElementById("submitBtn");
const summary = document.getElementById("summary");

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let editingId = null;

// Save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "done") {
            return task.completed;
        }

        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<li class="empty">No tasks found!</li>';
    }

    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.className = task.completed
            ? "task completed"
            : "task";

        li.innerHTML = `
            <div class="task-content">
                <input
                    type="checkbox"
                    ${task.completed ? "checked" : ""}
                    onchange="toggleTask(${task.id})"
                >

                <span>${escapeHTML(task.text)}</span>
            </div>

            <div class="task-actions">
                <button class="edit-btn"
                    onclick="editTask(${task.id})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(li);
    });

    // Update task summary
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;

    summary.textContent =
        `Total: ${tasks.length} | Completed: ${completed} | Pending: ${pending}`;
}

// Escape special HTML characters
function escapeHTML(text) {
    return text.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add and Update tasks
submitBtn.addEventListener("click", function() {

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    if (editingId !== null) {

        const task = tasks.find(t => t.id === editingId);

        if (task) {
            task.text = text;
        }

        editingId = null;
        submitBtn.textContent = "+ Add Task";

    } else {

        tasks.push({
            id: Date.now(),
            text: text,
            completed: false
        });
    }

    saveTasks();
    displayTasks();

    taskInput.value = "";
});

// Allow Enter key to add a task
taskInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        submitBtn.click();
    }
});

// Edit task
function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    taskInput.value = task.text;

    editingId = id;

    submitBtn.textContent = "Update Task";

    taskInput.focus();
}

// Delete task
function deleteTask(id) {

    tasks = tasks.filter(t => t.id !== id);

    if (editingId === id) {
        editingId = null;
        taskInput.value = "";
        submitBtn.textContent = "+ Add Task";
    }

    saveTasks();
    displayTasks();
}

// Complete or Incomplete task
function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

// Filter tasks
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.filter;

        document.querySelectorAll(".filter-btn")
            .forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        displayTasks();
    });
});

// Display saved tasks when page loads
displayTasks();