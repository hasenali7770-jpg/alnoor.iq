import { apiGet } from "../../../lib/api";

export default async function Watch({ params }: { params: { lessonId: string } }) {
  // In a real setup, you would:
  // 1) require login, call backend to check access for lesson->course
  // 2) get a signed Bunny URL or embed token
  // This page is kept simple as a template.
  return (
    <div className="container">
      <h1>مشاهدة الدرس</h1>
      <p style={{color:"var(--muted)"}}>Lesson ID: {params.lessonId}</p>
      <div className="card" style={{padding:16}}>
        <div style={{color:"var(--muted)"}}>اربط Bunny Stream هنا (signed embed) أو URL خارجي.</div>
      </div>
    </div>
  );
}
