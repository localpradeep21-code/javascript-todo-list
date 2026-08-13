/**
 * JavaScript Logic & State Management – Interactive To-Do List
 * Features: Centralized state management, localStorage persistence, 
 * full CRUD operations, dynamic DOM creation, and event delegation.
 */

// ==========================================================================
// 1. STATE MANAGEMENT
// ==========================================================================
const LOCAL_STORAGE_KEY = 'todoTasks';

const state = {
  tasks: [],
  filter: 'all', // Options: 'all' | 'active' | 'completed'
  editingTaskId: null
};

// ==========================================================================
// 2. DOM ELEMENT REFERENCES
// ==========================================================================
let addTaskForm;
let taskInput;
let inputErrorMsg;
let taskListContainer;
let emptyStateContainer;
let statTotalEl;
let statActiveEl;
let statCompletedEl;
let filterButtons;
let clearCompletedBtn;

// ==========================================================================
// 3. INITIALIZATION & LIFECYCLE
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initDOMReferences();
  loadTasks();
  setupEventListeners();
  renderApp();
});

/**
 * Cache necessary DOM node references safely
 */
function initDOMReferences() {
  addTaskForm = document.getElementById('add-task-form');
  taskInput = document.getElementById('task-input');
  inputErrorMsg = document.getElementById('input-error');
  taskListContainer = document.getElementById('task-list');
  emptyStateContainer = document.getElementById('empty-state');
  statTotalEl = document.getElementById('stat-total');
  statActiveEl = document.getElementById('stat-active');
  statCompletedEl = document.getElementById('stat-completed');
  filterButtons = document.querySelectorAll('.filter-btn');
  clearCompletedBtn = document.getElementById('clear-completed-btn');
}

// ==========================================================================
// 4. LOCAL STORAGE OPERATIONS (READ / WRITE / ERROR HANDLING)
// ==========================================================================

/**
 * Load tasks from localStorage safely with error handling for malformed JSON
 */
function loadTasks() {
  try {
    const rawData = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!rawData) {
      state.tasks = [];
      return;
    }

    const parsed = JSON.parse(rawData);
    if (Array.isArray(parsed)) {
      // Validate task object structure
      state.tasks = parsed.filter(task => 
        task && 
        typeof task === 'object' && 
        task.id && 
        typeof task.text === 'string' && 
        typeof task.completed === 'boolean'
      );
    } else {
      console.warn('Invalid storage format for todoTasks. Resetting state.');
      state.tasks = [];
    }
  } catch (error) {
    console.error('Error parsing stored tasks from localStorage:', error);
    state.tasks = [];
  }
}

/**
 * Persist current task list state to window.localStorage
 */
function saveTasks() {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state.tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
}

// ==========================================================================
// 5. CRUD STATE OPERATIONS
// ==========================================================================

/**
 * Create: Add a new task to the state
 * @param {string} text - Raw input string for task description
 */
function addTask(text) {
  const trimmedText = text.trim();

  // Input Validation
  if (!trimmedText) {
    showInputError('Task text cannot be empty.');
    return false;
  }

  hideInputError();

  const newTask = {
    id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    text: trimmedText,
    completed: false,
    createdAt: Date.now()
  };

  state.tasks.unshift(newTask); // Add new task to top of list
  saveTasks();
  renderApp();
  return true;
}

/**
 * Read: Get array of tasks filtered by active filter setting
 */
function getFilteredTasks() {
  if (state.filter === 'active') {
    return state.tasks.filter(task => !task.completed);
  }
  if (state.filter === 'completed') {
    return state.tasks.filter(task => task.completed);
  }
  return state.tasks;
}

/**
 * Update: Toggle completion status of a task
 * @param {string} id - Task ID
 */
function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderApp();
  }
}

/**
 * Update: Modify text of an existing task
 * @param {string} id - Task ID
 * @param {string} newText - Updated task string
 */
