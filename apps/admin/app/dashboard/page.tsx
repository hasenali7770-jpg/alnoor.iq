"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function Overview() {
  const [stats,setStats]=useState<any>(null);
  const [err,setErr]=useState("");

  useEffect(() => {
    (async () => {
      try {
        const courses = await api("/admin/courses");
        setStats({ courses: courses.courses?.length || 0 });
      } catch (e:any) { setErr(e.message); }
    })();
  }, []);

  return (
    <div>
      <h1>Overview</h1>
      {err ? <div className="card" style={{padding:14,color:"var(--muted)"}}>{err}</div> : null}
      <div className="grid grid2">
        <div className="card" style={{padding:16}}>
          <div style={{color:"var(--muted)"}}>Courses</div>
          <div style={{fontSize:32,fontWeight:900}}>{stats?.courses ?? "-"}</div>
        </div>
        <div className="card" style={{padding:16}}>
          <div style={{color:"var(--muted)"}}>Brand</div>
          <div style={{fontSize:18,fontWeight:900}}>هدوء + طبيعة</div>
        </div>
      </div>
    </div>
  );
}
