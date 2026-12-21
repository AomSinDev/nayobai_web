import { useEffect, useMemo, useState } from 'react';

const API = import.meta.env.VITE_SHEET_URL;
const DATABASE_URL = 'https://docs.google.com/spreadsheets/d/1c2dnnLjmI7Gbui3vSg4Xj-zsjwlkBQjjOjsibjNnLVk/edit?gid=1040479487#gid=1040479487';

export default function Teacher({ onExit }) {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [cls, setCls] = useState('ทุกชั้นเรียน');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`${API}?action=students`)
      .then((r) => r.json())
      .then((d) => setStudents(d.students || []))
      .catch(() => setError('เชื่อมต่อ Apps Script ไม่สำเร็จ'))
      .finally(() => setLoading(false));
  }, []);

  const classes = useMemo(
    () => ['ทุกชั้นเรียน', ...Array.from(new Set(students.map((s) => s.cls))).sort()],
    [students]
  );

  // ค้นหาได้ทั้งชื่อ ชั้น เลขที่ หรือ "ชั้น/เลขที่" เช่น ม.4/1
  const filtered = students.filter((s) => {
    if (cls !== 'ทุกชั้นเรียน' && s.cls !== cls) return false;
    const key = q.trim();
    if (!key) return true;
    return [s.name, s.cls, s.no, `${s.cls}/${s.no}`, `${s.cls} ${s.no}`].some((v) => String(v).includes(key));
  });

  const preDone = students.filter((s) => s.pre !== null).length;
  const postDone = students.filter((s) => s.post !== null).length;
  const completeDone = students.filter((s) => s.status === 'ทำครบแล้ว').length;

  function fmtTime(v) {
    if (!v) return '—';
    const d = new Date(v);
    if (isNaN(d)) return String(v);
    return d.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok', dateStyle: 'short', timeStyle: 'short' });
  }

  function statusClass(st) {
    if (st === 'ทำครบแล้ว') return 'pill-done';
    if (st === 'ยังไม่ทำ') return 'pill-none';
    return 'pill-wait';
  }

  return (
    <div className="teacher">
      <div className="teacher-top">
        <div className="teacher-title">
          <span>👩‍🏫</span>
          <div>
            <h2>หน้าสำหรับครู</h2>
            <p>คลองแสนแสบ · ม.4 สังคมศึกษา</p>
          </div>
        </div>
        <div className="teacher-actions">
          <a className="btn" href={DATABASE_URL} target="_blank" rel="noreferrer">ฐานข้อมูลคะแนน ↗</a>
          <button className="btn" onClick={onExit}>ออกจากหน้าครู</button>
        </div>
      </div>

      {error && <p className="teacher-error">{error}</p>}

      <div className="teacher-stats">
        <div className="stat s1"><small>ผู้เรียนทั้งหมด</small><b>{students.length}</b></div>
        <div className="stat s2"><small>ทำก่อนเรียนแล้ว</small><b>{preDone}</b></div>
        <div className="stat s3"><small>ทำหลังเรียนแล้ว</small><b>{postDone}</b></div>
        <div className="stat s4"><small>ทำครบแล้ว</small><b>{completeDone}</b></div>
      </div>

      <div className="card">
        <div className="teacher-filters">
          <label>
            ชั้นเรียน
            <select value={cls} onChange={(e) => setCls(e.target.value)}>
              {classes.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            ค้นหา (ชื่อ หรือ ชั้น/เลขที่)
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="เช่น สมชาย หรือ ม.4/1" />
          </label>
        </div>

        {loading ? (
          <p className="muted">กำลังโหลดข้อมูล...</p>
        ) : (
          <div className="teacher-table-wrap">
            <table className="teacher-table">
              <thead>
                <tr>
                  <th>ชื่อ-สกุล</th>
                  <th>ชั้น</th>
                  <th>เลขที่</th>
                  <th>ก่อนเรียน</th>
                  <th>หลังเรียน</th>
                  <th>สถานะ</th>
                  <th>ส่งล่าสุด</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="muted">ไม่พบผู้เรียนที่ตรงกับการค้นหา</td></tr>
                )}
                {filtered.map((s) => (
                  <tr key={`${s.name}|${s.cls}|${s.no}`}>
                    <td>{s.name}</td>
                    <td>{s.cls}</td>
                    <td>{s.no}</td>
                    <td>{s.pre !== null ? `${s.pre}/${s.preTotal}` : '—'}</td>
                    <td>{s.post !== null ? `${s.post}/${s.postTotal}` : '—'}</td>
                    <td><span className={`pill ${statusClass(s.status)}`}>{s.status}</span></td>
                    <td>{fmtTime(s.lastAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