function updateTask(id, newText) {
  const trimmedText = newText.trim();
  if (!trimmedText) {
    alert('Task text cannot be empty.');
    return false;
  }

  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.text = trimmedText;
    state.editingTaskId = null;
    saveTasks();
    renderApp();
    return true;
  }
  return false;
}

/**
 * Delete: Remove a specific task by ID
 * @param {string} id - Task ID
 */
function deleteTask(id) {
  state.tasks = state.tasks.filter(task => task.id !== id);
  if (state.editingTaskId === id) {
    state.editingTaskId = null;
  }
  saveTasks();
  renderApp();
}

/**
 * Delete: Clear all completed tasks
 */
function clearCompleted() {
  const initialLength = state.tasks.length;
  state.tasks = state.tasks.filter(task => !task.completed);
  
  if (state.tasks.length !== initialLength) {
    saveTasks();
    renderApp();
  }
}

/**
 * Set current active filter
 * @param {string} newFilter - 'all' | 'active' | 'completed'
 */
function setFilter(newFilter) {
  if (['all', 'active', 'completed'].includes(newFilter)) {
    state.filter = newFilter;
    updateFilterUI();
    renderApp();
  }
}

// ==========================================================================
// 6. UI RENDERING & DOM MANIPULATION
// ==========================================================================

/**
 * Main render function triggered on state changes
 */
function renderApp() {
  renderTasks();
  renderStats();
}

/**
 * Render task list dynamically using secure DOM methods (createElement, textContent)
 */
