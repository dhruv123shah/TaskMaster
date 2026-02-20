// app.js - Main application logic with sql.js
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

// Database variables
let db;
const dbPath = path.join(__dirname, 'tasks.db');

// Initialize Database
async function initDatabase() {
    const SQL = await initSqlJs();
    
    // Try to load existing database or create new one
    if (fs.existsSync(dbPath)) {
        const buffer = fs.readFileSync(dbPath);
        db = new SQL.Database(buffer);
    } else {
        db = new SQL.Database();
    }

    // Create tables
    db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            due_date TEXT,
            priority TEXT DEFAULT 'medium',
            completed INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS subtasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER,
            title TEXT NOT NULL,
            completed INTEGER DEFAULT 0,
            FOREIGN KEY (task_id) REFERENCES tasks(id)
        );
    `);

    saveDatabase();
    console.log('Database initialized! ✅');
    
    // Initial load after database is ready
    loadTasks();
    updateStatistics();
}

// Save database to file
function saveDatabase() {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
}

// Global variables
let currentView = 'all';
let currentEditingTaskId = null;

// DOM Elements
const addTaskBtn = document.getElementById('addTaskBtn');
const taskModal = document.getElementById('taskModal');
const closeModal = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const saveTaskBtn = document.getElementById('saveTaskBtn');
const taskList = document.getElementById('taskList');
const viewButtons = document.querySelectorAll('.view-btn');
const searchBox = document.getElementById('searchBox');
const addSubtaskBtn = document.getElementById('addSubtaskBtn');
const subtasksList = document.getElementById('subtasksList');

// Event Listeners
addTaskBtn.addEventListener('click', openModalForNewTask);
closeModal.addEventListener('click', closeTaskModal);
cancelBtn.addEventListener('click', closeTaskModal);
saveTaskBtn.addEventListener('click', saveTask);
addSubtaskBtn.addEventListener('click', addSubtaskInput);
searchBox.addEventListener('input', filterTasks);

viewButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        viewButtons.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentView = e.target.dataset.view;
        document.getElementById('viewTitle').textContent = e.target.textContent;
        loadTasks();
    });
});

// Functions

function openModalForNewTask() {
    currentEditingTaskId = null;
    document.getElementById('modalTitle').textContent = 'Create New Task';
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
    document.getElementById('taskDueDate').value = '';
    document.getElementById('taskPriority').value = 'medium';
    subtasksList.innerHTML = '';
    taskModal.classList.add('active');
}

function closeTaskModal() {
    taskModal.classList.remove('active');
}

function addSubtaskInput() {
    const subtaskDiv = document.createElement('div');
    subtaskDiv.className = 'subtask-input-group';
    subtaskDiv.innerHTML = `
        <input type="text" class="input-field subtask-input" placeholder="Subtask title">
        <button class="remove-subtask-btn">✕</button>
    `;
    
    subtaskDiv.querySelector('.remove-subtask-btn').addEventListener('click', () => {
        subtaskDiv.remove();
    });
    
    subtasksList.appendChild(subtaskDiv);
}

function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const dueDate = document.getElementById('taskDueDate').value;
    const priority = document.getElementById('taskPriority').value;

    if (!title) {
        alert('Please enter a task title!');
        return;
    }

    // Get all subtasks from inputs
    const subtaskInputs = document.querySelectorAll('.subtask-input');
    const subtasks = Array.from(subtaskInputs)
        .map(input => input.value.trim())
        .filter(value => value !== '');

    if (currentEditingTaskId) {
        updateTask(currentEditingTaskId, title, description, dueDate, priority, subtasks);
    } else {
        createTask(title, description, dueDate, priority, subtasks);
    }

    closeTaskModal();
    loadTasks();
    updateStatistics();
}

function createTask(title, description, dueDate, priority, subtasks) {
    db.run('INSERT INTO tasks (title, description, due_date, priority) VALUES (?, ?, ?, ?)', 
        [title, description, dueDate, priority]);
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    const taskId = result[0].values[0][0];

    // Insert subtasks
    subtasks.forEach(subtask => {
        db.run('INSERT INTO subtasks (task_id, title) VALUES (?, ?)', [taskId, subtask]);
    });

    saveDatabase();
    console.log('Task created with ID:', taskId);
}

function updateTask(taskId, title, description, dueDate, priority, subtasks) {
    db.run('UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ? WHERE id = ?',
        [title, description, dueDate, priority, taskId]);

    // Delete old subtasks
    db.run('DELETE FROM subtasks WHERE task_id = ?', [taskId]);
    
    // Insert new subtasks
    subtasks.forEach(subtask => {
        db.run('INSERT INTO subtasks (task_id, title) VALUES (?, ?)', [taskId, subtask]);
    });

    saveDatabase();
    console.log('Task updated:', taskId);
}

function loadTasks() {
    if (!db) return;

    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];

    if (currentView === 'today') {
        const today = new Date().toISOString().split('T')[0];
        query += ' AND due_date = ?';
        params.push(today);
    } else if (currentView === 'week') {
        const today = new Date();
        const weekLater = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        query += ' AND due_date BETWEEN ? AND ?';
        params.push(today.toISOString().split('T')[0], weekLater.toISOString().split('T')[0]);
    } else if (currentView === 'month') {
        const today = new Date();
        const monthLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        query += ' AND due_date BETWEEN ? AND ?';
        params.push(today.toISOString().split('T')[0], monthLater.toISOString().split('T')[0]);
    }

    query += ' ORDER BY completed ASC, due_date ASC, created_at DESC';

    const result = db.exec(query, params);
    const tasks = result.length > 0 ? result[0].values.map(row => ({
        id: row[0],
        title: row[1],
        description: row[2],
        due_date: row[3],
        priority: row[4],
        completed: row[5],
        created_at: row[6]
    })) : [];
    
    displayTasks(tasks);
}

function displayTasks(tasks) {
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks found!</h3>
                <p>Click "New Task" to get started</p>
            </div>
        `;
        return;
    }

    taskList.innerHTML = '';

    tasks.forEach(task => {
        // Get subtasks
        const subtaskResult = db.exec('SELECT * FROM subtasks WHERE task_id = ?', [task.id]);
        const subtasks = subtaskResult.length > 0 ? subtaskResult[0].values.map(row => ({
            id: row[0],
            task_id: row[1],
            title: row[2],
            completed: row[3]
        })) : [];
        
        const taskCard = document.createElement('div');
        taskCard.className = `task-card priority-${task.priority} ${task.completed ? 'completed' : ''}`;
        
        let dueDateText = 'No due date';
        if (task.due_date) {
            const dueDate = new Date(task.due_date);
            dueDateText = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }

        let subtasksHTML = '';
        if (subtasks.length > 0) {
            subtasksHTML = '<div class="subtasks-container">';
            subtasks.forEach(subtask => {
                subtasksHTML += `
                    <div class="subtask-item">
                        <input type="checkbox" ${subtask.completed ? 'checked' : ''} 
                               onchange="toggleSubtask(${subtask.id}, this.checked)">
                        <span style="${subtask.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${subtask.title}</span>
                    </div>
                `;
            });
            subtasksHTML += '</div>';
        }

        taskCard.innerHTML = `
            <div class="task-header">
                <div class="task-title" style="${task.completed ? 'text-decoration: line-through;' : ''}">${task.title}</div>
                <div class="task-actions">
                    <button onclick="toggleTaskComplete(${task.id}, ${task.completed})" title="Mark as ${task.completed ? 'incomplete' : 'complete'}">
                        ${task.completed ? '↶' : '✓'}
                    </button>
                    <button onclick="editTask(${task.id})" title="Edit">✎</button>
                    <button onclick="deleteTask(${task.id})" title="Delete">🗑</button>
                </div>
            </div>
            ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
            <div class="task-meta">
                <span>📅 ${dueDateText}</span>
                <span>🎯 ${task.priority.toUpperCase()}</span>
                ${subtasks.length > 0 ? `<span>📋 ${subtasks.filter(s => s.completed).length}/${subtasks.length} subtasks</span>` : ''}
            </div>
            ${subtasksHTML}
        `;

        taskList.appendChild(taskCard);
    });
}

