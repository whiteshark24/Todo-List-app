"use strict"

// GET HTML ELEMENT
const taskForm = document.getElementById("taskForm")
const taskInput = document.getElementById("taskInput")
const prioritySelect = document.getElementById("prioritySelect")
const dueDateInput = document.getElementById("dueDateInput")
const taskList = document.getElementById("taskList")
const emptyStat = document.getElementById("emptyStat")
const completedCount = document.getElementById("completedCount")
const pendingCount = document.getElementById("pendingCount")
const highPriorityCount = document.getElementById("highPriorityCount")
const progressBar = document.getElementById("progressBar")
const progressText = document.getElementById("progressText")
const taskTotal = document.getElementById("taskTotal")
const clearCompletedBtn = document.getElementById("clearCompletedBtn")
const filterButtons = document.querySelectorAll(".filter-btn")
const themeBtn = document.getElementById("themeBtn")
const settingBtn = document.getElementById("settingBtn")

// APPLICATION DATA
let tasks = loadTasks()
let currentFilter = "all"

// LOAD SAVED TASKS

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("tasks")
        console.log(savedTasks)

        if (!savedTasks) {
            return []
        }

        const parsedTasks = JSON.parse(savedTasks)

        if (!Array.isArray(parsedTasks)) {
            return []
        }

        return parsedTasks
            // .filter(task => task && typeof task.id === "string" && ["low", "medium", "high"].includes(task.priority))
    } catch (error) {
        console.error("Could not load saved tasks:", error)
        return []
    }
}

// SAVE TASKS
function saveTasks() {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks))
        console.log(localStorage.setItem("tasks", JSON.stringify(tasks)))
    } catch (error) {
        console.error("Could not save tasks:", error)
        alert("Your browser could not save the tasks.")
    }
}

// CREATE NEW TASK
function addTask(event) {
    event.preventDefault()

    const text = taskInput.value.trim()
    const priority = prioritySelect.value
    const dueDate = dueDateInput.value

    if (dueDate && new Date(dueDate) < new Date()) {
        alert("Due date can not be in the past.")
        return
    }

    if (text === "") {
        alert("Please enter a task.")
        taskInput.focus()
        return
    }

    const task = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(16).slice(2),
        text: text,
        priority: priority,
        dueDate: dueDate,
        completed: false,
        createdAt: new Date().toISOString()
    }

    tasks.unshift(task)

    saveTasks()

    taskForm.reset()
    prioritySelect.value = "Medium"

    renderTasks()
    taskInput.focus()
}

// FORMAT DUE DATE
function formatDueDate(dateValue) {
    if (!dateValue) {
        return "No due date"
    }

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
        return "Invalid date"
    }

    return date.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    })
}

// CHECK WEATHER TASK IS OVERDUE
function isOverDue(task) {
    if (!task.dueDate || task.completed) {
        return false
    }

    const due = new Date(task.dueDate)
    return !
        Number.isNaN(due.getTime()) && due < new Date()
}

// CREATE TASK ELEMENT
function createTaskElement(task) {
    const item = document.createElement("article")
    item.className = "task-item"

    if (task.completed) {
        item.classList.add("completed-task")
    }

    item.classList.add("priority-" + task.priority.toLowerCase())

    // Checkbox

    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    checkbox.className = "task-checkbox"
    checkbox.checked = task.completed
    checkbox.setAttribute("aria-label", "Mark task: " + task.text + " as completed")

    checkbox.addEventListener("change", () => {
        toggleTask(task.id)
    })

    // Task information
    const details = document.createElement("div")
    details.className = "task-details"

    const name = document.createElement("p")
    name.className = "task-name"
    name.textContent = task.text

    const meta = document.createElement("div")
    meta.className = "task-meta"

    const date = document.createElement("span")
    date.textContent = "" + formatDueDate(task.dueDate)

    if (isOverDue(task)) {
        date.textContent += "-Overdue"
        date.style.color = "#dc3545"
        date.style.fontWeight = "bold"
    }

    meta.appendChild(date)
    details.appendChild(name)
    details.appendChild(meta)

    // Priority badge
    const badge = document.createElement("span")
    badge.className = "priority-badge badge-" + task.priority.toLowerCase()
    badge.textContent = task.priority

    // Delete Button
    const deleteButton = document.createElement("button")
    deleteButton.className = "delete-btn"
    deleteButton.textContent = "🗑️"
    deleteButton.title = "Delete task"
    deleteButton.setAttribute("aria-label", "Delete task: " + task.text)

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id)
    })

    item.appendChild(checkbox)
    item.appendChild(details)
    item.appendChild(badge)
    item.appendChild(deleteButton)

    return item
}

