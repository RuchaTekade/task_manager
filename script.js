document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const themeToggle = document.getElementById('theme-toggle');
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');
    const totalTasksElem = document.getElementById('total-tasks');
    const completedTasksElem = document.getElementById('completed-tasks');
    const pendingTasksElem = document.getElementById('pending-tasks');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const goalInput = document.getElementById('goal-input');
    const setGoalBtn = document.getElementById('set-goal-btn');
    const goalText = document.getElementById('goal-text');
    const goalFill = document.getElementById('goal-fill');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let dailyGoal = parseInt(localStorage.getItem('dailyGoal')) || 0;
    let isSearching = false;
    let searchTerm = '';
    
    // Initialize
    updateProgress();
    updateGoalProgress();
    renderTasks();
    setupEventListeners();
    
    function setupEventListeners() {
        // Theme toggle
        themeToggle.addEventListener('change', toggleTheme);
        
        // Add task
        addTaskBtn.addEventListener('click', addTask);
        taskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') addTask();
        });
        
        // Set goal
        setGoalBtn.addEventListener('click', setDailyGoal);
        goalInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') setDailyGoal();
        });
        
        // Search
        searchBtn.addEventListener('click', searchTasks);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') searchTasks();
        });
        searchInput.addEventListener('input', function() {
            if (this.value === '') {
                isSearching = false;
                renderTasks();
            }
        });
        
        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                // Update active state
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // Set current filter and re-render
                currentFilter = this.dataset.filter;
                isSearching = false;
                searchInput.value = '';
                renderTasks();
            });
        });
    }
    
    function toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDarkMode = document.body.classList.contains('dark-theme');
        localStorage.setItem('darkMode', isDarkMode);
        
        // Update theme text
        const themeText = document.querySelector('.theme-text');
        themeText.textContent = isDarkMode ? 'Dark Mode' : 'Light Mode';
    }
    
    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;
        
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            timestamp: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        updateProgress();
        updateGoalProgress();
        
        // Clear input
        taskInput.value = '';
        taskInput.focus();
    }
    
    function setDailyGoal() {
        const goalValue = parseInt(goalInput.value);
        if (goalValue > 0) {
            dailyGoal = goalValue;
            localStorage.setItem('dailyGoal', dailyGoal);
            updateGoalProgress();
            goalInput.value = '';
        }
    }
    
    function toggleTaskCompletion(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { 
                    ...task, 
                    completed: !task.completed,
                    timestamp: new Date().toISOString()
                };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
        updateProgress();
        updateGoalProgress();
    }
    
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        updateProgress();
        updateGoalProgress();
    }
    
    function searchTasks() {
        searchTerm = searchInput.value.toLowerCase().trim();
        isSearching = searchTerm !== '';
        renderTasks();
    }
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    function updateProgress() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        // Update progress bar
        progressFill.style.width = `${percentage}%`;
        progressPercent.textContent = `${percentage}%`;
        
        // Update stats
        totalTasksElem.textContent = total;
        completedTasksElem.textContent = completed;
        pendingTasksElem.textContent = total - completed;
    }
    
    function updateGoalProgress() {
        const completedToday = tasks.filter(task => {
            if (task.completed) {
                const completedDate = new Date(task.timestamp);
                const today = new Date();
                return completedDate.toDateString() === today.toDateString();
            }
            return false;
        }).length;

        const percentage = dailyGoal > 0 ? Math.min(100, (completedToday / dailyGoal) * 100) : 0;
        
        goalFill.style.width = `${percentage}%`;
        
        if (dailyGoal > 0) {
            goalText.textContent = `${completedToday}/${dailyGoal} tasks completed today (${Math.round(percentage)}%)`;
        } else {
            goalText.textContent = 'No goal set yet';
        }
    }
    
    function renderTasks() {
        // Filter tasks based on current filter or search
        let filteredTasks = tasks;
        
        if (isSearching) {
            filteredTasks = tasks.filter(task => 
                task.text.toLowerCase().includes(searchTerm)
            );
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        } else if (currentFilter === 'pending') {
            filteredTasks = tasks.filter(task => !task.completed);
        }
        
        // Clear task list
        taskList.innerHTML = '';
        
        // Show empty state if no tasks
        if (filteredTasks.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            
            if (isSearching) {
                emptyState.innerHTML = `
                    <i class="fas fa-search"></i>
                    <p>No tasks found for "${searchTerm}"</p>
                `;
            } else {
                emptyState.innerHTML = `
                    <i class="fas fa-clipboard-list"></i>
                    <p>No ${currentFilter !== 'all' ? currentFilter : ''} tasks found</p>
                `;
            }
            
            taskList.appendChild(emptyState);
            return;
        }
        
        // Render tasks
        filteredTasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${task.text}</span>
                <div class="task-actions">
                    <button class="delete-btn"><i class="fas fa-trash"></i></button>
                </div>
            `;
            
            // Add event listeners
            const checkbox = taskItem.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
            
            const deleteBtn = taskItem.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            taskList.appendChild(taskItem);
        });
    }
    
    // Check for saved dark mode preference
    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark-theme');
        themeToggle.checked = true;
        document.querySelector('.theme-text').textContent = 'Dark Mode';
    }
    
    // Initialize goal input if saved
    if (dailyGoal > 0) {
        goalInput.placeholder = `Current goal: ${dailyGoal} tasks`;
    }
});