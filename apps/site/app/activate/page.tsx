"use client";
import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function Activate() {
  const [code,setCode]=useState("");
  const [msg,setMsg]=useState("");

  async function onSubmit(e:any){
    e.preventDefault();
    setMsg("");
    const token = localStorage.getItem("token");
    if(!token){ setMsg("سجّل دخول أولاً"); return; }

    const res = await fetch(`${API_BASE}/activate`,{
      method:"POST",
      headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token}` },
      body: JSON.stringify({code})
    });
    const data = await res.json();
    setMsg(res.ok ? "تم التفعيل ✅" : (data.message || "فشل"));
  }

  return (
    <div className="container">
      <h1>تفعيل كود / شراء</h1>
      <form onSubmit={onSubmit} className="card" style={{padding:16, maxWidth:520}}>
        <input value={code} onChange={e=>setCode(e.target.value)} placeholder="Activation Code" style={{width:"100%",padding:12,borderRadius:14,border:"1px solid var(--stroke)"}} />
        <div style={{height:12}} />
        <button className="btn btnPrimary" type="submit">تفعيل</button>
        {msg ? <div style={{marginTop:10,color:"var(--muted)"}}>{msg}</div> : null}
      </form>
    </div>
  );
}
