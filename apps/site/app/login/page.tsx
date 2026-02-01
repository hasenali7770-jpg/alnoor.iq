"use client";
import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function Login() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [msg,setMsg]=useState("");

  async function onSubmit(e:any){
    e.preventDefault();
    setMsg("");
    const res = await fetch(`${API_BASE}/auth/login`,{
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({email,password})
    });
    const data = await res.json();
    if(!res.ok){ setMsg(data.message || "Error"); return; }
    localStorage.setItem("token", data.token);
    setMsg("تم تسجيل الدخول ✅");
  }

  return (
    <div className="container">
      <h1>تسجيل الدخول</h1>
      <form onSubmit={onSubmit} className="card" style={{padding:16, maxWidth:420}}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" style={{width:"100%",padding:12,borderRadius:14,border:"1px solid var(--stroke)"}} />
        <div style={{height:10}} />
        <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" type="password" style={{width:"100%",padding:12,borderRadius:14,border:"1px solid var(--stroke)"}} />
        <div style={{height:12}} />
        <button className="btn btnPrimary" type="submit">دخول</button>
        {msg ? <div style={{marginTop:10,color:"var(--muted)"}}>{msg}</div> : null}
      </form>
    </div>
  );
}
