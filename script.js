
let tasks = JSON.parse(localStorage.getItem("dashboard_tasks")) || [
    { id: 1, text: "HTML & CSS Portfolio Design", column: "inbox", project: "Web Project", color: "#3b82f6", user: "D", status: "todo" },
    { id: 2, text: "JavaScript Practice Exercises", column: "inbox", project: "Web Project", color: "#f97316", user: "A", status: "todo" },
    { id: 3, text: "College Assignment Submission", column: "today", project: "College Work", color: "#10b981", user: "R", status: "todo" }
];

let activeFilter = { type: 'all', value: null };


function saveAndRender() {
    localStorage.setItem("dashboard_tasks", JSON.stringify(tasks));
    renderTasks();
}


function renderTasks() {
    const inboxList = document.getElementById("inboxList");
    const todayList = document.getElementById("todayList");
    const totalCount = document.getElementById("totalCount");

    inboxList.innerHTML = "";
    todayList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (activeFilter.type === 'project') {
            return task.project === activeFilter.value;
        } else if (activeFilter.type === 'created') {
            return task.user === "D";
        } else if (activeFilter.type === 'notifications') {
            return task.color === "#ef4444"; // Red tasks as notifications
        } else if (activeFilter.type === 'shared') {
            return task.project === "College Work";
        }
        return true;
    });
        filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = `task-card ${task.completed ? 'completed' : ''}`;
        card.style.borderLeftColor = task.color;

        card.innerHTML = `
            <div class="task-left">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
                <div class="task-info">
                    <h4>${task.text}</h4>
                    <div class="task-meta">
                        <span class="task-tag"><i class="fa-solid fa-folder"></i> ${task.project}</span>
                    </div>
                </div>
            </div>
            <div class="task-actions">
                <div class="user-circle" style="background-color: ${task.color};" title="Assigned">${task.user}</div>
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;

        if (task.column === "inbox") {
            inboxList.appendChild(card);
        } else {
            todayList.appendChild(card);
        }
    });
}

function addTask() {
    const input = document.getElementById("taskInput");
    const column = document.getElementById("columnSelect").value;
    const project = document.getElementById("projectSelect").value;
    const color = document.getElementById("colorSelect").value;

    if (input.value.trim() === "") {
        alert("Please enter a task name!");
        return;
    }

    const newTask = {
        id: Date.now(),
        text: input.value,
        column: column,
        project: project,
        color: color,
        user: "D",
        status: "todo"
    };

    tasks.push(newTask);
    input.value = "";
    saveAndRender();
}
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}


function filterView(type) {
    activeFilter = { type: type, value: null };
    
    // Active class toggle
    document.querySelectorAll('.side-menu li').forEach(li => li.classList.remove('active-menu'));
    if(type === 'todo') document.getElementById('menu-todo').classList.add('active-menu');
    if(type === 'created') document.getElementById('menu-created').classList.add('active-menu');
    if(type === 'notifications') document.getElementById('menu-notifications').classList.add('active-menu');
    if(type === 'shared') document.getElementById('menu-shared').classList.add('active-menu');

    document.getElementById("filterBanner").style.display = "none";
    renderTasks();
}


function filterProject(projectName) {
    activeFilter = { type: 'project', value: projectName };
    document.getElementById("filterBanner").style.display = "block";
    document.getElementById("filterName").innerText = projectName;
    renderTasks();
}

// ફિલ્ટર રીસેટ કરવા માટે
function resetFilter() {
    activeFilter = { type: 'all', value: null };
    document.getElementById("filterBanner").style.display = "none";
    document.getElementById('menu-todo').classList.add('active-menu');
    renderTasks();
}

function triggerSearch() {
    let query = prompt("Search tasks:");
    if (query) {
        let found = tasks.filter(t => t.text.toLowerCase().includes(query.toLowerCase()));
        alert(`Found ${found.length} matching tasks!`);
    }
}

function focusInput() {
    document.getElementById("taskInput").focus();
}


function createCalendar() {
    const grid = document.getElementById("calendarGrid");
    grid.innerHTML = "";
    for (let i = 1; i <= 30; i++) {
        const dot = document.createElement("div");
        dot.className = "dot";
        dot.innerText = i; //
        if (i === 14) {
            dot.classList.add("today");
        }
        grid.appendChild(dot);
    }
}


renderTasks();
createCalendar();
