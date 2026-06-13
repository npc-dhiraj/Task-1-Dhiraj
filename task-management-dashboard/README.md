# TaskFlow - Modern Task Management Dashboard

A responsive SaaS-style **Task Management Dashboard** built using semantic **HTML5, CSS3, and Vanilla JavaScript**. Designed for a frontend internship evaluation, focusing on clean UI/UX, responsive layout grids, glassmorphic elements, local storage persistence, and accessible controls.

## Features

- **Dynamic Task CRUD**: Add, edit, check off, and delete tasks dynamically.
- **Responsive Layout System**:
  - **Mobile (<768px)**: Optimized single-column stacked layout, slide-out hamburger navigation overlay.
  - **Tablet (768px - 1023px)**: Two-column grid stats layout.
  - **Desktop (>=1024px)**: Fixed side navigation, four-column statistics row, split panel for tasks and progress widgets.
- **Glassmorphic Theme**: Sleek look using modern styling (`backdrop-filter`, harmonic gradients, smooth active status states).
- **Dark Mode**: Persistent dark theme that can be toggled in the header bar and saves the user's preference in `localStorage`.
- **Drag & Drop Reordering**: Reorder tasks in the dashboard list with smooth dragging and dropping (which updates the underlying state array order).
- **Search & Filtering**:
  - Combined search text filter (filters by title or description).
  - Dropdown priority filters (High, Medium, Low).
  - Sidebar category filters (Work, Personal, Study, Shopping) showing active task counts.
- **Productivity Progress Widgets**: Real-time progress bar calculation, completed task count indicator, task distribution statistics, and rotation of productivity quotes.
- **Animated Toast Alerts**: Sleek, non-intrusive bottom-right notifications for actions like task additions, completions, deletions, and dark mode toggles.

## Folder Structure

```plaintext
task-management-dashboard/
│
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/       (Folder placeholder for custom images)
│   └── icons/        (Folder placeholder for custom icon sets)
└── README.md
```

## Running the Dashboard

Since the project uses Vanilla HTML, CSS, and JS with zero external dependencies, running the application is straightforward:

1. **Option A (Double-click)**:
   Navigate to the directory `task-management-dashboard/` and open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari).
   
2. **Option B (Local Dev Server)**:
   If you use VS Code, you can install the **Live Server** extension, right-click `index.html`, and select **Open with Live Server**. Alternatively, run any static node-based server (e.g. `npx serve .` or `python -m http.server`).

## Accessibility & Code Practices

- **Semantic Tags**: Utilizes HTML5 elements like `<header>`, `<nav>`, `<aside>`, `<main>`, `<section>`, `<footer>`.
- **ARIA Standards**: Employs roles (`role="dialog"`), controls (`aria-controls`, `aria-expanded`), labels (`aria-label`, `aria-haspopup`), and error message containers (`aria-live="polite"`).
- **Inline SVGs**: Hand-crafted SVG vectors used inside buttons and cards to avoid bloating the site with heavy icon packs, ensuring fast page load speeds.
- **Validation**: Strict validation of task name, categories, and dates preventing erroneous, empty submits with clean visual red border flags.
