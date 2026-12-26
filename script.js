if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js")
        .catch(function(error) {
            console.error("Service worker registration failed:", error);
        });
}
console.log("Magic is connected!");


// Calendar Functionality

const monthYear = document.getElementById("monthYear");
const calendarDates = document.getElementById("calendarDates");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const selectedDate = document.getElementById("selectedDate");

let currentDate = new Date();
let activeDate = "";

function formatDate(year, month, day) {
    return year + "-" +
        String(month + 1).padStart(2, "0") + "-" +
        String(day).padStart(2, "0");
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    calendarDates.innerHTML = "";

    for (let i = 0; i < firstDay; i++) {
        calendarDates.innerHTML += "<div></div>";
    }

    for (let day = 1; day <= totalDays; day++) {
        const dateBox = document.createElement("div");
        const dateValue = formatDate(year, month, day);

        dateBox.textContent = day;

        dateBox.addEventListener("click", function() {
            activeDate = dateValue;

            selectedDate.textContent = "Selected date: " + day + " " +
                currentDate.toLocaleDateString("en-US", {
                    month: "long"
                });

            taskDate.value = activeDate;
            filterTasks();
        });

        calendarDates.appendChild(dateBox);
    }
    updateMonthlyTracker();
    renderMonthlyGoals();
}

prevMonth.addEventListener("click", function() {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

nextMonth.addEventListener("click", function() {
    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});


// Sidebar Navigation

const navLinks = document.querySelectorAll(".sidebar nav a");
const pages = document.querySelectorAll(".page-section");

navLinks.forEach(function(link) {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        const targetId = link.getAttribute("href").substring(1);

        pages.forEach(function(page) {
            page.classList.remove("active");
            page.hidden = true;
        });

        const targetPage = document.getElementById(targetId);

        if (targetPage) {
            targetPage.hidden = false;
            targetPage.classList.add("active");
        }
    });
});
// Local Storage Functionality

function saveTasks() {

    const tasks = Array.from(taskList.children).map(function(task) {

        return {
            name: task.querySelector("span").textContent,
            date: task.dataset.date,
            completed: task.classList.contains("completed"),
            goal: task.dataset.goal === "true"
        };

    });

    localStorage.setItem("plannerTasks", JSON.stringify(tasks));
}

// Today's Tasks Functionality

const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

addTaskBtn.addEventListener("click", function() {

    const taskText = taskInput.value.trim();
    const selectedDate = taskDate.value;

    if (taskText !== "" && selectedDate !== "") {

        const newTask = document.createElement("li");
        const taskName = document.createElement("span");
        const editBtn = document.createElement("button");
        const deleteBtn = document.createElement("button");

        taskName.textContent = taskText;
        newTask.dataset.date = selectedDate;

        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");
        deleteBtn.addEventListener("click", function() {
            newTask.remove();
            updateProgress();
            saveTasks();
        });

        taskName.addEventListener("click", function() {
            newTask.classList.toggle("completed");
            updateProgress();
            saveTasks();
        });

        editBtn.addEventListener("click", function() {
            const updatedTask = prompt(
                "Edit your task:", taskName.textContent
            );

            if (updatedTask !== null && updatedTask.trim() !== "") {
                taskName.textContent = updatedTask.trim();
                updateMonthlyTracker();
                renderMonthlyGoals();
                saveTasks();
            }
        });

        newTask.appendChild(taskName);
        newTask.appendChild(editBtn);
        newTask.appendChild(deleteBtn);
        taskList.appendChild(newTask);

        taskInput.value = "";
        activeDate = selectedDate;
        filterTasks();
        saveTasks();
    }

});
function updateProgress() {
    const dailyTasks = Array.from(taskList.children)
        .filter(task => task.dataset.date === activeDate);

    const totalTasks = dailyTasks.length;
    const completedTasks = dailyTasks
        .filter(task => task.classList.contains("completed")).length;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    document.getElementById("progressText").textContent =
        "Progress: " + percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

    updateMonthlyTracker();
    renderMonthlyGoals();
}   
function filterTasks() {
    Array.from(taskList.children).forEach(function(task) {
        task.style.display =
            task.dataset.date === activeDate ? "" : "none";
    });

    updateProgress();
}
// Monthly Tracker Functionality

