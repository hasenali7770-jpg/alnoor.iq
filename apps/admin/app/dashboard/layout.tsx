"use client";
import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div style={{fontWeight:900,fontSize:16,marginBottom:12}}>Esraa Al-Noor Admin</div>
        <nav style={{display:"grid",gap:10}}>
          <Link className="btn" href="/dashboard">Overview</Link>
          <Link className="btn" href="/dashboard/courses">Courses</Link>
          <Link className="btn" href="/dashboard/site-settings">Site Settings</Link>
          <button
            className="btn"
            onClick={() => {
              localStorage.removeItem("admin_token");
              window.location.href="/";
            }}
          >
            Logout
          </button>
        </nav>
      </aside>
      <main className="container">{children}</main>
    </div>
  );
}
