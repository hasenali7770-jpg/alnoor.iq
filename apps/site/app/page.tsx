import Link from "next/link";
import { apiGet } from "../lib/api";

type Settings = { heroTitleAr?: string|null; heroTitleEn?: string|null; whatsapp?: string|null; siteTitleAr?: string|null; siteTitleEn?: string|null; };
type Course = { id:string; slug:string; titleAr:string; titleEn?:string|null; shortAr?:string|null; shortEn?:string|null; priceIQD:number; coverImage?:string|null; order:number; };

export default async function Home() {
  const settings = (await apiGet<{ok:boolean; settings: Settings | null}>("/public/site-settings")).settings || {};
  const courses = (await apiGet<{ok:boolean; courses: Course[]}>("/public/courses")).courses || [];

  return (
    <div className="container">
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16}}>
        <div style={{fontWeight:900,fontSize:20}}>اسراء النور</div>
        <Link className="btn" href="https://github.com/hasenali7770-jpg/esraa-alnoor">المبرمج: حسن علي</Link>
      </header>

      <section className="card" style={{padding:22, marginTop:18}}>
        <h1 style={{margin:0,fontSize:28,lineHeight:1.2}}>{settings.heroTitleAr || "منصة تعليمية هادئة... للعلاج والتطوير"}</h1>
        <p style={{marginTop:10,color:"var(--muted)",lineHeight:1.8}}>
          دورات مصممة بعناية، واجهة مريحة للعين، ومحتوى يركز على الإنسان.
        </p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:14}}>
          <Link className="btn btnPrimary" href="/courses">تصفح الكورسات</Link>
          <Link className="btn" href="/login">تسجيل الدخول</Link>
        </div>
      </section>

      <h2 style={{marginTop:26}}>أحدث الكورسات</h2>
      <div className="grid grid3">
        {courses.slice(0,6).map(c => (
          <Link key={c.id} href={`/courses/${c.slug}`} className="card" style={{overflow:"hidden"}}>
            <div style={{height:160, background:"#e8f4f0", display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{color:"var(--muted)",fontWeight:800}}>{c.titleAr}</span>
            </div>
            <div style={{padding:16}}>
              <div style={{fontWeight:900}}>{c.titleAr}</div>
              <div style={{color:"var(--muted)",marginTop:8, fontSize:14, lineHeight:1.7}}>{c.shortAr || ""}</div>
              <div style={{marginTop:12,fontWeight:900}}>{c.priceIQD} IQD</div>
            </div>
          </Link>
        ))}
      </div>

      {settings.whatsapp ? (
        <a className="whatsapp" href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g,"")}`} target="_blank">WhatsApp</a>
      ) : null}
    </div>
  );
}
