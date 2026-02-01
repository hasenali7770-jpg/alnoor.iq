"use client";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";

export default function EditCourse({ params }: { params: { id: string } }) {
  const [form,setForm]=useState<any>(null);
  const [msg,setMsg]=useState("");

  useEffect(()=>{(async()=>{
    try{
      const data = await api("/admin/courses");
      const c = (data.courses||[]).find((x:any)=>x.id===params.id);
      setForm(c ? {...c, coverImage: c.coverImage || ""} : null);
    }catch(e:any){ setMsg(e.message); }
  })();},[params.id]);

  async function onSave(e:any){
    e.preventDefault();
    setMsg("");
    try{
      await api(`/admin/courses/${params.id}`,{method:"PUT",body:JSON.stringify({
        slug: form.slug,
        titleAr: form.titleAr,
        titleEn: form.titleEn || null,
        shortAr: form.shortAr || null,
        shortEn: form.shortEn || null,
        priceIQD: Number(form.priceIQD||0),
        order: Number(form.order||1),
        coverImage: form.coverImage ? form.coverImage : null
      })});
      setMsg("Saved ✅");
    }catch(err:any){ setMsg(err.message); }
  }

  async function onDelete(){
    if(!confirm("Delete course?")) return;
    try{
      await api(`/admin/courses/${params.id}`,{method:"DELETE"});
      window.location.href="/dashboard/courses";
    }catch(e:any){ alert(e.message); }
  }

  if(!form) return <div className="card" style={{padding:14,color:"var(--muted)"}}>Loading...</div>

  return (
    <div>
      <h1>Edit Course</h1>
      <form onSubmit={onSave} className="card" style={{padding:16, maxWidth:760}}>
        <div className="grid grid2">
          <div><div style={{color:"var(--muted)"}}>Slug</div><input className="input" value={form.slug||""} onChange={e=>setForm({...form,slug:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Price IQD</div><input className="input" type="number" value={form.priceIQD||0} onChange={e=>setForm({...form,priceIQD:Number(e.target.value)})} /></div>
          <div><div style={{color:"var(--muted)"}}>Title AR</div><input className="input" value={form.titleAr||""} onChange={e=>setForm({...form,titleAr:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Title EN</div><input className="input" value={form.titleEn||""} onChange={e=>setForm({...form,titleEn:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Order</div><input className="input" type="number" value={form.order||1} onChange={e=>setForm({...form,order:Number(e.target.value)})} /></div>
          <div><div style={{color:"var(--muted)"}}>Cover Image URL</div><input className="input" value={form.coverImage||""} onChange={e=>setForm({...form,coverImage:e.target.value})} /></div>
        </div>
        <div style={{marginTop:12}}><div style={{color:"var(--muted)"}}>Short AR</div><textarea className="input" style={{minHeight:90}} value={form.shortAr||""} onChange={e=>setForm({...form,shortAr:e.target.value})} /></div>
        <div style={{marginTop:12}}><div style={{color:"var(--muted)"}}>Short EN</div><textarea className="input" style={{minHeight:90}} value={form.shortEn||""} onChange={e=>setForm({...form,shortEn:e.target.value})} /></div>
        <div style={{marginTop:14,display:"flex",gap:10}}>
          <button className="btn btnPrimary" type="submit">Save</button>
          <button className="btn" type="button" onClick={onDelete}>Delete</button>
        </div>
        {msg ? <div style={{marginTop:12,color:"var(--muted)"}}>{msg}</div> : null}
      </form>
    </div>
  );
}
