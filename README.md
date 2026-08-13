# Interactive To-Do List Application

A modern, responsive, client-side To-Do List application built with pure Vanilla JavaScript (ES6+), HTML5, and CSS3. Demonstrating advanced DOM manipulation, centralized state management, `window.localStorage` data persistence, full CRUD operations, and efficient event delegation.

---

## 🚀 Features

- **Full CRUD Support**: Create, Read, Update (text & completion status), and Delete tasks.
- **Centralized State Management**: Single source of truth driving the UI reactively.
- **`window.localStorage` Persistence**: Tasks automatically persist across browser refreshes with graceful error recovery for malformed data.
- **Event Delegation**: Single event listener attached to the parent element for optimized dynamic element handling.
- **Dynamic Task Filtering**: Filter tasks dynamically by **All**, **Active**, and **Completed** without page reloads.
- **Task Statistics**: Real-time counter showing Total, Active, and Completed task totals.
- **Inline Task Editing**: Edit tasks directly in-place with Keyboard support (`Enter` to save, `Escape` to cancel).
- **Clear Completed**: One-click action to remove all completed tasks.
- **Dynamic Empty States**: Contextual empty-state messages for each filter view.
- **Modern Glassmorphic UI**: Polished dark theme with smooth micro-animations and accessibility features.
- **Security & XSS Prevention**: All user input rendered safely using `textContent` and SVG DOM APIs.

---

## 🛠️ Technologies Used

- **HTML5**: Semantic document structure with accessible ARIA attributes.
- **CSS3**: Modern layout using Flexbox, CSS Grid, custom properties (CSS variables), glassmorphism effects, and keyframe animations.
- **Vanilla JavaScript (ES6+)**: Module pattern, arrow functions, template strings, `DOM` APIs, and `window.localStorage`.

---

## 📑 Application Architecture

### 1. Centralized State Management

The application utilizes a single global `state` object that acts as the single source of truth for the user interface.

```js
const state = {
  tasks: [],
  filter: 'all', // 'all' | 'active' | 'completed'
  editingTaskId: null
};
```

#### Workflow Cycle:
1. User action triggers a state modification function (`addTask`, `toggleTask`, `updateTask`, `deleteTask`, `setFilter`).
2. The state modification function updates `state.tasks` or `state.filter`.
3. `saveTasks()` writes the updated state to `window.localStorage`.
4. `renderApp()` re-renders the DOM nodes and stats based on the updated state.

---

### 2. CRUD Implementation Details

- **Create (`addTask(text)`)**:
  Validates non-empty input, generates a unique ID timestamp, constructs a task object, prepends it to state, updates `localStorage`, and re-renders the UI.
- **Read (`loadTasks()`)**:
  Safely reads `todoTasks` from `localStorage` inside a `try...catch` block. Validates data structure and defaults to an empty array `[]` if missing or corrupted.
- **Update (`toggleTask(id)` & `updateTask(id, text)`)**:
  - `toggleTask`: Inverts the `completed` boolean property.
  - `updateTask`: Validates inline edit input, updates text description, exits edit mode, and saves state.
- **Delete (`deleteTask(id)` & `clearCompleted()`)**:
  Applies exit animations to the DOM element and removes task objects from `state.tasks`.

---

### 3. Event Delegation Pattern

To avoid creating duplicate event listeners for dynamically added tasks (which can cause memory leaks and performance degradation), **Event Delegation** is used.

- A single event listener is attached to the parent `#task-list` container (`<ul>`).
- When a click or keydown event fires, `event.target.closest()` identifies the clicked button, checkbox, or input field.
- Dynamic actions (`toggle`, `edit`, `delete`, `save-edit`, `cancel-edit`) are dispatched based on `data-action` attributes.

```js
// Single listener on parent container
taskListContainer.addEventListener('click', (event) => {
  const taskItem = event.target.closest('.task-item');
  const actionTarget = event.target.closest('[data-action]');
  if (!taskItem || !actionTarget) return;

  const taskId = taskItem.dataset.id;
  const action = actionTarget.dataset.action;

  if (action === 'toggle') toggleTask(taskId);
  if (action === 'edit') editTaskMode(taskId);
  if (action === 'delete') deleteTask(taskId);
});
```

---

### 4. `window.localStorage` Data Persistence

Tasks are saved under the storage key `todoTasks`.

- **On Load**: `loadTasks()` parses `localStorage.getItem('todoTasks')`.
- **On Change**: Every CRUD operation calls `saveTasks()`.
- **Error Handling**: Gracefully catches JSON parsing errors or corrupted entries without breaking the app.

---

## 📁 Project Structure

```
/
├── index.html   # Main HTML structure with semantic elements & ARIA tags
├── style.css    # Complete stylesheet with modern UI styling & animations
├── script.js     # State management, DOM manipulation, & event delegation
└── README.md    # Technical documentation and architecture guide
```

---

## 🏃 How to Run the Project

1. Clone or download the project files into a folder.
2. Open `index.html` directly in any standard browser (Chrome, Firefox, Edge, Safari).
3. No build tools, Node.js environment, or HTTP server required.

---

## 🧪 Verification & Testing Checklist

- [x] Web page opens without console errors.
- [x] Adding a task works via "Add Task" button or `Enter` key.
- [x] Empty task inputs display validation warnings.
- [x] Tasks persist across browser refreshes (`localStorage`).
- [x] Checkboxes toggle task completion with visual strikethrough.
- [x] Inline edit mode allows modifying task text (`Enter` to save, `Escape` to cancel).
- [x] Dynamic filters (**All**, **Active**, **Completed**) update without page reload.
- [x] Clear Completed removes finished tasks.
- [x] Contextual empty states display when no tasks match current filter.
- [x] Mobile responsive layout works smoothly on mobile, tablet, and desktop screens.
