const API_URL = window.location.href.replace(/\/$/, "");

// ==========================================
// State
// ==========================================
let tasks = [];
let allTasks = [];
let currentFilter = "All";
let currentSort = "newest";
let searchQuery = "";
let editingTaskId = null;

// Category colors for sidebar dots
const CATEGORY_COLORS = {
    Work: "#2563EB",
    Personal: "#7C3AED",
    Health: "#059669",
    Finance: "#D97706",
    Education: "#4338CA",
    Shopping: "#DB2777",
    Other: "#6B7280",
};

// ==========================================
// DOM Elements
// ==========================================
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const searchInput = document.getElementById("searchInput");
const taskModal = document.getElementById("taskModal");
const deleteModal = document.getElementById("deleteModal");
const taskForm = document.getElementById("taskForm");
const modalTitle = document.getElementById("modalTitle");
const modalSubmit = document.getElementById("modalSubmit");
const titleError = document.getElementById("titleError");
const toastContainer = document.getElementById("toastContainer");
const sortMenu = document.getElementById("sortMenu");
const pageTitle = document.getElementById("pageTitle");
const categoryNav = document.getElementById("categoryNav");
const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");
const progressSection = document.getElementById("progressSection");

const statTotal = document.getElementById("statTotal");
const statPending = document.getElementById("statPending");
const statCompleted = document.getElementById("statCompleted");
const statOverdue = document.getElementById("statOverdue");

// ==========================================
// API Functions
// ==========================================
async function fetchTasks() {
    const params = new URLSearchParams();
    if (currentFilter !== "All") params.set("status", currentFilter);
    if (searchQuery) params.set("search", searchQuery);
    const url = `${API_URL}/tasks` + (params.toString() ? `?${params}` : "");
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Failed to fetch tasks");
    return resp.json();
}

async function fetchAllTasks() {
    const resp = await fetch(`${API_URL}/tasks`);
    if (!resp.ok) throw new Error("Failed to fetch tasks");
    return resp.json();
}

async function createTask(data) {
    const resp = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    const result = await resp.json();
    if (!resp.ok) throw new Error(result.errors ? result.errors.join(", ") : "Failed to create task");
    return result;
}

