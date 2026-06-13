/**
 * TaskFlow - Task Management Dashboard Script
 * --------------------------------------------------
 * Handles CRUD operations, local storage persistence, statistics calculation,
 * progress bar updating, live search/filtering, drag & drop, dark mode toggle,
 * and custom toast alerts.
 */

// ==========================================================================
// STATE MANAGEMENT & INITIAL CONFIG
// ==========================================================================

const STATE_KEY = 'taskflow_app_state';
const THEME_KEY = 'taskflow_theme';

// Default tasks to populate the dashboard on first load
const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'Deploy TaskFlow Dashboard prototype',
    description: 'Finalize HTML structure, design system values in CSS, and check responsiveness across devices.',
    dueDate: '2026-06-05', // Today
    priority: 'High',
    category: 'Work',
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Update Internship Portfolio Website',
    description: 'Write about the dashboard development process, UX considerations, and accessibility practices.',
    dueDate: '2026-06-08',
    priority: 'Medium',
    category: 'Personal',
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-3',
    title: 'Review CSS Grid and Flexbox alignment details',
    description: 'Read the MDN guides on subgrid, grid areas, flex basis, and responsive centering tricks.',
    dueDate: '2026-06-05', // Today
    priority: 'Low',
    category: 'Study',
    completed: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-4',
    title: 'Stock up on snacks and fresh fruit',
    description: 'Get apples, bananas, iced coffee, and cookies for late night coding sessions.',
    dueDate: '2026-06-06',
    priority: 'Low',
    category: 'Shopping',
    completed: false,
    createdAt: new Date().toISOString()
  }
];

// App State
let state = {
  tasks: [],
  filters: {
    category: 'All',
    priority: 'All',
    search: ''
  },
  theme: 'light'
};

// Productivity tips & quotes to display in progress card
const PRODUCTIVITY_TIPS = [
  { title: "Task Tip", desc: '"Focus on being productive instead of busy." — Tim Ferriss' },
  { title: "Task Tip", desc: '"Nothing is less productive than to make more efficient what should not be done at all." — Peter Drucker' },
  { title: "Task Tip", desc: '"The way to get started is to quit talking and begin doing." — Walt Disney' },
  { title: "Task Tip", desc: '"Your mind is for having ideas, not holding them." — David Allen' },
  { title: "Task Tip", desc: '"It is not that we have a short time to live, but that we waste a lot of it." — Seneca' }
];

// ==========================================================================
// DOM ELEMENT SELECTORS
// ==========================================================================

// Layout Elements
const themeToggleBtn = document.getElementById('themeToggle');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const appHeader = document.getElementById('appHeader');

// Sidebar / Categories
const categoryBtns = document.querySelectorAll('.category-btn');
const badgeAll = document.getElementById('badgeAll');
const badgeWork = document.getElementById('badgeWork');
const badgePersonal = document.getElementById('badgePersonal');
const badgeStudy = document.getElementById('badgeStudy');
const badgeShopping = document.getElementById('badgeShopping');

// Stats Counters
const valTotalTasks = document.getElementById('valTotalTasks');
const valCompletedTasks = document.getElementById('valCompletedTasks');
const valPendingTasks = document.getElementById('valPendingTasks');
const valDueToday = document.getElementById('valDueToday');

// Task Controls & Container
const searchInput = document.getElementById('searchInput');
const priorityFilter = document.getElementById('priorityFilter');
const tasksContainer = document.getElementById('tasksContainer');

// Progress Overview Card
const progressPercentage = document.getElementById('progressPercentage');
const progressCounts = document.getElementById('progressCounts');
const progressBarFill = document.getElementById('progressBarFill');
const tipTitle = document.getElementById('tipTitle');
const tipDesc = document.getElementById('tipDesc');
const distributionList = document.getElementById('distributionList');

