import Link from "next/link";
import { apiGet } from "../../lib/api";

type Course = { id:string; slug:string; titleAr:string; shortAr?:string|null; priceIQD:number; coverImage?:string|null; };

export default async function CoursesPage() {
  const courses = (await apiGet<{ok:boolean; courses: Course[]}>("/public/courses")).courses || [];
  return (
    <div className="container">
      <h1 style={{marginTop:0}}>الكورسات</h1>
      <div className="grid grid3">
        {courses.map(c => (
          <Link key={c.id} href={`/courses/${c.slug}`} className="card" style={{padding:16}}>
            <div style={{fontWeight:900,fontSize:18}}>{c.titleAr}</div>
            <div style={{color:"var(--muted)",marginTop:8,lineHeight:1.7,fontSize:14}}>{c.shortAr||""}</div>
            <div style={{marginTop:12,fontWeight:900}}>{c.priceIQD} IQD</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
