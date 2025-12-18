let tasks = Storage.getTasks();

const taskInput = document.getElementById("taskInput");
const reminderTime = document.getElementById("reminderTime");
const taskList = document.getElementById("taskList");

document.getElementById("addBtn").onclick = addTask;
document.getElementById("weeklyBtn").onclick = showWeeklyMissed;

function addTask() {
  if (!taskInput.value.trim()) return alert("Enter task");

  const task = {
    text: taskInput.value,
    createdAt: new Date().toISOString(),
    done: false,
    reminder: reminderTime.value || null,
  };

  tasks.push(task);
  Storage.saveTasks(tasks);
  taskInput.value = "";
  render();
  if (task.reminder) scheduleNotification(task);
}
function render() {
  taskList.innerHTML = "";

  tasks.forEach((t, i) => {
    // SAFETY CHECK: skip invalid tasks
    if (!t.text) return;

    const li = document.createElement("li");

    li.innerHTML = `
  <span class="task-text">${t.text}</span>
  <div>
    <button onclick="toggleDone(${i})">${t.done ? "Undo" : "Done"}</button>
    <button onclick="deleteTask(${i})" style="background:#e53935;">Delete</button>
  </div>
`;
    if (t.done) {
      li.querySelector(".task-text").classList.add("done");
    }

    taskList.appendChild(li);
  });

  updateStats();
}

function toggleDone(i) {
  tasks[i].done = !tasks[i].done;
  Storage.saveTasks(tasks);
  render();
}

// ---------- STATISTICS ----------
function updateStats() {
  const now = new Date();
  const today = now.toDateString();
  const yesterday = new Date(now.setDate(now.getDate() - 1)).toDateString();

  let todayDone = 0;
  let yesterdayMissed = 0;

  tasks.forEach((t) => {
    const date = new Date(t.createdAt).toDateString();
    if (date === today && t.done) todayDone++;
    if (date === yesterday && !t.done) yesterdayMissed++;
  });

  document.getElementById("todayDone").innerText = todayDone;
  document.getElementById("yesterdayMissed").innerText = yesterdayMissed;
}

function showWeeklyMissed() {
  const list = document.getElementById("weeklyMissedList");
  list.innerHTML = "";
  document.getElementById("weeklyMissedBox").classList.remove("hidden");

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);

  tasks
    .filter((t) => new Date(t.createdAt) >= weekStart && !t.done)
    .forEach((t) => {
      const li = document.createElement("li");
      li.innerText = t.text;
      list.appendChild(li);
    });
}

// ---------- NOTIFICATIONS ----------
function scheduleNotification(task) {
  if (!("Notification" in window)) return;
  Notification.requestPermission();

  const [h, m] = task.reminder.split(":");
  const notifyTime = new Date();
  notifyTime.setHours(h, m, 0, 0);

  const delay = notifyTime - new Date();
  if (delay > 0) {
    setTimeout(() => {
      new Notification("⏰ KaryaSakhi Reminder", {
        body: task.text,
      });
    }, delay);
  }
}

render();