function toggleTaskComplete(taskId, currentStatus) {
    const newStatus = currentStatus ? 0 : 1;
    db.run('UPDATE tasks SET completed = ? WHERE id = ?', [newStatus, taskId]);
    saveDatabase();
    loadTasks();
    updateStatistics();
}

function toggleSubtask(subtaskId, checked) {
    db.run('UPDATE subtasks SET completed = ? WHERE id = ?', [checked ? 1 : 0, subtaskId]);
    saveDatabase();
    loadTasks();
}

function editTask(taskId) {
    const taskResult = db.exec('SELECT * FROM tasks WHERE id = ?', [taskId]);
    const task = {
        id: taskResult[0].values[0][0],
        title: taskResult[0].values[0][1],
        description: taskResult[0].values[0][2],
        due_date: taskResult[0].values[0][3],
        priority: taskResult[0].values[0][4]
    };

    const subtaskResult = db.exec('SELECT * FROM subtasks WHERE task_id = ?', [taskId]);
    const subtasks = subtaskResult.length > 0 ? subtaskResult[0].values.map(row => ({
        title: row[2]
    })) : [];

    currentEditingTaskId = taskId;
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskDueDate').value = task.due_date || '';
    document.getElementById('taskPriority').value = task.priority;

    subtasksList.innerHTML = '';
    subtasks.forEach(subtask => {
        const subtaskDiv = document.createElement('div');
        subtaskDiv.className = 'subtask-input-group';
        subtaskDiv.innerHTML = `
            <input type="text" class="input-field subtask-input" value="${subtask.title}">
            <button class="remove-subtask-btn">✕</button>
        `;
        subtaskDiv.querySelector('.remove-subtask-btn').addEventListener('click', () => {
            subtaskDiv.remove();
        });
        subtasksList.appendChild(subtaskDiv);
    });

    taskModal.classList.add('active');
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        db.run('DELETE FROM tasks WHERE id = ?', [taskId]);
        db.run('DELETE FROM subtasks WHERE task_id = ?', [taskId]);
        saveDatabase();
        loadTasks();
        updateStatistics();
    }
}

