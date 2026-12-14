# TaskFlow — Task Management Web Application

A modern, full-stack Task Management Web Application built with HTML/CSS/JavaScript frontend and Python Flask backend. Features a premium SaaS-style dashboard with dark mode, categories, real-time statistics, and full CRUD operations.

## Features

- **Create tasks** with title, description, due date, priority, and category
- **Edit, complete/undo, and delete** tasks with confirmation dialogs
- **Filter tasks** by All, Pending, and Completed
- **Search tasks** by title, description, or category
- **Sort tasks** by date, priority, newest, or oldest
- **Categories** — Work, Personal, Health, Finance, Education, Shopping, Other
- **Dashboard statistics** — Total, Pending, Completed, and Overdue counts
- **Completion progress bar** with animated fill
- **Overdue task highlighting** with visual indicators
- **Dark mode** toggle with persistent preference
- **Responsive design** — works on desktop, tablet, and mobile
- **Keyboard shortcuts** — `/` to search, `Ctrl+N` for new task, `Esc` to close
- **Toast notifications** for success and error feedback
- **Smooth animations** and hover effects throughout

## Technology Stack

| Layer      | Technology              |
|------------|------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript |
| Backend    | Python Flask            |
| Database   | SQLite                  |
| API        | RESTful JSON API        |
| Testing    | pytest                  |

## Project Structure

```
task-manager/
├── backend/
│   ├── app.py              # Flask application & API routes
│   ├── database.py         # SQLite connection & initialization
│   └── models.py           # Task validation & helper functions
├── frontend/
│   ├── index.html          # Dashboard UI
│   ├── style.css           # Premium SaaS styling
│   └── script.js           # Frontend logic & API calls
├── database/               # SQLite database (auto-created)
├── tests/
│   └── test_api.py         # Automated API tests (15 tests)
├── screenshots/            # Project screenshots
├── test_cases.md           # Manual test cases document
├── requirements.txt        # Python dependencies
├── README.md               # Project documentation
└── .gitignore              # Git ignore rules
```

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Git

### Steps

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd task-manager
   ```

2. **Create a virtual environment**
   ```bash
   python3 -m venv venv
   source venv/bin/activate    # Linux/Mac
   venv\Scripts\activate       # Windows
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## How to Run

1. **Start the backend server**
   ```bash
   cd backend
   python app.py
   ```

2. **Open in your browser**
   ```
   http://127.0.0.1:5001
   ```

   The Flask server serves both the API and the frontend from a single URL. The SQLite database is created automatically on first run.

## API Endpoints

| Method | Endpoint                   | Description              |
|--------|---------------------------|--------------------------|
| POST   | `/tasks`                  | Create a new task        |
| GET    | `/tasks`                  | Get all tasks            |
| GET    | `/tasks?status=Pending`   | Filter by status         |
| GET    | `/tasks?search=keyword`   | Search tasks             |
| GET    | `/tasks/<id>`             | Get a single task        |
| POST   | `/tasks/<id>`             | Update a task            |
| POST   | `/tasks/<id>/complete`    | Toggle task completion   |
| POST   | `/tasks/<id>/delete`      | Delete a task            |

### Example — Create a Task

```bash
curl -X POST http://127.0.0.1:5001/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "due_date": "2026-12-20",
    "priority": "Medium",
    "category": "Shopping"
  }'
```

### Response

```json
{
  "id": 1,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "due_date": "2026-12-20",
  "priority": "Medium",
  "category": "Shopping",
  "status": "Pending",
  "is_overdue": false,
  "created_at": "2026-12-14T08:00:00+00:00"
}
```

## Database

- **Engine:** SQLite
- **File:** `database/tasks.db` (auto-created on first run)
- **Table:** `tasks`

| Column      | Type    | Details                              |
|-------------|---------|--------------------------------------|
| id          | INTEGER | Primary key, auto-increment          |
| title       | TEXT    | Required                             |
| description | TEXT    | Optional, defaults to empty string   |
| due_date    | TEXT    | Optional, format YYYY-MM-DD          |
| priority    | TEXT    | Low, Medium, or High                 |
| category    | TEXT    | Optional task category               |
| status      | TEXT    | Pending or Completed                 |
| created_at  | TEXT    | ISO timestamp, auto-set on creation  |

## Running Tests

```bash
# From the project root directory
python -m pytest tests/test_api.py -v
```

15 automated tests cover all API endpoints, validation, search, filtering, and edge cases.

## Screenshots

*Add screenshots to the `screenshots/` folder and reference them here.*

## Author

Built as part of the Skillinf Full Stack Web Development Internship (Week 1).
