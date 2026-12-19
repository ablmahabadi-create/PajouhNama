// Action Planner page (§28). Tasks with priority, status, due dates.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";
import { listTasks, createTask, updateTask, deleteTask, toggleTaskDone } from "../services/personal.js";

export function render(route) {
  const L = getLang();
  const tasks = listTasks();
  return `
  <section class="planner-page">
    <div class="container">
      <h1>${icon("check-check", 24)} ${esc(t("planner.title"))}</h1>
      <p class="muted">${esc(t("planner.sub"))}</p>
      <div class="row row-wrap" style="margin-bottom:var(--sp-4)">
        <input type="text" id="new-task-title" placeholder="${esc(t("planner.newTask"))}" class="input" maxlength="200">
        <select id="new-task-priority" class="select">
          <option value="normal">${esc(t("planner.priorityNormal"))}</option>
          <option value="high">${esc(t("planner.priorityHigh"))}</option>
          <option value="low">${esc(t("planner.priorityLow"))}</option>
        </select>
        <input type="date" id="new-task-due" class="input ltr">
        <button type="button" class="btn btn-primary" id="add-task">${icon("plus", 16)} ${esc(t("planner.add"))}</button>
      </div>
      <div class="task-list">
        ${tasks.length ? tasks.map((task) => `
          <div class="task-item ${task.status === "done" ? "done" : ""}">
            <label class="check">
              <input type="checkbox" data-toggle-task="${esc(task.id)}" ${task.status === "done" ? "checked" : ""}>
              <span>${esc(task.title)}</span>
            </label>
            <span class="badge ${task.priority === "high" ? "badge-danger" : task.priority === "low" ? "badge-info" : "badge-neutral"}">${esc(t("planner.priority." + task.priority))}</span>
            ${task.dueDate ? `<span class="muted small">${esc(fmtShort(task.dueDate))}</span>` : ""}
            <button type="button" class="icon-btn" data-delete-task="${esc(task.id)}" aria-label="${esc(t("planner.delete"))}">${icon("x", 16)}</button>
          </div>
        `).join("") : `<div class="empty-state">${icon("check-check", 44)}<h2>${esc(t("planner.noTasks"))}</h2><p>${esc(t("planner.noTasksText"))}</p></div>`}
      </div>
    </div>
  </section>`;
}

export function bind(route) {
  document.getElementById("add-task")?.addEventListener("click", () => {
    const title = document.getElementById("new-task-title");
    const priority = document.getElementById("new-task-priority");
    const due = document.getElementById("new-task-due");
    if (!title?.value?.trim()) return;
    createTask({ title: title.value.trim(), priority: priority.value, dueDate: due.value || "" });
    title.value = "";
    due.value = "";
    location.reload();
  });
  document.querySelectorAll('[data-toggle-task]').forEach((b) => {
    b.addEventListener("change", () => {
      toggleTaskDone(b.dataset.toggleTask);
    });
  });
  document.querySelectorAll('[data-delete-task]').forEach((b) => {
    b.addEventListener("click", () => {
      if (confirm(t("planner.deleteConfirm"))) {
        deleteTask(b.dataset.deleteTask);
        location.reload();
      }
    });
  });
}

export function title() {
  return t("planner.title");
}