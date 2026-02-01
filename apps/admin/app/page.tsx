"use client";
import { useState } from "react";
import { api } from "../lib/api";

export default function AdminLogin() {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [msg,setMsg]=useState("");

  async function onSubmit(e:any){
    e.preventDefault();
    setMsg("");
    try{
      const data = await api("/auth/login",{method:"POST",body:JSON.stringify({email,password})});
      if(data.role !== "ADMIN"){ setMsg("هذا الحساب ليس Admin"); return; }
      localStorage.setItem("admin_token", data.token);
      window.location.href="/dashboard";
    }catch(err:any){
      setMsg(err.message);
    }
  }

  return (
    <div className="container" style={{maxWidth:520}}>
      <h1>Dashboard Login</h1>
      <form onSubmit={onSubmit} className="card" style={{padding:18}}>
        <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Admin Email" />
        <div style={{height:10}} />
        <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />
        <div style={{height:12}} />
        <button className="btn btnPrimary" type="submit">Login</button>
        {msg ? <div style={{marginTop:12,color:"var(--muted)"}}>{msg}</div> : null}
      </form>
      <p style={{color:"var(--muted)",marginTop:12}}>Default admin is taken from API env: ADMIN_EMAIL / ADMIN_PASSWORD.</p>
    </div>
  );
}