function filterTasks() {
    if (!db) return;
    
    const searchTerm = searchBox.value.toLowerCase();
    const result = db.exec('SELECT * FROM tasks');
    const allTasks = result.length > 0 ? result[0].values.map(row => ({
        id: row[0],
        title: row[1],
        description: row[2],
        due_date: row[3],
        priority: row[4],
        completed: row[5],
        created_at: row[6]
    })) : [];
    
    const filtered = allTasks.filter(task => 
        task.title.toLowerCase().includes(searchTerm) ||
        (task.description && task.description.toLowerCase().includes(searchTerm))
    );
    
    displayTasks(filtered);
}

function updateStatistics() {
    if (!db) return;
    
    const totalResult = db.exec('SELECT COUNT(*) as count FROM tasks');
    const total = totalResult[0].values[0][0];
    
    const completedResult = db.exec('SELECT COUNT(*) as count FROM tasks WHERE completed = 1');
    const completed = completedResult[0].values[0][0];
    
    const pending = total - completed;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
}

// Make functions globally available
window.toggleTaskComplete = toggleTaskComplete;
window.toggleSubtask = toggleSubtask;
window.editTask = editTask;
window.deleteTask = deleteTask;

// Initialize on load
initDatabase();

console.log('TaskMaster App Loading... ');