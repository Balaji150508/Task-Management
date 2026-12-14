# Test Cases — TaskFlow Task Management App

## Automated API Tests (test_api.py)

| Test ID | Scenario | Expected Result | Status |
|---------|----------|----------------|--------|
| TC-01 | Create a task with valid data | Task created with status 201, returns task JSON | PASS |
| TC-02 | Create a task with empty title | Returns 400 with "Title is required" error | PASS |
| TC-03 | Get all tasks | Returns 200 with array of all tasks | PASS |
| TC-04 | Get a single task by ID | Returns 200 with matching task | PASS |
| TC-05 | Get a non-existent task | Returns 404 with "Task not found" error | PASS |
| TC-06 | Update an existing task | Returns 200 with updated fields | PASS |
| TC-07 | Mark a task as completed | Status changes to "Completed" | PASS |
| TC-08 | Undo task completion | Status reverts to "Pending" | PASS |
| TC-09 | Delete a task | Returns 200, task no longer retrievable | PASS |
| TC-10 | Search tasks by keyword | Only matching tasks returned | PASS |
| TC-11 | Filter tasks by status | Only tasks with matching status returned | PASS |
| TC-12 | Get tasks when list is empty | Returns 200 with empty array | PASS |
| TC-13 | Overdue flag on past-due task | is_overdue is true for past due dates | PASS |
| TC-14 | Invalid priority value | Returns 400 with validation error | PASS |
| TC-15 | Invalid date format | Returns 400 with validation error | PASS |

## Manual UI Tests

| Test ID | Scenario | Steps | Expected Result | Actual Result |
|---------|----------|-------|----------------|---------------|
| MT-01 | Create a task | Click "New Task", fill form, click "Create Task" | Task appears in list, success toast shown, stats update | PASS |
| MT-02 | Create task without title | Click "New Task", leave title empty, submit | Error message "Title is required" shown below title field | PASS |
| MT-03 | Edit a task | Hover task, click edit icon, modify fields, save | Task updated in list, success toast shown | PASS |
| MT-04 | Mark task completed | Click the circle checkbox on a task | Task fades, checkbox fills with gradient, stats update | PASS |
| MT-05 | Undo completion | Click the checkbox on a completed task | Task returns to normal, status reverts to Pending | PASS |
| MT-06 | Delete a task | Hover task, click trash icon, confirm in dialog | Task removed from list, success toast, stats update | PASS |
| MT-07 | Cancel delete | Click trash icon, then click "Cancel" | Task remains, dialog closes | PASS |
| MT-08 | Filter: All | Click "All Tasks" in sidebar | All tasks displayed | PASS |
| MT-09 | Filter: Pending | Click "Pending" in sidebar | Only pending tasks shown | PASS |
| MT-10 | Filter: Completed | Click "Completed" in sidebar | Only completed tasks shown | PASS |
| MT-11 | Search by title | Type a keyword in search box | Only matching tasks displayed | PASS |
| MT-12 | Search by description | Type a description keyword | Matching tasks shown | PASS |
| MT-13 | Clear search | Clear search input or press Esc | All tasks shown again | PASS |
| MT-14 | Sort by newest | Select "Newest First" in sort menu | Tasks ordered by creation (newest on top) | PASS |
| MT-15 | Sort by priority | Select "Priority (High to Low)" | High priority tasks shown first | PASS |
| MT-16 | Sort by due date | Select "Due Date (Earliest)" | Tasks ordered by due date ascending | PASS |
| MT-17 | Overdue highlighting | Create a task with past due date | Task card has red left border and red due badge | PASS |
| MT-18 | Category assignment | Create task with category "Work" | Category badge shown on task card | PASS |
| MT-19 | Category sidebar | Add tasks with different categories | Categories appear in sidebar with counts | PASS |
| MT-20 | Dark mode toggle | Click dark mode button in sidebar | UI switches to dark theme, preference saved | PASS |
| MT-21 | Dark mode persistence | Enable dark mode, refresh page | Dark mode remains active | PASS |
| MT-22 | Progress bar | Complete some tasks | Progress bar fills proportionally, percentage updates | PASS |
| MT-23 | Dashboard stats | Add/complete/delete tasks | All 4 stat cards update with animated counting | PASS |
| MT-24 | Keyboard: / to search | Press / key | Search input is focused | PASS |
| MT-25 | Keyboard: Esc | Press Esc with modal open | Modal closes | PASS |
| MT-26 | Data persistence (refresh) | Add tasks, refresh browser | All tasks still present | PASS |
| MT-27 | Data persistence (restart) | Add tasks, restart backend server | All tasks still present | PASS |
| MT-28 | Responsive: Desktop | View on desktop (>1024px) | Full sidebar, 4-column stats, all features visible | PASS |
| MT-29 | Responsive: Tablet | View on tablet (768-1024px) | 2-column stats, sidebar collapses | PASS |
| MT-30 | Responsive: Mobile | View on mobile (<480px) | Hamburger menu, stacked layout, touch-friendly buttons | PASS |
| MT-31 | Empty state | Delete all tasks | "No tasks yet" message with floating illustration | PASS |
| MT-32 | Toast notifications | Perform create/edit/delete actions | Toast appears top-right, auto-dismisses after 3s | PASS |
