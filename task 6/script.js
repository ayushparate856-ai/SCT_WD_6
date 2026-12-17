
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const dateInput = document.getElementById("dateInput");

const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editingId = null;
let currentFilter = "all";

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addOrUpdateTask() {
    const name = taskInput.value.trim();

    if (!name) {
        alert("Please enter a task!");
        return;
    }

    const dueDate = dateInput.value;

    if (dueDate && Number.isNaN(new Date(dueDate).getTime())) {
        alert("Please enter a valid date and time.");
        return;
    }

    if (editingId !== null) {
        const task = tasks.find(item => item.id === editingId);

        if (task) {
            task.name = name;
            task.category = categoryInput.value;
            task.dueDate = dueDate;
        }

        editingId = null;
        saveBtn.textContent = "Add Task";
        cancelBtn.classList.add("hidden");

    } else {
        const newTask = {
            id: Date.now(),
            name: name,
            category: categoryInput.value,
            dueDate: dueDate,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    clearForm();
    renderTasks();
}

function clearForm() {
    taskInput.value = "";
    categoryInput.value = "Personal";
    dateInput.value = "";
    editingId = null;
    saveBtn.textContent = "Add Task";
    cancelBtn.classList.add("hidden");
}

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    filteredTasks.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
    });

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const details = document.createElement("div");
        details.className = "task-details";

        const name = document.createElement("div");
        name.className = "task-name";
        name.textContent = task.name;

        const meta = document.createElement("div");
        meta.className = "task-meta";

        let dueText = "No due date";

        if (task.dueDate) {
            const date = new Date(task.dueDate);
            dueText = date.toLocaleString();
        }

        meta.textContent = `${task.category} • ${dueText}`;

        details.append(name, meta);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.addEventListener("click", () => toggleComplete(task.id));

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.append(completeBtn, editBtn, deleteBtn);
        li.append(details, actions);

        taskList.appendChild(li);
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    updateSummary();
}

function toggleComplete(id) {
    const task = tasks.find(item => item.id === id);

    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    taskInput.value = task.name;
    categoryInput.value = task.category;
    dateInput.value = task.dueDate || "";

    editingId = id;
    saveBtn.textContent = "Update Task";
    cancelBtn.classList.remove("hidden");

    taskInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(item => item.id !== id);

    if (editingId === id) {
        clearForm();
    }

    saveTasks();
    renderTasks();
}

function updateSummary() {
    document.getElementById("totalCount").textContent = tasks.length;

    document.getElementById("pendingCount").textContent =
        tasks.filter(task => !task.completed).length;

    document.getElementById("completedCount").textContent =
        tasks.filter(task => task.completed).length;
}

// Filter tasks
document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".filter.active")
            ?.classList.remove("active");

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

saveBtn.addEventListener("click", addOrUpdateTask);

cancelBtn.addEventListener("click", clearForm);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addOrUpdateTask();
    }
});

// Display saved tasks when the page loads
renderTasks();
