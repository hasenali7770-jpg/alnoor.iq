"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

type Course = { id:string; slug:string; titleAr:string; priceIQD:number; order:number; };

export default function Courses() {
  const [list,setList]=useState<Course[]>([]);
  const [err,setErr]=useState("");

  async function load(){
    try{
      const data = await api("/admin/courses");
      setList(data.courses || []);
    }catch(e:any){ setErr(e.message); }
  }

  useEffect(()=>{ load(); }, []);

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
        <h1>Courses</h1>
        <Link className="btn btnPrimary" href="/dashboard/courses/new">+ New</Link>
      </div>
      {err ? <div className="card" style={{padding:14,color:"var(--muted)"}}>{err}</div> : null}
      <div className="card" style={{padding:12}}>
        <div style={{display:"grid",gap:10}}>
          {list.map(c => (
            <div key={c.id} className="card" style={{padding:12, background:"var(--card)"}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:10}}>
                <div>
                  <div style={{fontWeight:900}}>{c.titleAr}</div>
                  <div style={{color:"var(--muted)",fontSize:12}}>{c.slug} • {c.priceIQD} IQD • order {c.order}</div>
                </div>
                <div style={{display:"flex",gap:10}}>
                  <Link className="btn" href={`/dashboard/courses/${c.id}`}>Edit</Link>
                  <Link className="btn" href={`/dashboard/courses/${c.id}/lessons`}>Lessons</Link>
                </div>
              </div>
            </div>
          ))}
          {list.length===0 ? <div style={{color:"var(--muted)"}}>No courses yet.</div> : null}
        </div>
      </div>
    </div>
  );
}
