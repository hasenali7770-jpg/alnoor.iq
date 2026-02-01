"use client";
import { useEffect, useState } from "react";
import { api } from "../../../../../lib/api";

type Lesson = { id:string; order:number; titleAr:string; freePreview:boolean; };

export default function Lessons({ params }: { params: { id: string } }) {
  const [list,setList]=useState<Lesson[]>([]);
  const [msg,setMsg]=useState("");
  const [form,setForm]=useState<any>({order:1,titleAr:"",titleEn:"",bunnyVideoId:"",videoUrl:"",freePreview:false});

  async function load(){
    try{
      const data = await api(`/admin/lessons?courseId=${params.id}`);
      setList(data.lessons || []);
    }catch(e:any){ setMsg(e.message); }
  }
  useEffect(()=>{ load(); },[params.id]);

  async function create(e:any){
    e.preventDefault();
    setMsg("");
    try{
      await api("/admin/lessons",{method:"POST",body:JSON.stringify({
        courseId: params.id,
        order: Number(form.order||1),
        titleAr: form.titleAr,
        titleEn: form.titleEn || null,
        bunnyVideoId: form.bunnyVideoId || null,
        videoUrl: form.videoUrl || null,
        freePreview: !!form.freePreview
      })});
      setForm({order:1,titleAr:"",titleEn:"",bunnyVideoId:"",videoUrl:"",freePreview:false});
      await load();
    }catch(e:any){ setMsg(e.message); }
  }

  async function del(id:string){
    if(!confirm("Delete lesson?")) return;
    try{ await api(`/admin/lessons/${id}`,{method:"DELETE"}); await load(); }catch(e:any){ alert(e.message); }
  }

  return (
    <div>
      <h1>Lessons</h1>

      <form onSubmit={create} className="card" style={{padding:16, maxWidth:760}}>
        <div className="grid grid2">
          <div><div style={{color:"var(--muted)"}}>Order</div><input className="input" type="number" value={form.order} onChange={e=>setForm({...form,order:Number(e.target.value)})} /></div>
          <div><div style={{color:"var(--muted)"}}>Free Preview</div><label style={{display:"flex",gap:10,alignItems:"center",marginTop:10}}><input type="checkbox" checked={form.freePreview} onChange={e=>setForm({...form,freePreview:e.target.checked})} /><span style={{color:"var(--muted)"}}>Yes</span></label></div>
          <div><div style={{color:"var(--muted)"}}>Title AR</div><input className="input" value={form.titleAr} onChange={e=>setForm({...form,titleAr:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Title EN</div><input className="input" value={form.titleEn} onChange={e=>setForm({...form,titleEn:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Bunny Video ID</div><input className="input" value={form.bunnyVideoId} onChange={e=>setForm({...form,bunnyVideoId:e.target.value})} placeholder="optional" /></div>
          <div><div style={{color:"var(--muted)"}}>External Video URL</div><input className="input" value={form.videoUrl} onChange={e=>setForm({...form,videoUrl:e.target.value})} placeholder="optional" /></div>
        </div>
        <div style={{marginTop:14,display:"flex",gap:10}}>
          <button className="btn btnPrimary" type="submit">Add Lesson</button>
          {msg ? <span style={{color:"var(--muted)"}}>{msg}</span> : null}
        </div>
      </form>

      <div className="card" style={{padding:12, marginTop:14}}>
        <div style={{display:"grid",gap:10}}>
          {list.map(l => (
            <div key={l.id} className="card" style={{padding:12, background:"var(--card)"}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:10}}>
                <div>
                  <div style={{fontWeight:900}}>{l.order}. {l.titleAr}</div>
                  <div style={{color:"var(--muted)",fontSize:12}}>{l.freePreview ? "preview" : "locked"}</div>
                </div>
                <button className="btn" onClick={()=>del(l.id)}>Delete</button>
              </div>
            </div>
          ))}
          {list.length===0 ? <div style={{color:"var(--muted)"}}>No lessons yet.</div> : null}
        </div>
      </div>
    </div>
  );
}