function updateMonthlyTracker() {

    const monthPrefix = formatDate(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
    ).slice(0, 7);

    const monthlyTasks = Array.from(taskList.children)
        .filter(task => task.dataset.date.startsWith(monthPrefix));

    const completedTasks = monthlyTasks
        .filter(task => task.classList.contains("completed"));

    const pendingTasks = monthlyTasks
        .filter(task => !task.classList.contains("completed"));

    // Monthly Progress Calculation

    const totalTasks = monthlyTasks.length;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks.length / totalTasks) * 100);

    document.getElementById("monthlyProgressText").textContent =
        percentage + "% Completed";

    document.getElementById("monthlyProgressFill").style.width =
        percentage + "%";

    // Completed Tasks

    const completedList = document.getElementById("monthlyCompletedList");

    completedList.innerHTML = "";

    completedTasks.forEach(function(task) {
        const listItem = document.createElement("li");

        listItem.textContent = task.querySelector("span").textContent;

        completedList.appendChild(listItem);
    });

    // Pending Tasks

    const pendingList = document.getElementById("monthlyPendingList");

    pendingList.innerHTML = "";

    pendingTasks.forEach(function(task) {
        const listItem = document.createElement("li");

        listItem.textContent = task.querySelector("span").textContent;

        pendingList.appendChild(listItem);
    });

}
// Monthly Goals Functionality

const goalInput = document.getElementById("goalInput");
const goalDate = document.getElementById("goalDate");
const addGoalBtn = document.getElementById("addGoalBtn");
const goalList = document.getElementById("goalList");

function renderMonthlyGoals() {
    const monthKey = formatDate(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
    ).slice(0, 7);

    goalList.innerHTML = "";

    Array.from(taskList.children)
        .filter(task =>
            task.dataset.goal === "true" &&
            task.dataset.date.startsWith(monthKey)
        )
        .forEach(function(task) {
            const newGoal = document.createElement("li");
            newGoal.textContent =
                task.querySelector("span").textContent;

            newGoal.classList.toggle(
                "completed",
                task.classList.contains("completed")
            );

            goalList.appendChild(newGoal);
        });
}

addGoalBtn.addEventListener("click", function() {
    const goalText = goalInput.value.trim();
    const date = goalDate.value;

    if (goalText === "" || date === "") return;

    taskInput.value = goalText;
    taskDate.value = date;
    addTaskBtn.click();

    const newTask = taskList.lastElementChild;
    newTask.dataset.goal = "true";
    saveTasks();

    goalInput.value = "";
    goalDate.value = "";

    renderMonthlyGoals();
});

// Load Saved Tasks

function loadTasks() {

    const savedTasks = JSON.parse(
        localStorage.getItem("plannerTasks") || "[]"
    );

    savedTasks.forEach(function(task) {

        taskInput.value = task.name;
        taskDate.value = task.date;

        addTaskBtn.click();

        const newTask = taskList.lastElementChild;

        if (task.completed) {
            newTask.classList.add("completed");
        }

        if (task.goal) {
            newTask.dataset.goal = "true";
        }

        saveTasks();
    });

    updateMonthlyTracker();
    renderMonthlyGoals();
}

// Notification Permission

const enableNotifications =
    document.getElementById("enableNotifications");

enableNotifications.addEventListener("click", async function() {

    if (!("Notification" in window)) {
        alert("Notifications are not supported in this browser.");
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
        new Notification("My Planner App 🤍", {
            body: "Your reminders are working!"
        });
    } else {
        alert("Notification permission not granted.");
    }

});
// Reminder Functionality

const reminderInput = document.getElementById("reminderInput");
const reminderTime = document.getElementById("reminderTime");
const addReminderBtn = document.getElementById("addReminderBtn");
const reminderList = document.getElementById("reminderList");

const savedReminders = JSON.parse(
    localStorage.getItem("plannerReminders") || "[]"
);
function scheduleReminder(reminderText, time) {
    const delay = new Date(time).getTime() - Date.now();

    if (delay <= 0) {
        alert("Please select a future time.");
        return;
    }

    setTimeout(function() {
        if ("Notification" in window &&
            Notification.permission === "granted") {

            new Notification("My Planner App 🤍", {
                body: reminderText
            });
        }
    }, delay);
}
addReminderBtn.addEventListener("click", function() {

    const reminderText = reminderInput.value.trim();
    const time = reminderTime.value;

    if (reminderText === "" || time === "") {
        alert("Enter a reminder and select date and time.");
        return;
    }

    const newReminder = document.createElement("li");

    newReminder.textContent =
        reminderText + " — " + new Date(time).toLocaleString();

    reminderList.appendChild(newReminder);
    scheduleReminder(reminderText, time);
    savedReminders.push({
        text: reminderText,
        time: time
    });

    localStorage.setItem(
         "plannerReminders",
          JSON.stringify(savedReminders)
    );

    reminderInput.value = "";
    reminderTime.value = "";
});

function loadReminders() {
    savedReminders.forEach(function(reminder) {
        const item = document.createElement("li");

        item.textContent = reminder.text + " — " +
            new Date(reminder.time).toLocaleString();

        reminderList.appendChild(item);

        if (new Date(reminder.time).getTime() > Date.now()) {
            scheduleReminder(reminder.text, reminder.time);
        }
    });
}
renderCalendar();
loadTasks();
loadReminders();