async function updateTask(id, data) {
    const resp = await fetch(`${API_URL}/tasks/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    const result = await resp.json();
    if (!resp.ok) throw new Error(result.errors ? result.errors.join(", ") : "Failed to update task");
    return result;
}

async function toggleComplete(id) {
    const resp = await fetch(`${API_URL}/tasks/${id}/complete`, { method: "POST" });
    if (!resp.ok) throw new Error("Failed to toggle task");
    return resp.json();
}

async function deleteTaskApi(id) {
    const resp = await fetch(`${API_URL}/tasks/${id}/delete`, { method: "POST" });
    if (!resp.ok) throw new Error("Failed to delete task");
    return resp.json();
}

// ==========================================
// Rendering
// ==========================================
function formatDate(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function renderTasks() {
    let display = [...tasks];

    const priorityOrder = { High: 0, Medium: 1, Low: 2 };
    switch (currentSort) {
        case "newest": display.sort((a, b) => b.id - a.id); break;
        case "oldest": display.sort((a, b) => a.id - b.id); break;
        case "due-asc": display.sort((a, b) => (a.due_date || "9999") > (b.due_date || "9999") ? 1 : -1); break;
        case "due-desc": display.sort((a, b) => (b.due_date || "0000") > (a.due_date || "0000") ? 1 : -1); break;
        case "priority": display.sort((a, b) => (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2)); break;
    }

    taskList.innerHTML = "";
    loadingState.style.display = "none";

    if (display.length === 0) {
        emptyState.style.display = "block";
        return;
    }
    emptyState.style.display = "none";

    display.forEach((task, i) => {
        const card = document.createElement("div");
        card.className = "task-card";
        card.style.animationDelay = `${i * 0.05}s`;
        if (task.status === "Completed") card.classList.add("completed");
        if (task.is_overdue) card.classList.add("overdue");

        const dueBadge = task.due_date
            ? `<span class="task-tag tag-due ${task.is_overdue ? "overdue" : ""}">${formatDate(task.due_date)}</span>`
            : "";

        const categoryBadge = task.category
            ? `<span class="task-tag tag-category cat-${escapeHtml(task.category)}">${escapeHtml(task.category)}</span>`
            : "";

        card.innerHTML = `
            <button class="task-check" data-id="${task.id}" title="${task.status === 'Completed' ? 'Mark as pending' : 'Mark as completed'}">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
            <div class="task-body">
                <div class="task-title">${escapeHtml(task.title)}</div>
                ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ""}
                <div class="task-meta">
                    <span class="task-tag tag-priority-${task.priority}">${task.priority}</span>
                    ${categoryBadge}
                    ${dueBadge}
                </div>
            </div>
            <div class="task-actions">
                <button class="action-btn edit" data-id="${task.id}" title="Edit task">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="action-btn delete" data-id="${task.id}" data-title="${escapeHtml(task.title)}" title="Delete task">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
            </div>
        `;
        taskList.appendChild(card);
    });
}

function updateStats(all) {
    const total = all.length;
    const completed = all.filter((t) => t.status === "Completed").length;
    const pending = all.filter((t) => t.status === "Pending").length;
    const overdue = all.filter((t) => t.is_overdue).length;

    animateNumber(statTotal, total);
    animateNumber(statPending, pending);
    animateNumber(statCompleted, completed);
    animateNumber(statOverdue, overdue);

    // Sidebar badges
    document.getElementById("badgeAll").textContent = total;
    document.getElementById("badgePending").textContent = pending;
    document.getElementById("badgeCompleted").textContent = completed;

    // Progress bar
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    progressFill.style.width = percent + "%";
    progressPercent.textContent = percent + "%";
    progressSection.style.display = total > 0 ? "block" : "none";

    // Category nav
    renderCategoryNav(all);
}

function animateNumber(el, target) {
    const current = parseInt(el.textContent) || 0;
    if (current === target) return;

    const duration = 400;
    const start = performance.now();

    function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(current + (target - current) * eased);
        if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

function renderCategoryNav(all) {
    const counts = {};
    all.forEach((t) => {
        if (t.category) {
            counts[t.category] = (counts[t.category] || 0) + 1;
        }
    });

    categoryNav.innerHTML = "";
    Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .forEach(([cat, count]) => {
            const btn = document.createElement("button");
            btn.className = "cat-item";
            btn.innerHTML = `
                <span class="cat-dot" style="background:${CATEGORY_COLORS[cat] || '#6B7280'}"></span>
                <span>${escapeHtml(cat)}</span>
                <span class="nav-badge">${count}</span>
            `;
            btn.addEventListener("click", () => {
                searchInput.value = cat;
                searchQuery = cat;
                loadTasks();
            });
            categoryNav.appendChild(btn);
        });
}

// ==========================================
// Load & Refresh
// ==========================================
async function loadTasks() {
    try {
        const [filtered, all] = await Promise.all([fetchTasks(), fetchAllTasks()]);
        tasks = filtered;
        allTasks = all;
        renderTasks();
        updateStats(all);
    } catch (err) {
        showToast("Failed to load tasks. Is the backend running?", "error");
        loadingState.style.display = "none";
        emptyState.style.display = "block";
    }
}

// ==========================================
// Toast Notifications
// ==========================================
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    const icon =
        type === "success"
            ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
            : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    toast.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(40px) scale(0.95)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// Modal Handling
// ==========================================
function openTaskModal(task = null) {
    editingTaskId = task ? task.id : null;
    modalTitle.textContent = task ? "Edit Task" : "Add New Task";
    modalSubmit.textContent = task ? "Save Changes" : "Create Task";

    document.getElementById("taskTitle").value = task ? task.title : "";
    document.getElementById("taskDescription").value = task ? task.description : "";
    document.getElementById("taskDueDate").value = task ? task.due_date || "" : "";
    document.getElementById("taskPriority").value = task ? task.priority : "Medium";
    document.getElementById("taskCategory").value = task ? task.category || "" : "";
    titleError.textContent = "";

    taskModal.classList.add("open");
    setTimeout(() => document.getElementById("taskTitle").focus(), 150);
}

function closeTaskModal() {
    taskModal.classList.remove("open");
    editingTaskId = null;
}

let deleteTargetId = null;

function openDeleteModal(id, title) {
    deleteTargetId = id;
    document.getElementById("deleteTaskName").textContent = title;
    deleteModal.classList.add("open");
}

function closeDeleteModal() {
    deleteModal.classList.remove("open");
    deleteTargetId = null;
}

// ==========================================
// Event Listeners
// ==========================================

// Add Task
document.getElementById("addTaskBtn").addEventListener("click", () => openTaskModal());

// Modal close
document.getElementById("modalClose").addEventListener("click", closeTaskModal);
document.getElementById("modalCancel").addEventListener("click", closeTaskModal);
taskModal.addEventListener("click", (e) => { if (e.target === taskModal) closeTaskModal(); });

// Delete modal
document.getElementById("deleteCancelBtn").addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", (e) => { if (e.target === deleteModal) closeDeleteModal(); });

document.getElementById("deleteConfirmBtn").addEventListener("click", async () => {
    if (!deleteTargetId) return;
    try {
        await deleteTaskApi(deleteTargetId);
        showToast("Task deleted successfully");
        closeDeleteModal();
        await loadTasks();
    } catch (err) {
        showToast(err.message, "error");
    }
});

// Form submit
taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("taskTitle").value.trim();
    if (!title) {
        titleError.textContent = "Title is required.";
        document.getElementById("taskTitle").focus();
        return;
    }
    titleError.textContent = "";

    const data = {
        title,
        description: document.getElementById("taskDescription").value.trim(),
        due_date: document.getElementById("taskDueDate").value || null,
        priority: document.getElementById("taskPriority").value,
        category: document.getElementById("taskCategory").value,
    };

    try {
        if (editingTaskId) {
            await updateTask(editingTaskId, data);
            showToast("Task updated successfully");
        } else {
            await createTask(data);
            showToast("Task created successfully");
        }
        closeTaskModal();
        await loadTasks();
    } catch (err) {
        showToast(err.message, "error");
    }
});

// Task list click delegation
taskList.addEventListener("click", async (e) => {
    const checkBtn = e.target.closest(".task-check");
    if (checkBtn) {
        try {
            await toggleComplete(checkBtn.dataset.id);
            await loadTasks();
        } catch (err) {
            showToast(err.message, "error");
        }
        return;
    }

    const editBtn = e.target.closest(".action-btn.edit");
    if (editBtn) {
        const id = parseInt(editBtn.dataset.id);
        const task = tasks.find((t) => t.id === id);
        if (task) openTaskModal(task);
        return;
    }

    const deleteBtn = e.target.closest(".action-btn.delete");
    if (deleteBtn) {
        openDeleteModal(deleteBtn.dataset.id, deleteBtn.dataset.title);
    }
});

// Sidebar navigation
document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        pageTitle.textContent = btn.dataset.filter === "All" ? "All Tasks" : btn.dataset.filter + " Tasks";
        loadTasks();
        document.getElementById("sidebar").classList.remove("open");
    });
});

// Search with debounce
let searchTimeout;
searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        searchQuery = searchInput.value.trim();
        loadTasks();
    }, 300);
});

// Keyboard shortcut: / to focus search
document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchInput.focus();
    }
    if (e.key === "Escape") {
        closeTaskModal();
        closeDeleteModal();
        if (document.activeElement === searchInput) {
            searchInput.blur();
            searchInput.value = "";
            searchQuery = "";
            loadTasks();
        }
    }
    if (e.key === "n" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        openTaskModal();
    }
});

// Sort
document.getElementById("sortBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    sortMenu.classList.toggle("open");
});

document.querySelectorAll(".sort-option").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".sort-option").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentSort = btn.dataset.sort;
        sortMenu.classList.remove("open");
        renderTasks();
    });
});

document.addEventListener("click", () => sortMenu.classList.remove("open"));

// Sidebar mobile
document.getElementById("menuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
});
document.getElementById("sidebarClose").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
});
document.getElementById("sidebarOverlay").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
});

// Dark mode
document.getElementById("themeToggle").addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const newTheme = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    showToast(isDark ? "Light mode activated" : "Dark mode activated");
});

const savedTheme = localStorage.getItem("theme");
if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

// ==========================================
// Initialize
// ==========================================
loadTasks();
