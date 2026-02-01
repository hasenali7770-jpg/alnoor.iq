"use client";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

export default function SiteSettings() {
  const [form,setForm]=useState<any>({});
  const [msg,setMsg]=useState("");

  useEffect(()=>{(async()=>{
    try{
      const data = await api("/admin/site-settings");
      setForm(data.settings || {});
    }catch(e:any){ setMsg(e.message); }
  })();},[]);

  async function save(e:any){
    e.preventDefault();
    setMsg("");
    try{
      await api("/admin/site-settings",{method:"PUT",body:JSON.stringify(form)});
      setMsg("Saved ✅");
    }catch(e:any){ setMsg(e.message); }
  }

  return (
    <div>
      <h1>Site Settings</h1>
      <form onSubmit={save} className="card" style={{padding:16, maxWidth:760}}>
        <div className="grid grid2">
          <div><div style={{color:"var(--muted)"}}>Site Title AR</div><input className="input" value={form.siteTitleAr||""} onChange={e=>setForm({...form,siteTitleAr:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Site Title EN</div><input className="input" value={form.siteTitleEn||""} onChange={e=>setForm({...form,siteTitleEn:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Hero Title AR</div><input className="input" value={form.heroTitleAr||""} onChange={e=>setForm({...form,heroTitleAr:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Hero Title EN</div><input className="input" value={form.heroTitleEn||""} onChange={e=>setForm({...form,heroTitleEn:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>WhatsApp (digits)</div><input className="input" value={form.whatsapp||""} onChange={e=>setForm({...form,whatsapp:e.target.value})} placeholder="9647xxxxxxxxx" /></div>
          <div><div style={{color:"var(--muted)"}}>Instagram</div><input className="input" value={form.instagram||""} onChange={e=>setForm({...form,instagram:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Facebook</div><input className="input" value={form.facebook||""} onChange={e=>setForm({...form,facebook:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Telegram</div><input className="input" value={form.telegram||""} onChange={e=>setForm({...form,telegram:e.target.value})} /></div>
          <div><div style={{color:"var(--muted)"}}>Primary Color</div><input className="input" value={form.primaryColor||""} onChange={e=>setForm({...form,primaryColor:e.target.value})} placeholder="#2f9e83" /></div>
          <div><div style={{color:"var(--muted)"}}>Secondary Color</div><input className="input" value={form.secondaryColor||""} onChange={e=>setForm({...form,secondaryColor:e.target.value})} /></div>
        </div>
        <div style={{marginTop:14,display:"flex",gap:10}}>
          <button className="btn btnPrimary" type="submit">Save</button>
          {msg ? <span style={{color:"var(--muted)"}}>{msg}</span> : null}
        </div>
      </form>
    </div>
  );
}