function renderTasks() {
  const filteredTasks = getFilteredTasks();
  taskListContainer.innerHTML = ''; // Clear container

  if (filteredTasks.length === 0) {
    renderEmptyState();
    return;
  }

  // Hide empty state if tasks exist
  emptyStateContainer.classList.add('hidden');

  filteredTasks.forEach(task => {
    const isEditing = state.editingTaskId === task.id;
    const taskItem = document.createElement('li');
    taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskItem.dataset.id = task.id;

    if (isEditing) {
      // Inline Editing DOM Node Construction
      const editGroup = document.createElement('div');
      editGroup.className = 'edit-input-group';

      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'edit-task-input';
      editInput.value = task.text;
      editInput.setAttribute('aria-label', 'Edit task description');
      editInput.dataset.action = 'inline-edit-input';

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn-action-sm btn-save';
      saveBtn.dataset.action = 'save-edit';
      saveBtn.textContent = 'Save';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn-action-sm btn-cancel';
      cancelBtn.dataset.action = 'cancel-edit';
      cancelBtn.textContent = 'Cancel';

      editGroup.appendChild(editInput);
      editGroup.appendChild(saveBtn);
      editGroup.appendChild(cancelBtn);
      taskItem.appendChild(editGroup);

      // Focus input automatically on render
      setTimeout(() => {
        editInput.focus();
        editInput.setSelectionRange(editInput.value.length, editInput.value.length);
      }, 0);

    } else {
      // Normal Display DOM Node Construction
      
      // 1. Custom Checkbox
      const checkboxLabel = document.createElement('label');
      checkboxLabel.className = 'checkbox-container';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.completed;
      checkbox.dataset.action = 'toggle';
      checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'completed'}`);

      const checkmark = document.createElement('span');
      checkmark.className = 'checkmark';
      
      // SVG Checkmark icon safely created
      const svgIcon = createSVGElement('svg', {
        width: '14',
        height: '14',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '3',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      });
      const polyline = createSVGElement('polyline', { points: '20 6 9 17 4 12' });
      svgIcon.appendChild(polyline);
      checkmark.appendChild(svgIcon);

      checkboxLabel.appendChild(checkbox);
      checkboxLabel.appendChild(checkmark);

      // 2. Task Content & Text
      const contentWrapper = document.createElement('div');
      contentWrapper.className = 'task-content-wrapper';

      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text; // XSS prevention via textContent

      contentWrapper.appendChild(textSpan);

      if (task.completed) {
        const badge = document.createElement('span');
        badge.className = 'task-completed-badge';
        badge.textContent = 'Completed';
        contentWrapper.appendChild(badge);
      }

      // 3. Action Buttons (Edit & Delete)
      const actionsWrapper = document.createElement('div');
      actionsWrapper.className = 'task-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-icon btn-edit';
      editBtn.dataset.action = 'edit';
      editBtn.setAttribute('aria-label', `Edit task "${task.text}"`);

      const editSvg = createSVGElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      });
      const path1 = createSVGElement('path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' });
      const path2 = createSVGElement('path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' });
      editSvg.appendChild(path1);
      editSvg.appendChild(path2);
      editBtn.appendChild(editSvg);

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-icon btn-delete';
      deleteBtn.dataset.action = 'delete';
      deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);

      const deleteSvg = createSVGElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      });
      const dPath1 = createSVGElement('polyline', { points: '3 6 5 6 21 6' });
      const dPath2 = createSVGElement('path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' });
      deleteSvg.appendChild(dPath1);
      deleteSvg.appendChild(dPath2);
      deleteBtn.appendChild(deleteSvg);

      actionsWrapper.appendChild(editBtn);
      actionsWrapper.appendChild(deleteBtn);

      // Append elements to list item
      taskItem.appendChild(checkboxLabel);
      taskItem.appendChild(contentWrapper);
      taskItem.appendChild(actionsWrapper);
    }

    taskListContainer.appendChild(taskItem);
  });
}

/**
 * Render empty state dynamically depending on selected filter
 */
function renderEmptyState() {
  emptyStateContainer.innerHTML = '';
  emptyStateContainer.classList.remove('hidden');

  const iconDiv = document.createElement('div');
  iconDiv.className = 'empty-state-icon';

  const svg = createSVGElement('svg', {
    width: '28',
    height: '28',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  });

  const title = document.createElement('h3');
  title.className = 'empty-state-title';

  const subtitle = document.createElement('p');
  subtitle.className = 'empty-state-subtitle';

  if (state.filter === 'active') {
    const path = createSVGElement('path', { d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' });
    const polyline = createSVGElement('polyline', { points: '22 4 12 14.01 9 11.01' });
    svg.appendChild(path);
    svg.appendChild(polyline);
    title.textContent = 'No active tasks';
    subtitle.textContent = 'All caught up! Great job finishing your tasks.';
  } else if (state.filter === 'completed') {
    const circle = createSVGElement('circle', { cx: '12', cy: '12', r: '10' });
    const line = createSVGElement('line', { x1: '12', y1: '8', x2: '12', y2: '12' });
    const line2 = createSVGElement('line', { x1: '12', y1: '16', x2: '12.01', y2: '16' });
    svg.appendChild(circle);
    svg.appendChild(line);
    svg.appendChild(line2);
    title.textContent = 'No completed tasks yet';
    subtitle.textContent = 'Complete a task to see it listed here!';
  } else { // 'all'
    const rect = createSVGElement('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' });
    const line = createSVGElement('line', { x1: '9', y1: '12', x2: '15', y2: '12' });
    svg.appendChild(rect);
    svg.appendChild(line);
    title.textContent = 'No tasks found';
    subtitle.textContent = 'Add a task above to get started with your list!';
  }

  iconDiv.appendChild(svg);
  emptyStateContainer.appendChild(iconDiv);
  emptyStateContainer.appendChild(title);
  emptyStateContainer.appendChild(subtitle);
}

/**
 * Render task summary statistics
 */
function renderStats() {
  const total = state.tasks.length;
  const active = state.tasks.filter(t => !t.completed).length;
  const completed = state.tasks.filter(t => t.completed).length;

  statTotalEl.textContent = total;
  statActiveEl.textContent = active;
  statCompletedEl.textContent = completed;
}

/**
 * Update filter tab visual active status
 */
function updateFilterUI() {
  filterButtons.forEach(btn => {
    const filter = btn.dataset.filter;
    if (filter === state.filter) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
  });
}

/**
 * Helper to safely construct SVG elements
 */
function createSVGElement(tag, attributes = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) {
    el.setAttribute(key, value);
  }
  return el;
}

/**
 * Display input validation error message
 */
function showInputError(msg) {
  inputErrorMsg.textContent = msg;
  inputErrorMsg.classList.add('visible');
  taskInput.style.borderColor = 'var(--danger-color)';
}

/**
 * Hide input validation error message
 */
function hideInputError() {
  inputErrorMsg.textContent = '';
  inputErrorMsg.classList.remove('visible');
  taskInput.style.borderColor = '';
}

// ==========================================================================
// 7. EVENT HANDLING & DELEGATION
// ==========================================================================

/**
 * Register all primary event listeners
 */
function setupEventListeners() {
  // Add task via Form Submit (handles both button click and Enter key press)
  addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (addTask(taskInput.value)) {
      taskInput.value = '';
    }
  });

  // Hide input error when user starts typing
  taskInput.addEventListener('input', () => {
    if (inputErrorMsg.classList.contains('visible')) {
      hideInputError();
    }
  });

  // Filter Buttons Click Listeners
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      setFilter(btn.dataset.filter);
    });
  });

  // Clear Completed Button Click Listener
  clearCompletedBtn.addEventListener('click', () => {
    clearCompleted();
  });

  // MANDATORY ASSIGNMENT REQUIREMENT: EVENT DELEGATION FOR TASK LIST
  // Single click listener attached to the parent <ul> task list container
  taskListContainer.addEventListener('click', handleTaskListClick);

  // Keydown listener for inline task edit inputs (Enter / Escape)
  taskListContainer.addEventListener('keydown', handleTaskListKeydown);
}

/**
 * Event Delegation Handler for Task List Container
 * Handles checkbox toggles, edit mode triggers, delete actions, save edit, cancel edit
 * @param {Event} event 
 */
function handleTaskListClick(event) {
  const target = event.target;

  // Find nearest ancestor task item to get task ID
  const taskItem = target.closest('.task-item');
  if (!taskItem) return;

  const taskId = taskItem.dataset.id;
  const actionTarget = target.closest('[data-action]');
  
  if (!actionTarget) return;

  const action = actionTarget.dataset.action;

  switch (action) {
    case 'toggle':
      toggleTask(taskId);
      break;

    case 'edit':
      state.editingTaskId = taskId;
      renderApp();
      break;

    case 'delete':
      // Trigger subtle exit animation before deleting from state
      taskItem.classList.add('deleting');
      setTimeout(() => {
        deleteTask(taskId);
      }, 200);
      break;

    case 'save-edit':
      submitInlineEdit(taskItem, taskId);
      break;

    case 'cancel-edit':
      state.editingTaskId = null;
      renderApp();
      break;

    default:
      break;
  }
}

/**
 * Keydown handler for inline editing within event delegation
 * @param {KeyboardEvent} event 
 */
function handleTaskListKeydown(event) {
  if (event.target.classList.contains('edit-task-input')) {
    const taskItem = event.target.closest('.task-item');
    const taskId = taskItem ? taskItem.dataset.id : null;

    if (event.key === 'Enter') {
      event.preventDefault();
      if (taskId) {
        submitInlineEdit(taskItem, taskId);
      }
    } else if (event.key === 'Escape') {
      state.editingTaskId = null;
      renderApp();
    }
  }
}

/**
 * Helper to submit inline editing changes
 * @param {HTMLElement} taskItem 
 * @param {string} taskId 
 */
function submitInlineEdit(taskItem, taskId) {
  const editInput = taskItem.querySelector('.edit-task-input');
  if (editInput) {
    updateTask(taskId, editInput.value);
  }
}
