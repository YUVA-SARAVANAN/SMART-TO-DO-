const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

let tasks = [];

// Frontend + Backend in ONE file
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Smart To-Do</title>
  <style>
    body {
      font-family: Arial;
      background: #f4f4f4;
      padding: 30px;
    }
    h1 {
      color: #ff1493;
    }
    input {
      padding: 10px;
      width: 200px;
    }
    button {
      padding: 10px;
      margin-left: 5px;
      cursor: pointer;
    }
    li {
      margin: 10px 0;
    }
  </style>
</head>
<body>

  <h1>Smart To-Do</h1>

  <input id="taskInput" placeholder="Enter task" />
  <button onclick="addTask()">Add</button>

  <ul id="taskList"></ul>

  <script>
    async function loadTasks() {
      const res = await fetch("/tasks");
      const tasks = await res.json();
      const list = document.getElementById("taskList");
      list.innerHTML = "";

      tasks.forEach(t => {
        const li = document.createElement("li");
        li.innerHTML = \`
          <input type="checkbox" \${t.done ? "checked" : ""} 
            onchange="toggleTask(\${t.id}, this.checked)">
          \${t.text}
          <button onclick="deleteTask(\${t.id})">Delete</button>
        \`;
        list.appendChild(li);
      });
    }

    async function addTask() {
      const input = document.getElementById("taskInput");
      if (!input.value) return;

      await fetch("/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input.value })
      });

      input.value = "";
      loadTasks();
    }

    async function toggleTask(id, done) {
      await fetch("/tasks/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done })
      });
      loadTasks();
    }

    async function deleteTask(id) {
      await fetch("/tasks/" + id, { method: "DELETE" });
      loadTasks();
    }

    loadTasks();
  </script>

</body>
</html>
`);
});

// APIs
app.get("/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/tasks", (req, res) => {
  tasks.push({
    id: Date.now(),
    text: req.body.text,
    done: false
  });
  res.sendStatus(200);
});

app.put("/tasks/:id", (req, res) => {
  const task = tasks.find(t => t.id == req.params.id);
  if (task) task.done = req.body.done;
  res.sendStatus(200);
});

app.delete("/tasks/:id", (req, res) => {
  tasks = tasks.filter(t => t.id != req.params.id);
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log("Smart To-Do running at http://localhost:" + PORT);
});
