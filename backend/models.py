from datetime import datetime, date


VALID_PRIORITIES = ("Low", "Medium", "High")
VALID_STATUSES = ("Pending", "Completed")
VALID_CATEGORIES = ("", "Work", "Personal", "Health", "Finance", "Education", "Shopping", "Other")


def validate_task(data, require_title=True):
    """Validate task input data. Returns (cleaned_data, error_message)."""
    errors = []

    title = data.get("title", "").strip() if data.get("title") is not None else ""
    if require_title and not title:
        errors.append("Title is required.")

    description = data.get("description", "").strip() if data.get("description") is not None else ""

    due_date = data.get("due_date")
    if due_date:
        due_date = due_date.strip()
        try:
            datetime.strptime(due_date, "%Y-%m-%d")
        except ValueError:
            errors.append("Due date must be in YYYY-MM-DD format.")
    else:
        due_date = None

    priority = data.get("priority", "Medium").strip()
    if priority not in VALID_PRIORITIES:
        errors.append(f"Priority must be one of: {', '.join(VALID_PRIORITIES)}.")

    category = data.get("category", "").strip()

    if errors:
        return None, errors

    cleaned = {
        "title": title,
        "description": description,
        "due_date": due_date,
        "priority": priority,
        "category": category,
    }
    return cleaned, None


def task_to_dict(row):
    """Convert a sqlite3.Row to a plain dictionary with an overdue flag."""
    task = dict(row)
    task["is_overdue"] = False
    if task["due_date"] and task["status"] == "Pending":
        try:
            due = datetime.strptime(task["due_date"], "%Y-%m-%d").date()
            task["is_overdue"] = due < date.today()
        except ValueError:
            pass
    return task