// FILTER LOGIC
function getFilteredTasks(filter) {
    switch (filter) {
        case "pending":
            return tasks.filter(task => !task.completed)
        case "completed":
            return tasks.filter(task => task.completed)
        case "high":
            return tasks.filter(task => task.priority === "High")
        default:
            return tasks
    }
}

// DISPLAY TASKS
function renderTasks() {
    taskList.innerHTML = ""

    const filteredTasks = getFilteredTasks(currentFilter)

    filteredTasks.forEach((task) => {
        taskList.appendChild(createTaskElement(task))
    })

    // emptyStat.textContent = currentFilter === "completed" ?
    //     "No completed tasks." :
    //     currentFilter === "pending" ?
    //     "No pending tasks." :
    //     "No tasks available.";

    emptyStat.style.display = filteredTasks.length === 0 ? "block" : "none"

    updateStatistics()
        //createTaskElement()
}

// COMPLETE OR INCOMPLETE A TASK
function toggleTask(id) {
    const task = tasks.find(task => task.id === id)

    if (!task) {
        return
    }

    task.completed = !task.completed

    saveTasks()
    renderTasks()
}

// DELETE A TASK
function deleteTask(id) {
    const confirmed = confirm("Are you sure you want to delete this task?")

    if (!confirmed) {
        return
    }

    tasks = tasks.filter(task => task.id !== id)

    saveTasks()
    renderTasks()
}

// FILTER TASKS
function filterTasks(filter) {
    currentFilter = filter

    filterButtons.forEach((button) => {
        button.classList.toggle("active", button.dataset.filter === filter)
    })

    renderTasks()
}

// UPDATE STATISTICS
function updateStatistics() {
    const total = tasks.length

    const completed = tasks.filter(task => task.completed).length

    const pending = total - completed

    const highPriority = tasks.filter(task => task.priority === "high" && !task.completed).length

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100)

    completedCount.textContent = completed
    pendingCount.textContent = pending
    highPriorityCount.textContent = highPriority

    progressText.textContent = percentage + "%"
    progressBar.style.width = percentage + "%"

    taskTotal.textContent = total + (total === 1 ? " task" : " tasks")

    clearCompletedBtn.disabled = completed === 0
}

// REMOVE COMPLETED TASK
function clearCompletedTasks() {
    const completed = tasks.filter(task => task.completed)

    if (completed.length === 0) {
        return
    }

    const confirmed = confirm(`Are you sure you want to delete all ${completed.length} completed task(s)?`)

    if (!confirmed) {
        return
    }

    tasks = tasks.filter(task => task.completed)

    saveTasks()
    renderTasks()
}

// THEME SWITCHING
function toggleTheme() {
    document.body.classList.toggle("dark")

    const darkMode = document.body.classList.contains("dark")

    localStorage.setItem("darkMode", darkMode ? "enabled" : "disabled")

    themeBtn.textContent = darkMode ? "☾" : "☀️"
}

// LOAD THEME PREFERENCE
function loadTheme() {
    const savedTheme = localStorage.getItem("darkMode")

    if (savedTheme === "enabled") {
        document.body.classList.add("dark")
        themeBtn.textContent = "☾"
    }
}

// SETTINGS BUTTON
function openSettings() {
    alert("TaskFlow Settings\n\n" + "Your tasks are saved automatically in your browser.\n" + "Use the theme button to switch between light and dark mode.")
}

// EVENT LISTENERS
taskForm.addEventListener("submit", addTask)
clearCompletedBtn.addEventListener("click", clearCompletedTasks)
themeBtn.addEventListener("click", toggleTheme)
settingBtn.addEventListener("click", openSettings)
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterTasks(button.dataset.filter)
    })
})

// START APPLICATION
loadTheme()
renderTasks()