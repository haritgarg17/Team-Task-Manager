"use client";

import { useEffect, useState, use } from "react";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Task = {
  id: string;
  title: string;
  description: string;
  status: string;
  dueDate: string | null;
  assigneeId: string | null;
  assignee: { id: string, name: string } | null;
};

type Project = {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
};

type User = {
  id: string;
  name: string;
};

export default function ProjectDetails({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;
  const [project, setProject] = useState<Project | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", status: "TODO", dueDate: "", assigneeId: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) {
        if (res.status === 404) router.push('/projects');
        return;
      }
      const data = await res.json();
      setProject(data.project);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchProject();
    fetchUsers();
  }, [projectId]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: any = { ...newTask, projectId };
      if (!payload.assigneeId) delete payload.assigneeId;
      if (!payload.dueDate) delete payload.dueDate;

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setTaskModalOpen(false);
        setNewTask({ title: "", description: "", status: "TODO", dueDate: "", assigneeId: "" });
        fetchProject();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) fetchProject();
    } catch (error) {
      console.error(error);
    }
  };

  const updateTaskAssignee = async (taskId: string, assigneeId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assigneeId: assigneeId || null }),
      });
      if (res.ok) fetchProject();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="loader"></div>;
  if (!project) return <div>Project not found</div>;

  return (
    <div>
      <div style={{ marginBottom: "16px" }}>
        <Link href="/projects" style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
          &larr; Back to Projects
        </Link>
      </div>

      <div className="header" style={{ marginBottom: "16px" }}>
        <div>
          <h1 className="title">{project.name}</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>{project.description}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setTaskModalOpen(true)}>
          + Add Task
        </button>
      </div>

      <div className="table-container" style={{ marginTop: "32px" }}>
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Description</th>
              <th>Assignee</th>
              <th>Status</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {project.tasks.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "32px" }}>
                  No tasks created yet.
                </td>
              </tr>
            ) : (
              project.tasks.map((task) => (
                <tr key={task.id}>
                  <td style={{ fontWeight: "500" }}>{task.title}</td>
                  <td style={{ color: "var(--text-secondary)" }}>{task.description || "-"}</td>
                  <td>
                    <select 
                      className="input" 
                      style={{ marginBottom: 0, padding: "6px 12px", width: "auto" }}
                      value={task.assigneeId || ""}
                      onChange={(e) => updateTaskAssignee(task.id, e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </td>
                  <td>
                    <select 
                      className="input" 
                      style={{ marginBottom: 0, padding: "6px 12px", width: "auto" }}
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </td>
                  <td>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isTaskModalOpen && (
        <div className="modal-overlay" onClick={() => setTaskModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: "20px", marginBottom: "24px" }}>Add New Task</h2>
            <form onSubmit={handleCreateTask}>
              <label className="label">Task Title</label>
              <input 
                type="text" 
                className="input" 
                value={newTask.title} 
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} 
                required 
                placeholder="E.g. Design Homepage"
              />

              <label className="label">Description (Optional)</label>
              <textarea 
                className="input" 
                style={{ resize: "vertical", minHeight: "80px" }}
                value={newTask.description} 
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} 
                placeholder="Task details..."
              />

              <div style={{ display: "flex", gap: "16px" }}>
                <div style={{ flex: 1 }}>
                  <label className="label">Assignee (Optional)</label>
                  <select className="input" value={newTask.assigneeId} onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}>
                    <option value="">Unassigned</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label className="label">Due Date (Optional)</label>
                  <input 
                    type="date" 
                    className="input" 
                    value={newTask.dueDate} 
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} 
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "16px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setTaskModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Adding..." : "Add Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
