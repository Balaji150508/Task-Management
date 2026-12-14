import sys
import os
import json
import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

import database
import app as flask_app


@pytest.fixture(autouse=True)
def setup_test_db(tmp_path):
    """Use a temporary database for each test."""
    db_path = str(tmp_path / "test_tasks.db")
    database.DATABASE_PATH = db_path
    database.init_db()
    yield
    if os.path.exists(db_path):
        os.remove(db_path)


@pytest.fixture
def client():
    flask_app.app.config["TESTING"] = True
    with flask_app.app.test_client() as c:
        yield c


def test_create_task(client):
    resp = client.post("/tasks", json={
        "title": "Test Task",
        "description": "A test",
        "due_date": "2026-12-25",
        "priority": "High",
    })
    assert resp.status_code == 201
    data = resp.get_json()
    assert data["title"] == "Test Task"
    assert data["status"] == "Pending"
    assert data["id"] == 1


def test_create_task_empty_title(client):
    resp = client.post("/tasks", json={"title": "", "priority": "Low"})
    assert resp.status_code == 400
    data = resp.get_json()
    assert "Title is required." in data["errors"]


def test_get_all_tasks(client):
    client.post("/tasks", json={"title": "Task 1", "priority": "Low"})
    client.post("/tasks", json={"title": "Task 2", "priority": "High"})
    resp = client.get("/tasks")
    assert resp.status_code == 200
    assert len(resp.get_json()) == 2


def test_get_single_task(client):
    client.post("/tasks", json={"title": "Find me", "priority": "Medium"})
    resp = client.get("/tasks/1")
    assert resp.status_code == 200
    assert resp.get_json()["title"] == "Find me"


def test_get_task_not_found(client):
    resp = client.get("/tasks/999")
    assert resp.status_code == 404


def test_update_task(client):
    client.post("/tasks", json={"title": "Original", "priority": "Low"})
    resp = client.put("/tasks/1", json={
        "title": "Updated",
        "description": "New desc",
        "due_date": "2026-12-31",
        "priority": "High",
    })
    assert resp.status_code == 200
    assert resp.get_json()["title"] == "Updated"
    assert resp.get_json()["priority"] == "High"


def test_complete_task(client):
    client.post("/tasks", json={"title": "Complete me", "priority": "Medium"})
    resp = client.patch("/tasks/1/complete")
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "Completed"


def test_undo_completion(client):
    client.post("/tasks", json={"title": "Toggle me", "priority": "Medium"})
    client.patch("/tasks/1/complete")
    resp = client.patch("/tasks/1/complete")
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "Pending"


def test_delete_task(client):
    client.post("/tasks", json={"title": "Delete me", "priority": "Low"})
    resp = client.delete("/tasks/1")
    assert resp.status_code == 200
    resp = client.get("/tasks/1")
    assert resp.status_code == 404


def test_search_tasks(client):
    client.post("/tasks", json={"title": "Buy groceries", "description": "Milk and eggs", "priority": "Low"})
    client.post("/tasks", json={"title": "Read book", "description": "Chapter 5", "priority": "Medium"})
    resp = client.get("/tasks?search=groceries")
    data = resp.get_json()
    assert len(data) == 1
    assert data[0]["title"] == "Buy groceries"


def test_filter_by_status(client):
    client.post("/tasks", json={"title": "Pending task", "priority": "Low"})
    client.post("/tasks", json={"title": "Done task", "priority": "High"})
    client.patch("/tasks/2/complete")

    pending = client.get("/tasks?status=Pending").get_json()
    assert len(pending) == 1
    assert pending[0]["title"] == "Pending task"

    completed = client.get("/tasks?status=Completed").get_json()
    assert len(completed) == 1
    assert completed[0]["title"] == "Done task"


def test_empty_task_list(client):
    resp = client.get("/tasks")
    assert resp.status_code == 200
    assert resp.get_json() == []


def test_overdue_flag(client):
    client.post("/tasks", json={
        "title": "Overdue task",
        "due_date": "2020-01-01",
        "priority": "High",
    })
    resp = client.get("/tasks/1")
    assert resp.get_json()["is_overdue"] is True


def test_invalid_priority(client):
    resp = client.post("/tasks", json={"title": "Bad priority", "priority": "Urgent"})
    assert resp.status_code == 400


def test_invalid_date_format(client):
    resp = client.post("/tasks", json={"title": "Bad date", "due_date": "12-25-2026", "priority": "Low"})
    assert resp.status_code == 400
