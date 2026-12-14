from datetime import datetime, timezone

import os

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from database import get_connection, init_db
from models import validate_task, task_to_dict

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
CORS(app)


@app.after_request
def add_no_cache_headers(response):
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response


@app.route("/")
def serve_frontend():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/tasks", methods=["POST"])
def create_task():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be JSON."}), 400

    cleaned, errors = validate_task(data)
    if errors:
        return jsonify({"errors": errors}), 400

    created_at = datetime.now(timezone.utc).isoformat()
    conn = get_connection()
    cursor = conn.execute(
        """
        INSERT INTO tasks (title, description, due_date, priority, category, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'Pending', ?)
        """,
        (cleaned["title"], cleaned["description"], cleaned["due_date"],
         cleaned["priority"], cleaned["category"], created_at),
    )
    task_id = cursor.lastrowid
    conn.commit()

    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    return jsonify(task_to_dict(row)), 201


@app.route("/tasks", methods=["GET"])
def get_tasks():
    status_filter = request.args.get("status")
    search_query = request.args.get("search", "").strip()

    sql = "SELECT * FROM tasks"
    params = []
    conditions = []

    if status_filter in ("Pending", "Completed"):
        conditions.append("status = ?")
        params.append(status_filter)

    if search_query:
        conditions.append("(title LIKE ? OR description LIKE ? OR category LIKE ?)")
        like = f"%{search_query}%"
        params.extend([like, like, like])

    if conditions:
        sql += " WHERE " + " AND ".join(conditions)

    sql += " ORDER BY created_at DESC"

    conn = get_connection()
    rows = conn.execute(sql, params).fetchall()
    conn.close()
    return jsonify([task_to_dict(r) for r in rows]), 200


@app.route("/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    conn = get_connection()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Task not found."}), 404
    return jsonify(task_to_dict(row)), 200


@app.route("/tasks/<int:task_id>", methods=["PUT", "POST"])
def update_task(task_id):
    conn = get_connection()
    existing = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if not existing:
        conn.close()
        return jsonify({"error": "Task not found."}), 404

    data = request.get_json(silent=True)
    if not data:
        conn.close()
        return jsonify({"error": "Request body must be JSON."}), 400

    cleaned, errors = validate_task(data)
    if errors:
        conn.close()
        return jsonify({"errors": errors}), 400

    conn.execute(
        """
        UPDATE tasks SET title = ?, description = ?, due_date = ?, priority = ?, category = ?
        WHERE id = ?
        """,
        (cleaned["title"], cleaned["description"], cleaned["due_date"],
         cleaned["priority"], cleaned["category"], task_id),
    )
    conn.commit()

    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    return jsonify(task_to_dict(row)), 200


@app.route("/tasks/<int:task_id>/complete", methods=["PATCH", "POST"])
def toggle_complete(task_id):
    conn = get_connection()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Task not found."}), 404

    new_status = "Pending" if row["status"] == "Completed" else "Completed"
    conn.execute("UPDATE tasks SET status = ? WHERE id = ?", (new_status, task_id))
    conn.commit()

    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    return jsonify(task_to_dict(row)), 200


@app.route("/tasks/<int:task_id>/delete", methods=["POST"])
@app.route("/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    conn = get_connection()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Task not found."}), 404

    conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Task deleted successfully."}), 200


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5001)
