"use client";

import { useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  status: string;
  dueDate: string | null;
  project: { name: string };
  assignee: { name: string } | null;
};

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch("/api/tasks");
        const data = await res.json();
        if (res.ok) {
          setTasks(data.tasks);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'TODO': return 'status-todo';
      case 'IN_PROGRESS': return 'status-progress';
      case 'DONE': return 'status-done';
      default: return 'status-todo';
    }
  };

  const isOverdue = (dueDate: string | null, status: string) => {
    if (!dueDate || status === 'DONE') return false;
    return new Date(dueDate) < new Date();
  };

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'TODO').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    done: tasks.filter(t => t.status === 'DONE').length,
    overdue: tasks.filter(t => isOverdue(t.dueDate, t.status)).length,
  };

  if (loading) return <div className="loader"></div>;

  return (
    <div>
      <div className="header">
        <h1 className="title">Dashboard</h1>
      </div>

      <div className="grid" style={{ marginBottom: "32px" }}>
        <div className="card">
          <div style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "8px" }}>Total Tasks</div>
          <div style={{ fontSize: "32px", fontWeight: "700" }}>{stats.total}</div>
        </div>
        <div className="card">
          <div style={{ color: "var(--warning)", fontSize: "14px", marginBottom: "8px" }}>In Progress</div>
          <div style={{ fontSize: "32px", fontWeight: "700" }}>{stats.inProgress}</div>
        </div>
        <div className="card">
          <div style={{ color: "var(--success)", fontSize: "14px", marginBottom: "8px" }}>Completed</div>
          <div style={{ fontSize: "32px", fontWeight: "700" }}>{stats.done}</div>
        </div>
        <div className="card" style={{ borderColor: stats.overdue > 0 ? "var(--danger)" : "var(--border)" }}>
          <div style={{ color: "var(--danger)", fontSize: "14px", marginBottom: "8px" }}>Overdue</div>
          <div style={{ fontSize: "32px", fontWeight: "700" }}>{stats.overdue}</div>
        </div>
      </div>

      <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>Recent Tasks</h2>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Project</th>
              <th>Assignee</th>
              <th>Status</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "32px" }}>
                  No tasks found.
                </td>
              </tr>
            ) : (
              tasks.slice(0, 10).map((task) => {
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <tr key={task.id}>
                    <td style={{ fontWeight: "500" }}>{task.title}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{task.project.name}</td>
                    <td>{task.assignee ? task.assignee.name : <span style={{ color: "var(--text-secondary)" }}>Unassigned</span>}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(task.status)}`}>
                        {task.status.replace("_", " ")}
                      </span>
                      {overdue && <span className="status-badge status-overdue" style={{ marginLeft: "8px" }}>OVERDUE</span>}
                    </td>
                    <td style={{ color: overdue ? "var(--danger)" : "inherit" }}>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
