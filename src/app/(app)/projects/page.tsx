"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

type Project = {
  id: string;
  name: string;
  description: string;
  tasks: any[];
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [isModalOpen, setModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (res.ok) setProjects(data.projects);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProject),
      });
      if (res.ok) {
        setModalOpen(false);
        setNewProject({ name: "", description: "" });
        fetchProjects();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loader"></div>;

  return (
    <div>
      <div className="header">
        <h1 className="title">Projects</h1>
        {user?.role === "Admin" && (
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            + New Project
          </button>
        )}
      </div>

      <div className="grid">
        {projects.map((project) => (
          <Link href={`/projects/${project.id}`} key={project.id}>
            <div className="card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px" }}>{project.name}</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "16px", flex: 1 }}>
                {project.description || "No description provided."}
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--border)", paddingTop: "16px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  {project.tasks.length} Task{project.tasks.length !== 1 ? 's' : ''}
                </span>
                <span style={{ color: "var(--accent)", fontSize: "14px", fontWeight: "500" }}>View Details &rarr;</span>
              </div>
            </div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "64px", color: "var(--text-secondary)" }}>
            No projects found. {user?.role === "Admin" ? "Create one to get started." : "Ask an admin to create a project."}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: "20px", marginBottom: "24px" }}>Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <label className="label">Project Name</label>
              <input 
                type="text" 
                className="input" 
                value={newProject.name} 
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} 
                required 
                placeholder="E.g. Website Redesign"
              />

              <label className="label">Description (Optional)</label>
              <textarea 
                className="input" 
                style={{ resize: "vertical", minHeight: "100px" }}
                value={newProject.description} 
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} 
                placeholder="Briefly describe the project..."
              />

              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end", marginTop: "16px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
