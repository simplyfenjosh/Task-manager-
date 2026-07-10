const fs = require('fs');
const FILE = 'tasks.json';

function loadTasks() {
  if(fs.existsSync(FILE)) {
    const data = fs.readFileSync(FILE, 'utf8');
    return JSON.parse(data);
  }
  return [];
}

function saveTasks(tasks) {
  fs.writeFileSync(FILE, JSON.stringify(tasks, null, 2));
}

function Task(title, priority) {
  this.id = Date.now();
  this.title = title;
  this.priority = priority;
  this.status = 'pending';
  this.dateCreated = new Date();
}

let tasks = loadTasks();

function addTask(title, priority) {
  if(!title) {
    console.log('Error: You must provide a task title.');
    return;
  }
  if(!['low','medium','high'].includes(priority)) {
    console.log('Error: Priority must be low, medium, high');
    return;
  }
  
  const task = new Task(title, priority);
  tasks.push(task);
  console.log(`Added: "${task.title}" [${task.priority}] (${task.id})`);
}

function deleteTask(id) {
  const before = tasks.length;
  tasks = tasks.filter(task => task.id !== id);
  if(tasks.length < before) {
    console.log(`Deleted task ${id}`);
  } else {
    console.log(`No tasks found with id ${id}`);
  }
}

function completeTask(id) {
  const task = tasks.find(task => task.id === id);
  if(task) {
    task.status = 'completed';
    console.log(`Completed: ${task.title}`);
  } else {
    console.log(`No task found with id ${id}`);
  }
}

function listTasks(filterStatus, filterPriority) {
  let result = tasks;
  
  if(filterStatus) {
    result = result.filter(task => task.status === filterStatus);
  }
  if(filterPriority) {
    result = result.filter(task => task.priority === filterPriority);
  }

  const rank = { high: 0, medium: 1, low: 2 };
  result = [...result].sort((a, b) => rank[a.priority] - rank[b.priority]);

  if(result.length === 0) {
    console.log('No tasks found.');
  } else {
    result.forEach(task => {
      console.log(`[${task.id}] ${task.title} - ${task.priority} - ${task.status}`);
    });
  }

  const completed = tasks.filter(t => t.status === 'completed').length;
  console.log(`\nTotal: ${tasks.length} | Completed: ${completed} | Pending: ${tasks.length - completed}`);
}

function showHelp() {
  console.log(`
    ------Task Manager CLI-------
  
  Usage:
  node app.js add "<title>" <priority>
  node app.js delete <id>
  node app.js complete <id>
  node app.js list [status] [priority]
  node app.js help
  `);
}

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'add':
    addTask(args[1], args[2]);
    break;
  case 'delete':
    deleteTask(Number(args[1]));
    break;
  case 'complete':
    completeTask(Number(args[1]));
    break;
  case 'list':
    listTasks(args[1], args[2]);
    break;
  case 'help':
    showHelp();
    break;
  default:
    console.log(`Unknown command: ${command}`);
    showHelp();
}

saveTasks(tasks);
