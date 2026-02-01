import Link from "next/link";
import { apiGet } from "../../../lib/api";

type Lesson = { id:string; titleAr:string; order:number; freePreview:boolean; };
type Course = { id:string; slug:string; titleAr:string; shortAr?:string|null; priceIQD:number; lessons: Lesson[] };

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const data = await apiGet<{ok:boolean; course: Course}>(`/public/courses/${params.slug}`);
  const c = data.course;

  return (
    <div className="container">
      <Link href="/courses" className="btn">رجوع</Link>
      <h1 style={{marginBottom:6}}>{c.titleAr}</h1>
      <p style={{color:"var(--muted)",lineHeight:1.9}}>{c.shortAr || ""}</p>
      <div className="card" style={{padding:16, marginTop:16}}>
        <div style={{fontWeight:900}}>الدروس</div>
        <div style={{marginTop:12, display:"grid", gap:10}}>
          {c.lessons.map(l => (
            <div key={l.id} className="card" style={{padding:12, borderRadius:16}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:10}}>
                <div style={{fontWeight:800}}>{l.order}. {l.titleAr}</div>
                {l.freePreview ? <span className="tag">معاينة</span> : <span className="tag">مغلق</span>}
              </div>
              <div style={{marginTop:10, display:"flex", gap:10}}>
                <Link className="btn btnPrimary" href={`/watch/${l.id}`}>مشاهدة</Link>
                <Link className="btn" href="/activate">شراء / تفعيل</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
