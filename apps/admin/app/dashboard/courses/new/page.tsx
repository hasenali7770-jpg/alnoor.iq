"use client";
import { useState } from "react";
import { api } from "../../../../lib/api";

export default function NewCourse() {
  const [form,setForm]=useState({slug:"",titleAr:"",titleEn:"",shortAr:"",shortEn:"",priceIQD:0,order:1,coverImage:""});
  const [msg,setMsg]=useState("");

  async function onSubmit(e:any){
    e.preventDefault();
    setMsg("");
    try{
      await api("/admin/courses",{method:"POST",body:JSON.stringify({
        slug: form.slug,
        titleAr: form.titleAr,
        titleEn: form.titleEn || null,
        shortAr: form.shortAr || null,
        shortEn: form.shortEn || null,
        priceIQD: Number(form.priceIQD||0),
        order: Number(form.order||1),
        coverImage: form.coverImage ? form.coverImage : null
      })});
      window.location.href="/dashboard/courses";
    }catch(err:any){ setMsg(err.message); }
  }

  return (
    <div>
      <h1>New Course</h1>
      <form onSubmit={onSubmit} className="card" style={{padding:16, maxWidth:760}}>
        <div className="grid grid2">
          <div>
            <div style={{color:"var(--muted)"}}>Slug</div>
            <input className="input" value={form.slug} onChange={e=>setForm({...form,slug:e.target.value})} placeholder="example-course" />
          </div>
          <div>
            <div style={{color:"var(--muted)"}}>Price (IQD)</div>
            <input className="input" type="number" value={form.priceIQD} onChange={e=>setForm({...form,priceIQD:Number(e.target.value)})} />
          </div>
          <div>
            <div style={{color:"var(--muted)"}}>Title AR</div>
            <input className="input" value={form.titleAr} onChange={e=>setForm({...form,titleAr:e.target.value})} />
          </div>
          <div>
            <div style={{color:"var(--muted)"}}>Title EN</div>
            <input className="input" value={form.titleEn} onChange={e=>setForm({...form,titleEn:e.target.value})} />
          </div>
          <div>
            <div style={{color:"var(--muted)"}}>Order</div>
            <input className="input" type="number" value={form.order} onChange={e=>setForm({...form,order:Number(e.target.value)})} />
          </div>
          <div>
            <div style={{color:"var(--muted)"}}>Cover Image URL</div>
            <input className="input" value={form.coverImage} onChange={e=>setForm({...form,coverImage:e.target.value})} placeholder="https://..." />
          </div>
        </div>

        <div style={{marginTop:12}}>
          <div style={{color:"var(--muted)"}}>Short AR</div>
          <textarea className="input" style={{minHeight:90}} value={form.shortAr} onChange={e=>setForm({...form,shortAr:e.target.value})} />
        </div>
        <div style={{marginTop:12}}>
          <div style={{color:"var(--muted)"}}>Short EN</div>
          <textarea className="input" style={{minHeight:90}} value={form.shortEn} onChange={e=>setForm({...form,shortEn:e.target.value})} />
        </div>

        <div style={{marginTop:14,display:"flex",gap:10}}>
          <button className="btn btnPrimary" type="submit">Create</button>
          <button className="btn" type="button" onClick={()=>history.back()}>Cancel</button>
        </div>
        {msg ? <div style={{marginTop:12,color:"var(--muted)"}}>{msg}</div> : null}
      </form>
    </div>
  );
}
