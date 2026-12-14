import sqlite3
import os

DATABASE_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "database",
    "tasks.db",
)


def get_connection():
    """Return a new SQLite connection with row factory enabled."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create the tasks table if it does not exist."""
    os.makedirs(os.path.dirname(DATABASE_PATH), exist_ok=True)
    conn = get_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS tasks (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            title       TEXT NOT NULL,
            description TEXT DEFAULT '',
            due_date    TEXT,
            priority    TEXT DEFAULT 'Medium',
            category    TEXT DEFAULT '',
            status      TEXT DEFAULT 'Pending',
            created_at  TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()