// Modal Elements
const taskModal = document.getElementById('taskModal');
const modalTitle = document.getElementById('modalTitle');
const taskForm = document.getElementById('taskForm');
const cancelFormBtn = document.getElementById('cancelFormBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const taskIdField = document.getElementById('taskIdField');

// Form Input Fields
const taskNameInput = document.getElementById('taskName');
const taskDescInput = document.getElementById('taskDesc');
const taskDueDateInput = document.getElementById('taskDueDate');
const taskCategoryInput = document.getElementById('taskCategory');
const taskPriorityInput = document.getElementById('taskPriority');

// Quick Actions Buttons
const heroAddTaskBtn = document.getElementById('heroAddTaskBtn');
const cardAddTaskBtn = document.getElementById('cardAddTaskBtn');

// Toast Container
const toastContainer = document.getElementById('toastContainer');

// ==========================================================================
// UTILITY FUNCTIONS
// ==========================================================================

/**
 * Get date string representing today in local time (YYYY-MM-DD)
 */
const getTodayDateString = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

/**
 * Sanitizes input text to prevent basic XSS injections
 */
const sanitizeHTML = (str) => {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
};

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================

/**
 * Trigger a floating animated toast alert
 * @param {string} message Text to display
 * @param {string} type Theme of the alert: 'success', 'danger', 'warning', 'info'
 */
const showToast = (message, type = 'info') => {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Custom Icon based on type
  let iconSvg = '';
  switch (type) {
    case 'success':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
      break;
    case 'danger':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
      break;
    case 'warning':
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
      break;
    default:
      iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }

  toast.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span class="toast-message">${sanitizeHTML(message)}</span>
    <button class="toast-close" aria-label="Dismiss notification">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `;

  toastContainer.appendChild(toast);

  // Auto-remove after 4 seconds
  const removeTimeout = setTimeout(() => {
    removeToast(toast);
  }, 4000);

  // Manual dismiss
  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(removeTimeout);
    removeToast(toast);
  });
};

const removeToast = (toast) => {
  toast.classList.add('removing');
  toast.addEventListener('animationend', () => {
    toast.remove();
  });
};

// ==========================================================================
// DATA OPERATIONS (LOCAL STORAGE & COMPUTATIONS)
// ==========================================================================

/**
 * Loads tasks and layout state from LocalStorage
 */
const loadState = () => {
  const storedState = localStorage.getItem(STATE_KEY);
  if (storedState) {
    try {
      state.tasks = JSON.parse(storedState);
    } catch (e) {
      console.error("Failed to parse stored task state", e);
      state.tasks = [...DEFAULT_TASKS];
    }
  } else {
    // Seed default tasks for demo purposes
    state.tasks = [...DEFAULT_TASKS];
    saveState();
  }

  // Load theme preference
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') {
    state.theme = 'dark';
    document.documentElement.classList.add('dark-theme');
  } else {
    state.theme = 'light';
    document.documentElement.classList.remove('dark-theme');
  }
};

/**
 * Saves tasks list to LocalStorage
 */
const saveState = () => {
  localStorage.setItem(STATE_KEY, JSON.stringify(state.tasks));
};

/**
 * Toggle light/dark mode theme
 */
const toggleTheme = () => {
  if (state.theme === 'light') {
    state.theme = 'dark';
    document.documentElement.classList.add('dark-theme');
    localStorage.setItem(THEME_KEY, 'dark');
    showToast('Dark mode activated', 'info');
  } else {
    state.theme = 'light';
    document.documentElement.classList.remove('dark-theme');
    localStorage.setItem(THEME_KEY, 'light');
    showToast('Light mode activated', 'info');
  }
};

// ==========================================================================
// FORM CONTROLS & VALIDATION
// ==========================================================================

const showModal = (editMode = false, taskId = null) => {
  // Clear any existing validations
  const formGroups = taskForm.querySelectorAll('.form-group');
  formGroups.forEach(g => g.classList.remove('invalid'));

  if (editMode && taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    modalTitle.textContent = "Edit Task Details";
    taskIdField.value = task.id;
    taskNameInput.value = task.title;
    taskDescInput.value = task.description;
    taskDueDateInput.value = task.dueDate;
    taskCategoryInput.value = task.category;
    taskPriorityInput.value = task.priority;
  } else {
    modalTitle.textContent = "Create New Task";
    taskForm.reset();
    taskIdField.value = "";
    // Pre-set date as today for better UX
    taskDueDateInput.value = getTodayDateString();
    taskPriorityInput.value = "Medium";
  }

  taskModal.classList.add('active');
  taskModal.setAttribute('aria-hidden', 'false');
  taskNameInput.focus();
};

const hideModal = () => {
  taskModal.classList.remove('active');
  taskModal.setAttribute('aria-hidden', 'true');
  taskForm.reset();
};

/**
 * Form inputs validator
 */
const validateForm = () => {
  let isValid = true;

  // Title validation
  if (!taskNameInput.value.trim()) {
    taskNameInput.closest('.form-group').classList.add('invalid');
    isValid = false;
  } else {
    taskNameInput.closest('.form-group').classList.remove('invalid');
  }

  // Date validation
  if (!taskDueDateInput.value) {
    taskDueDateInput.closest('.form-group').classList.add('invalid');
    isValid = false;
  } else {
    taskDueDateInput.closest('.form-group').classList.remove('invalid');
  }

  // Category validation
  if (!taskCategoryInput.value) {
    taskCategoryInput.closest('.form-group').classList.add('invalid');
    isValid = false;
  } else {
    taskCategoryInput.closest('.form-group').classList.remove('invalid');
  }

  return isValid;
};

/**
 * Handle form submit for adding or updating tasks
 */
const handleFormSubmit = (e) => {
  e.preventDefault();

  if (!validateForm()) {
    showToast('Please correct the validation errors in the form.', 'danger');
    return;
  }

  const id = taskIdField.value;
  const taskData = {
    title: taskNameInput.value.trim(),
    description: taskDescInput.value.trim(),
    dueDate: taskDueDateInput.value,
    category: taskCategoryInput.value,
    priority: taskPriorityInput.value,
  };

  if (id) {
    // Edit Mode
    const taskIndex = state.tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
      state.tasks[taskIndex] = {
        ...state.tasks[taskIndex],
        ...taskData
      };
      showToast('Task updated successfully!', 'success');
    }
  } else {
    // Add Mode
    const newTask = {
      id: `task-${Date.now()}`,
      ...taskData,
      completed: false,
      createdAt: new Date().toISOString()
    };
    state.tasks.unshift(newTask); // Add to beginning of the list
    showToast('Task created successfully!', 'success');
  }

  saveState();
  hideModal();
  renderDashboard();
};

// ==========================================================================
// RENDER & COMPUTATION LOGIC
// ==========================================================================

/**
 * Rerenders counters, lists, categories and progress parameters
 */
const renderDashboard = () => {
  recalculateStatistics();
  renderTaskList();
  renderCategoriesUI();
  renderProgressOverview();
};

/**
 * Calculates numbers and updates stats widgets
 */
const recalculateStatistics = () => {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending = total - completed;
  
  const todayStr = getTodayDateString();
  const dueToday = state.tasks.filter(t => t.dueDate === todayStr && !t.completed).length;

  valTotalTasks.textContent = total;
  valCompletedTasks.textContent = completed;
  valPendingTasks.textContent = pending;
  valDueToday.textContent = dueToday;

  // Sync counts for Sidebar Category indicators
  const getCategoryCount = (category) => state.tasks.filter(t => t.category === category && !t.completed).length;
  
  badgeAll.textContent = state.tasks.filter(t => !t.completed).length;
  badgeWork.textContent = getCategoryCount('Work');
  badgePersonal.textContent = getCategoryCount('Personal');
  badgeStudy.textContent = getCategoryCount('Study');
  badgeShopping.textContent = getCategoryCount('Shopping');
};

/**
 * Render task cards based on filters and search queries
 */
const renderTaskList = () => {
  // Clear container
  tasksContainer.innerHTML = '';

  // Apply filters
  let filteredTasks = [...state.tasks];

  // Category Filter
  if (state.filters.category !== 'All') {
    filteredTasks = filteredTasks.filter(t => t.category === state.filters.category);
  }

  // Priority Filter
  if (state.filters.priority !== 'All') {
    filteredTasks = filteredTasks.filter(t => t.priority === state.filters.priority);
  }

  // Search filter
  if (state.filters.search) {
    const searchVal = state.filters.search.toLowerCase();
    filteredTasks = filteredTasks.filter(
      t => t.title.toLowerCase().includes(searchVal) || t.description.toLowerCase().includes(searchVal)
    );
  }

  // Empty State Check
  if (filteredTasks.length === 0) {
    tasksContainer.innerHTML = `
      <div class="empty-state">
        <svg class="empty-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>
        <h3>No Tasks Found</h3>
        <p>Try refining your search keyword, changing filters, or add a new task to get started.</p>
      </div>
    `;
    return;
  }

  const todayStr = getTodayDateString();

  // Draw Tasks
  filteredTasks.forEach(task => {
    const isOverdue = !task.completed && task.dueDate < todayStr;
    const dateDisplay = task.dueDate === todayStr ? 'Today' : task.dueDate;

    const taskCard = document.createElement('div');
    taskCard.className = `task-card ${task.completed ? 'completed' : ''}`;
    taskCard.setAttribute('draggable', 'true');
    taskCard.setAttribute('data-id', task.id);

    taskCard.innerHTML = `
      <!-- Checkbox column -->
      <div class="task-checkbox-wrapper">
        <label class="task-checkbox-container" aria-label="Mark task as complete">
          <input type="checkbox" ${task.completed ? 'checked' : ''} class="toggle-complete-chk">
          <span class="checkmark"></span>
        </label>
      </div>

      <!-- Content column -->
      <div class="task-card-content">
        <h3 class="task-title">${sanitizeHTML(task.title)}</h3>
        ${task.description ? `<p class="task-desc">${sanitizeHTML(task.description)}</p>` : ''}
        
        <div class="task-meta">
          <!-- Priority badge -->
          <span class="badge badge-priority-${task.priority.toLowerCase()}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
            ${task.priority}
          </span>

          <!-- Category tag -->
          <span class="badge badge-category">${task.category}</span>

          <!-- Due date -->
          <span class="task-date ${isOverdue ? 'overdue' : ''}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${dateDisplay} ${isOverdue ? '(Overdue)' : ''}
          </span>
        </div>
      </div>

      <!-- Action buttons -->
      <div class="task-actions">
        <button class="task-action-btn edit" title="Edit Task" aria-label="Edit task">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
        </button>
        <button class="task-action-btn delete" title="Delete Task" aria-label="Delete task">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
        </button>
      </div>
    `;

    // Hook listeners
    // Toggle Completion checkbox
    taskCard.querySelector('.toggle-complete-chk').addEventListener('change', () => {
      toggleTaskCompletion(task.id);
    });

    // Edit button click
    taskCard.querySelector('.edit').addEventListener('click', () => {
      showModal(true, task.id);
    });

    // Delete button click
    taskCard.querySelector('.delete').addEventListener('click', () => {
      deleteTask(task.id);
    });

    // Drag events
    taskCard.addEventListener('dragstart', handleDragStart);
    taskCard.addEventListener('dragend', handleDragEnd);

    tasksContainer.appendChild(taskCard);
  });
};

/**
 * Dynamic rendering of category items in progress widget
 */
const renderCategoriesUI = () => {
  const categories = ['Work', 'Personal', 'Study', 'Shopping'];
  distributionList.innerHTML = '';

  const totalTasks = state.tasks.length;

  categories.forEach(cat => {
    const catTasks = state.tasks.filter(t => t.category === cat);
    const completedCount = catTasks.filter(t => t.completed).length;
    const count = catTasks.length;
    
    // Calculate progress percentage inside this category
    const pct = count > 0 ? Math.round((completedCount / count) * 100) : 0;

    const div = document.createElement('div');
    div.className = 'distribution-item';
    div.innerHTML = `
      <div class="dist-dot ${cat.toLowerCase()}"></div>
      <span class="dist-label">${cat}</span>
      <div class="dist-bar-track" title="${completedCount} of ${count} completed">
        <div class="dist-bar-fill ${cat.toLowerCase()}" style="width: ${pct}%;"></div>
      </div>
      <span class="dist-val">${completedCount}/${count}</span>
    `;

    distributionList.appendChild(div);
  });
};

/**
 * Handle productivity progress card values & random productivity tips
 */
const renderProgressOverview = () => {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  progressPercentage.textContent = `${percentage}%`;
  progressCounts.textContent = `${completed} of ${total} tasks completed`;
  progressBarFill.style.width = `${percentage}%`;
};

/**
 * Randomize productivity tip in sidebar panel
 */
const randomizeProductivityTip = () => {
  const randomIndex = Math.floor(Math.random() * PRODUCTIVITY_TIPS.length);
  const tip = PRODUCTIVITY_TIPS[randomIndex];
  tipTitle.textContent = tip.title;
  tipDesc.textContent = tip.desc;
};

// ==========================================================================
// TASK LOGIC WRAPPERS (CRUD ACTION TRIGGERS)
// ==========================================================================

const toggleTaskCompletion = (taskId) => {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    saveState();
    renderDashboard();
    if (task.completed) {
      showToast(`Completed: "${task.title}" 🎉`, 'success');
    } else {
      showToast(`Task reopened: "${task.title}"`, 'info');
    }
  }
};

const deleteTask = (taskId) => {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      saveState();
      renderDashboard();
      showToast(`Deleted: "${task.title}"`, 'warning');
    }
  }
};

// ==========================================================================
// DRAG & DROP TASK REORDERING
// ==========================================================================

let draggedTaskId = null;

function handleDragStart(e) {
  draggedTaskId = this.getAttribute('data-id');
  this.classList.add('dragging');
  // Required for Firefox
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', draggedTaskId);
}

function handleDragEnd() {
  this.classList.remove('dragging');
  draggedTaskId = null;
  
  // Reorder task items array based on visual DOM positions
  const currentTaskDOMCards = tasksContainer.querySelectorAll('.task-card');
  const reorderedTasks = [];
  
  currentTaskDOMCards.forEach(card => {
    const cardId = card.getAttribute('data-id');
    const matchingTask = state.tasks.find(t => t.id === cardId);
    if (matchingTask) {
      reorderedTasks.push(matchingTask);
    }
  });

  // Pull missing tasks that might have been filtered out
  state.tasks.forEach(t => {
    if (!reorderedTasks.some(rt => rt.id === t.id)) {
      reorderedTasks.push(t);
    }
  });

  state.tasks = reorderedTasks;
  saveState();
  recalculateStatistics();
  renderCategoriesUI();
}

// Container dragover logic to visually position item in list
tasksContainer.addEventListener('dragover', (e) => {
  e.preventDefault();
  const draggingCard = tasksContainer.querySelector('.dragging');
  if (!draggingCard) return;

  const afterElement = getDragAfterElement(tasksContainer, e.clientY);
  if (afterElement == null) {
    tasksContainer.appendChild(draggingCard);
  } else {
    tasksContainer.insertBefore(draggingCard, afterElement);
  }
});

/**
 * Find element nearest to the dragging coordinates
 */
const getDragAfterElement = (container, y) => {
  const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
};

// ==========================================================================
// INITIALIZATION & EVENT LISTENERS
// ==========================================================================

const init = () => {
  loadState();
  renderDashboard();
  randomizeProductivityTip();

  // --- Theme Toggler ---
  themeToggleBtn.addEventListener('click', toggleTheme);

  // --- Mobile Hamburger Menu ---
  mobileMenuBtn.addEventListener('click', () => {
    const isActive = mobileMenuBtn.classList.toggle('active');
    mobileMenuBtn.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    mobileMenu.classList.toggle('active');
    mobileMenu.setAttribute('aria-hidden', isActive ? 'false' : 'true');
  });

  // Close Mobile Menu on navigation link click
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      mobileMenuBtn.classList.remove('active');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('active');
      mobileMenu.setAttribute('aria-hidden', 'true');
      
      // Handle page scroll/focus to clicked section
      const targetSection = e.target.getAttribute('href');
      const element = document.querySelector(targetSection);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // --- Sidebar Category Filters ---
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle Active States
      categoryBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.getAttribute('data-category');
      state.filters.category = cat;

      renderTaskList();
      showToast(`Viewing: ${cat} Tasks`, 'info');
    });
  });

  // --- Search & Priority Event Handlers ---
  searchInput.addEventListener('input', (e) => {
    state.filters.search = e.target.value.trim();
    renderTaskList();
  });

  priorityFilter.addEventListener('change', (e) => {
    state.filters.priority = e.target.value;
    renderTaskList();
  });

  // --- Add Task Modal Triggers ---
  heroAddTaskBtn.addEventListener('click', () => showModal(false));
  cardAddTaskBtn.addEventListener('click', () => showModal(false));
  closeModalBtn.addEventListener('click', hideModal);
  cancelFormBtn.addEventListener('click', hideModal);

  // Click outside modal content to close
  taskModal.addEventListener('click', (e) => {
    if (e.target === taskModal) hideModal();
  });

  // Keyboard support to escape modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && taskModal.classList.contains('active')) {
      hideModal();
    }
  });

  // --- Task Form Submit ---
  taskForm.addEventListener('submit', handleFormSubmit);

  // Remove loading wrapper if it exists (for slower networks)
  const loadingState = document.getElementById('loadingState');
  if (loadingState) {
    loadingState.remove();
  }
};

// Start the Application
document.addEventListener('DOMContentLoaded', init);
