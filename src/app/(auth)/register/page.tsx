"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Member");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();
      if (res.ok) {
        login(data.user);
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", width: "100%" }}>
      <div className="glass-panel" style={{ width: "100%", maxWidth: "450px" }}>
        <h2 style={{ fontSize: "28px", fontWeight: "700", marginBottom: "24px", textAlign: "center" }}>Create Account</h2>
        
        {error && (
          <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--danger)", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px", border: "1px solid var(--danger)" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="label">Full Name</label>
          <input 
            type="text" 
            className="input" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required 
            placeholder="John Doe"
          />

          <label className="label">Email Address</label>
          <input 
            type="email" 
            className="input" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            placeholder="john@example.com"
          />

          <label className="label">Password</label>
          <input 
            type="password" 
            className="input" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            placeholder="••••••••"
          />

          <label className="label">Account Role</label>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Member">Team Member</option>
            <option value="Admin">Administrator</option>
          </select>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "8px", padding: "12px" }} disabled={loading}>
            {loading ? <div className="loader"></div> : "Sign Up"}
          </button>
        </form>

        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "var(--text-secondary)" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--accent)", fontWeight: "600" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
