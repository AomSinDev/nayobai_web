import { useEffect, useState } from 'react';
import { ECON, PROBLEMS, SLIDES, EXTRA, PRE_QUIZ, POST_QUIZ, GAME_PAIRS } from './data.js';

const TABS = [
  ['pre', '📝', 'แบบทดสอบก่อนเรียน'],
  ['content', '📖', 'เนื้อหา'],
  ['post', '✅', 'แบบทดสอบหลังเรียน'],
  ['game', '🎮', 'เกม'],
  ['score', '🏆', 'คะแนน'],
  ['status', '📋', 'สถานะ'],
];

const SUBS = [
  ['econ', '💰', 'นโยบายเศรษฐกิจ'],
  ['problems', '🛠️', 'แก้ปัญหาน้ำเน่าเสียในคลองแสนแสบ'],
  ['slides', '📊', 'สไลด์'],
];

const PRE_LABEL = 'แบบทดสอบก่อนเรียน';
const POST_LABEL = 'แบบทดสอบหลังเรียน';
const SECONDS_PER_Q = 10;

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function levelOf(total) {
  if (total >= 21) return { name: 'เลิศเลย', icon: '☀️', msg: 'ยอดเยี่ยมมาก เข้าใจนโยบายรัฐได้ลึกซึ้ง' };
  if (total >= 16) return { name: 'เก่งอะ', icon: '👍', msg: 'เก่งมาก ทบทวนนิดหน่อยก็พร้อมสอบ' };
  if (total >= 11) return { name: 'อึกนิด', icon: '💪', msg: 'ใกล้ถึงแล้ว ลองทบทวนเนื้อหาอีกรอบ' };
  return { name: 'สู้หน่อยแม่', icon: '❤️', msg: 'ไม่เป็นไร อ่านเนื้อหาแล้วลองใหม่ได้เสมอ' };
}

/* ======================= App ======================= */
export default function App() {
  const [user, setUser] = useState(() => load('nb_user', null));
  const [tab, setTab] = useState('pre');
  const [sub, setSub] = useState('econ');
  const [quizActive, setQuizActive] = useState(false);
  const [order, setOrder] = useState(() => load('nb_order', null));
  const [scores, setScores] = useState(() => load('nb_scores', { pre: null, post: null }));
  const [saved, setSaved] = useState(() => load('nb_saved', null));
  const [postSlidesSeen, setPostSlidesSeen] = useState(false);
  const [postReady, setPostReady] = useState(false);

  useEffect(() => localStorage.setItem('nb_user', JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem('nb_order', JSON.stringify(order)), [order]);
  useEffect(() => localStorage.setItem('nb_scores', JSON.stringify(scores)), [scores]);
  useEffect(() => localStorage.setItem('nb_saved', JSON.stringify(saved)), [saved]);

  if (!user)
    return (
      <>
        <SceneBg scene="login" />
        <Login onLogin={setUser} />
      </>
    );

  // ไปหน้าอื่น (ปิดการเปลี่ยนหน้าระหว่างทำแบบทดสอบ)
  function go(nextTab, nextSub = 'econ') {
    if (quizActive) return;
    setTab(nextTab);
    setSub(nextSub);
  }

  // ขั้นตอนปัจจุบันสำหรับแถบความคืบหน้า
  const stepIndex = tab === 'pre' ? 0 : tab === 'content' ? 1 : tab === 'post' ? 2 : 3;

  return (
    <div className="page">
      <SceneBg scene={SCENE_OF_TAB[tab] ?? 'login'} />
      <header className="top">
        <div className="brand">
          <span className="brand-icon">📚</span>
          <div>
            <h1>คลองแสนแสบ</h1>
            <p>ม.6 · สังคมศึกษา 5</p>
          </div>
        </div>
        <div className="top-right">
          <span className="avatar">{user.name.slice(0, 1)}</span>
          <div className="who">
            <b>{user.name}</b>
            <small>
              ชั้น {user.cls} · เลขที่ {user.no}
            </small>
          </div>
          <button
            className="logout"
            disabled={quizActive}
            onClick={() => {
              // ล้างข้อมูลของผู้ใช้เดิม เพื่อไม่ให้คะแนนค้างไปถึงนักเรียนคนถัดไป
              setScores({ pre: null, post: null });
              setOrder(null);
              setSaved(null);
              setUser(null);
            }}
          >
            ออกจากระบบ
          </button>
        </div>
      </header>

      <Stepper active={stepIndex} />

      {quizActive && (
        <div className="lock-note">⚠️ กำลังทำแบบทดสอบ ต้องทำให้ครบทุกข้อก่อน จึงจะเปลี่ยนหน้าได้</div>
      )}

      <nav className="tabs">
        {TABS.map(([key, icon, label]) => (
          <button
            key={key}
            disabled={quizActive}
            className={tab === key ? 'tab on' : 'tab'}
            onClick={() => go(key)}
          >
            <span>{icon}</span> {label}
          </button>
        ))}
      </nav>

      <main className="main">
        {tab === 'pre' && (
          <QuizGate
            which="pre"
            order={order}
            setOrder={setOrder}
            scores={scores}
            setScores={setScores}
            setQuizActive={setQuizActive}
            onNext={() => go('content', 'econ')}
            nextLabel="ไปอ่านเนื้อหา →"
          />
        )}

        {tab === 'content' && (
          <Content
            sub={sub}
            setSub={(s) => !quizActive && setSub(s)}
            quizActive={quizActive}
            order={order}
            setOrder={setOrder}
            scores={scores}
            setScores={setScores}
            setQuizActive={setQuizActive}
          />
        )}

        {tab === 'post' && !postSlidesSeen && (
          <PostSlides onNext={() => setPostSlidesSeen(true)} />
        )}

        {tab === 'post' && postSlidesSeen && !postReady && (
          <div className="card">
            <h3>แบบทดสอบหลังเรียน</h3>
            <p className="muted">วัดผลหลังเรียนจบแล้ว</p>
            <div className="center">
              <button className="btn primary wide" onClick={() => setPostReady(true)}>
                เริ่มทำแบบทดสอบหลังเรียน ✅
              </button>
            </div>
          </div>
        )}

        {tab === 'post' && postSlidesSeen && postReady && (
          <QuizGate
            which="post"
            order={order}
            setOrder={setOrder}
            scores={scores}
            setScores={setScores}
            setQuizActive={setQuizActive}
            onNext={() => go('score')}
            nextLabel="ดูคะแนนของฉัน →"
          />
        )}

        {tab === 'game' && <Game />}
        {tab === 'score' && <Scores scores={scores} />}
        {tab === 'status' && <Status scores={scores} saved={saved} setSaved={setSaved} user={user} />}
      </main>
    </div>
  );
}

/* ======================= Stepper ======================= */
function Stepper({ active }) {
  const steps = ['ก่อนเรียน', 'เนื้อหา', 'หลังเรียน', 'สรุปผล'];
  return (
    <div className="stepper">
      {steps.map((s, i) => (
        <div key={s} className={`step ${i < active ? 'done' : ''} ${i === active ? 'active' : ''}`}>
          <span className="dot">{i < active ? '✓' : i + 1}</span>
          <span className="step-label">{s}</span>
        </div>
      ))}
    </div>
  );
}

/* ======================= Login ======================= */
function Login({ onLogin }) {
  const [form, setForm] = useState({ name: '', cls: '', no: '' });
  const ready = form.name.trim() && form.cls.trim() && form.no.trim();

  function submit(e) {
    e.preventDefault();
    if (!ready) return;
    onLogin({ name: form.name.trim(), cls: form.cls.trim(), no: form.no.trim() });
  }

  return (
    <div className="login">
      <form className="login-card" onSubmit={submit}>
        <div className="login-hero">
          <div className="emoji">📚🏛️</div>
          <h2>คลองแสนแสบ</h2>
          <p>บทเรียนออนไลน์ วิชาสังคมศึกษา 5 · มัธยมศึกษาปีที่ 6</p>
        </div>

        {[
          ['name', 'ชื่อ-นามสกุล'],
          ['cls', 'ชั้นเรียน'],
          ['no', 'เลขที่'],
        ].map(([key, label]) => (
          <label key={key} className="field">
            <span>{label}</span>
            <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}

        <button className="btn primary wide" disabled={!ready} type="submit">
          เข้าสู่บทเรียน 🚀
        </button>
      </form>
    </div>
  );
}

/* ======================= Quiz gate (order + intro + quiz + result) ======================= */
const BG_VIDEO_ID = 'OwwIloH7Ppk';

export function BgMusic() {
  const [kick, setKick] = useState(0);

  useEffect(() => {
    // เบราว์เซอร์จะยอมให้มีเสียงหลังจากผู้ใช้คลิกหรือกดปุ่มครั้งแรกเท่านั้น จึงเริ่มเล่นใหม่ตอนนั้น
    const onFirstInput = () => setKick((k) => k + 1);
    window.addEventListener('pointerdown', onFirstInput, { once: true });
    window.addEventListener('keydown', onFirstInput, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstInput);
      window.removeEventListener('keydown', onFirstInput);
    };
  }, []);

  return (
    <iframe
      key={kick}
      className="bgm-frame"
      title="เพลงพื้นหลัง"
      allow="autoplay; encrypted-media"
      src={`https://www.youtube.com/embed/${BG_VIDEO_ID}?autoplay=1&loop=1&playlist=${BG_VIDEO_ID}`}
    />
  );
}

/* ======================= ภาพพื้นหลังตามหน้า ======================= */
const SCENE_OF_TAB = { pre: 'pre', content: 'content', post: 'post', game: 'game', score: 'score', status: 'status' };

function SceneBg({ scene }) {
  return (
    <div
      key={scene}
      className="scene-bg"
      style={{ backgroundImage: `url(${import.meta.env.BASE_URL}bg/${scene}.jpg)` }}
    />
  );
}

function QuizGate({ which, order, setOrder, scores, setScores, setQuizActive, onNext, nextLabel }) {
  const [started, setStarted] = useState(false);
  const questions = which === 'pre' ? PRE_QUIZ : POST_QUIZ;
  const label = which === 'pre' ? PRE_LABEL : POST_LABEL;

  // 1) เริ่มทำแบบทดสอบ (ตามชุดที่เปิดอยู่)
  if (!order) {
    return (
      <div className="card">
        <h3>{label}</h3>
        <p className="muted">{which === 'pre' ? 'วัดความรู้เดิมก่อนเริ่มเรียน' : 'วัดผลหลังเรียนจบแล้ว'}</p>
        <div className="center">
          <button className="btn primary wide" onClick={() => setOrder(which)}>
            เริ่มทำ{label} {which === 'pre' ? '📝' : '✅'}
          </button>
        </div>
      </div>
    );
  }

  // 2) ยังไม่ถึงคิว
  const unlocked = which === order || scores[order] !== null;
  if (!unlocked) {
    const firstLabel = order === 'pre' ? PRE_LABEL : POST_LABEL;
    return (
      <div className="card center lock-card">
        <div className="big-icon">🔒</div>
        <h3>ยังไม่เปิดให้ทำ{label}</h3>
        <p className="muted">ต้องทำ{firstLabel}ให้เสร็จก่อน</p>
      </div>
    );
  }

  // 3) ทำเสร็จแล้ว
  if (scores[which] !== null) {
    return (
      <ResultCard
        label={label}
        score={scores[which]}
        total={questions.length}
        compact={!onNext}
        onNext={onNext}
        nextLabel={nextLabel}
      />
    );
  }

  // 4) หน้าเริ่มทำ
  if (!started) {
    return (
      <div className="card intro">
        <div className="big-icon">{which === 'pre' ? '📝' : '✅'}</div>
        <h3>{label}</h3>
        <p className="muted">{questions.length} ข้อ · ข้อละ {SECONDS_PER_Q} วินาที</p>
        <ul className="rules">
          <li>ทำทีละข้อ ไม่สามารถข้ามข้อได้</li>
          <li>หมดเวลาแล้วจะถือว่าไม่ได้ตอบ</li>
          <li>ระหว่างทำจะเปลี่ยนหน้าไม่ได้จนกว่าจะทำครบ</li>
        </ul>
        <button
          className="btn primary big-btn"
          onClick={() => {
            setStarted(true);
            setQuizActive(true);
          }}
        >
          ▶️ เริ่มทำ{label}
        </button>
      </div>
    );
  }

  // 5) ทำแบบทดสอบ
  return (
    <div className="card">
      <h3>
        {label} <span className="muted">({questions.length} ข้อ)</span>
      </h3>
      <Quiz
        key={which}
        questions={questions}
        onDone={(s) => {
          setQuizActive(false);
          setScores((prev) => ({ ...prev, [which]: s }));
        }}
      />
    </div>
  );
}

/* ======================= Quiz ======================= */
function Quiz({ questions, onDone }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS_PER_Q);
  const [picked, setPicked] = useState(null); // null = ยังไม่ตอบ, -1 = หมดเวลา
  const q = questions[i];
  const answered = picked !== null;

  // นับถอยหลัง ถ้าหมดเวลาจะนับเป็นไม่ได้ตอบ
  useEffect(() => {
    if (answered) return;
    if (left <= 0) {
      setPicked(-1);
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, answered]);

  function choose(idx) {
    if (answered) return;
    setPicked(idx);
    if (idx === q.a) setScore((s) => s + 1);
  }

  function next() {
    if (i + 1 >= questions.length) {
      onDone(score);
    } else {
      setI(i + 1);
      setLeft(SECONDS_PER_Q);
      setPicked(null);
    }
  }

  const isCorrect = picked === q.a;
  const pct = (i / questions.length) * 100;

  return (
    <div className="quiz">
      <div className="qhead">
        <span className="qcount">
          ข้อ <b>{i + 1}</b> / {questions.length}
        </span>
        <span className={`timer ${left <= 3 && !answered ? 'urgent' : ''}`}>⏱ {answered ? '—' : `${left}s`}</span>
      </div>
      <div className="bar">
        <div style={{ width: `${pct}%` }} />
      </div>

      <p className="question">{q.q}</p>

      <div className="choices">
        {q.c.map((c, idx) => {
          let cls = 'choice';
          if (answered) {
            if (idx === q.a) cls += ' ok';
            else if (idx === picked) cls += ' bad';
            else cls += ' dim';
          }
          return (
            <button key={idx} className={cls} disabled={answered} onClick={() => choose(idx)}>
              <span className="letter">{'กขคงจฉชซฌญ'[idx] ?? idx + 1}</span>
              {c}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className={`feedback ${isCorrect ? 'good' : 'warn'}`}>
          <b>
            {picked === -1 ? '⏰ หมดเวลา' : isCorrect ? '🎉 ถูกต้อง!' : '❌ ยังไม่ถูก'}
          </b>
          {!isCorrect && <span> คำตอบที่ถูกคือ “{q.c[q.a]}”</span>}
          {q.exp && <p className="exp">💡 {q.exp}</p>}
          <button className="btn primary next-btn" onClick={next}>
            {i + 1 >= questions.length ? 'ดูผลคะแนน 🏁' : 'ข้อถัดไป →'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ======================= Result card ======================= */
function ResultCard({ label, score, total, compact, onNext, nextLabel }) {
  const ratio = score / total;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.3 ? 1 : 0;

  if (compact) {
    return (
      <div className="card compact-result">
        <span className="compact-icon">🏁</span>
        <div>
          <b>{label}</b> ทำเสร็จแล้ว ได้ <span className="score-pill">{score}/{total}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card result">
      <div className="result-stars">
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= stars ? 'star on' : 'star'}>
            ★
          </span>
        ))}
      </div>
      <h3>{label} เสร็จแล้ว</h3>
      <div className="result-score">
        {score}
        <span> / {total}</span>
      </div>
      <p className="muted">
        {ratio >= 0.9 ? 'ยอดเยี่ยมมาก!' : ratio >= 0.6 ? 'ทำได้ดีมาก' : ratio >= 0.3 ? 'พอใช้ ลองทบทวนเนื้อหาดูนะ' : 'ไม่เป็นไร เรียนรู้ไปด้วยกัน'}
      </p>
      {onNext && (
        <button className="btn primary big-btn" onClick={onNext}>
          {nextLabel}
        </button>
      )}
    </div>
  );
}

/* ======================= Content ======================= */
function Content({ sub, setSub, quizActive, order, setOrder, scores, setScores, setQuizActive }) {
  const deck = SLIDES[0];

  return (
    <div>
      <nav className="subtabs">
        {SUBS.map(([k, icon, label]) => (
          <button
            key={k}
            disabled={quizActive}
            className={sub === k ? 'subtab on' : 'subtab'}
            onClick={() => setSub(k)}
          >
            <span>{icon}</span> {label}
          </button>
        ))}
      </nav>

      {sub === 'econ' && (
        <section className="card">
          <SectionTitle icon="💰" title="นโยบายด้านเศรษฐกิจ" />
          <div className="grid2">
            {ECON.map((item, idx) => (
              <article key={item.title} className={`topic t${idx % 4}`}>
                <span className="topic-no">{idx + 1}</span>
                <h4>{item.title}</h4>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {sub === 'problems' && (
        <section className="card">
          <SectionTitle icon="🛠️" title="นโยบายการแก้ปัญหาทางเศรษฐกิจของรัฐ" />
          <div className="grid2">
            {PROBLEMS.map((item, idx) => (
              <article key={item.title} className={`topic t${idx % 4}`}>
                <span className="topic-no">{idx + 1}</span>
                <h4>{item.title}</h4>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {sub === 'slides' && (
        <section className="card">
          <SectionTitle icon="📊" title="สื่อสไลด์นำเสนอ" />
          <div className="slide-frame">
            <iframe
              key={deck.id}
              title={deck.title}
              src={`https://drive.google.com/file/d/${deck.id}/preview`}
              allow="autoplay"
              allowFullScreen
            />
          </div>
          <p className="center">
            <a href={`https://drive.google.com/file/d/${deck.id}/view`} target="_blank" rel="noreferrer">
              เปิดสไลด์ในแท็บใหม่ ↗
            </a>
          </p>
        </section>
      )}

    </div>
  );
}

/* ======================= สไลด์ (ใช้ร่วมกัน) ======================= */
function SlideEmbed() {
  const deck = SLIDES[0];
  return (
    <>
      <div className="slide-frame">
        <iframe
          title={deck.title}
          src={`https://drive.google.com/file/d/${deck.id}/preview`}
          allow="autoplay"
          allowFullScreen
        />
      </div>
      <p className="center">
        <a href={`https://drive.google.com/file/d/${deck.id}/view`} target="_blank" rel="noreferrer">
          เปิดสไลด์ในแท็บใหม่ ↗
        </a>
      </p>
    </>
  );
}

function PostSlides({ onNext }) {
  return (
    <section className="card">
      <SectionTitle icon="📊" title="ทบทวนสไลด์ก่อนทำแบบทดสอบหลังเรียน" />
      <SlideEmbed />
      <div className="center">
        <button className="btn primary wide" onClick={onNext}>
          ไปหน้าทำแบบทดสอบหลังเรียน →
        </button>
      </div>
    </section>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div className="section-title">
      <span>{icon}</span>
      <h3>{title}</h3>
    </div>
  );
}

/* ======================= Game ======================= */
function Game() {
  const [terms, setTerms] = useState(() => shuffle(GAME_PAIRS.map((p) => p.t)));
  const [defs, setDefs] = useState(() => shuffle(GAME_PAIRS.map((p) => p.d)));
  const [selTerm, setSelTerm] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [misses, setMisses] = useState(0);

  const matchedDefs = GAME_PAIRS.filter((p) => matched.includes(p.t)).map((p) => p.d);
  const finished = matched.length === GAME_PAIRS.length;

  function pickDef(d) {
    if (!selTerm) return;
    const ok = GAME_PAIRS.some((p) => p.t === selTerm && p.d === d);
    if (ok) {
      setMatched((m) => [...m, selTerm]);
    } else {
      setMisses((n) => n + 1);
      setWrong(d);
      setTimeout(() => setWrong(null), 600);
    }
    setSelTerm(null);
  }

  function reset() {
    setTerms(shuffle(GAME_PAIRS.map((p) => p.t)));
    setDefs(shuffle(GAME_PAIRS.map((p) => p.d)));
    setSelTerm(null);
    setMatched([]);
    setMisses(0);
  }

  return (
    <section className="card">
      <SectionTitle icon="🎮" title="เกมจับคู่นโยบายรัฐ" />
      <p className="muted center">เลือกนโยบายทางซ้าย แล้วเลือกคำอธิบายที่ตรงกันทางขวา</p>

      <div className="game-stats">
        <span>✅ จับคู่แล้ว {matched.length}/{GAME_PAIRS.length}</span>
        <span>❌ ผิด {misses} ครั้ง</span>
      </div>

      {finished && (
        <div className="win">
          🎉 เก่งมาก จับคู่ครบทุกคู่แล้ว
          <button className="btn primary" onClick={reset}>
            เล่นอีกครั้ง 🔄
          </button>
        </div>
      )}

      <div className="game-grid">
        <div className="game-col">
          {terms.map((t) => (
            <button
              key={t}
              className={`tile term ${matched.includes(t) ? 'done' : ''} ${selTerm === t ? 'sel' : ''}`}
              disabled={matched.includes(t)}
              onClick={() => setSelTerm(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="game-col">
          {defs.map((d) => (
            <button
              key={d}
              className={`tile def ${matchedDefs.includes(d) ? 'done' : ''} ${wrong === d ? 'bad' : ''}`}
              disabled={matchedDefs.includes(d)}
              onClick={() => pickDef(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ======================= Scores ======================= */
function Scores({ scores }) {
  const bothDone = scores.pre !== null && scores.post !== null;
  const total = (scores.pre ?? 0) + (scores.post ?? 0);
  const maxTotal = PRE_QUIZ.length + POST_QUIZ.length;
  const pct = Math.round((total / maxTotal) * 100);
  const scaled = Math.round((total / maxTotal) * 25); // เทียบเป็นเกณฑ์คะแนนเต็ม 25
  const level = levelOf(scaled);
  const circumference = 2 * Math.PI * 58;

  return (
    <section className="card">
      <SectionTitle icon="🏆" title="คะแนนและพัฒนาการ" />

      <div className="score-hero">
        <div className="ring-wrap">
          <svg viewBox="0 0 140 140" className="ring">
            <circle cx="70" cy="70" r="58" className="ring-bg" />
            <circle
              cx="70"
              cy="70"
              r="58"
              className="ring-fg"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - (bothDone ? pct : 0) / 100)}
            />
          </svg>
          <div className="ring-text">
            <b>{bothDone ? total : '-'}</b>
            <small>/ {maxTotal}</small>
          </div>
        </div>
        <div className="level-box">
          <span className="level-icon">{bothDone ? level.icon : '⏳'}</span>
          <div>
            <small>ระดับคุณภาพ</small>
            <h4>{bothDone ? level.name : 'ยังประเมินไม่ได้'}</h4>
            <p className="muted">{bothDone ? level.msg : 'ทำแบบทดสอบให้ครบทั้งสองชุดก่อนนะ'}</p>
          </div>
        </div>
      </div>

      <div className="bars">
        <ScoreBar label={PRE_LABEL} value={scores.pre} max={PRE_QUIZ.length} color="teal" />
        <ScoreBar label={POST_LABEL} value={scores.post} max={POST_QUIZ.length} color="orange" />
      </div>

      <div className="criteria">
        <b>เกณฑ์ระดับคุณภาพ (เทียบเป็นคะแนนเต็ม 25)</b>
        <div className="criteria-grid">
          <span>☀️ เลิศเลย 21-25</span>
          <span>👍 เก่งอะ 16-20</span>
          <span>💪 อึกนิด 11-15</span>
          <span>❤️ สู้หน่อยแม่ 0-10</span>
        </div>
      </div>
    </section>
  );
}

function ScoreBar({ label, value, max, color }) {
  const pct = value === null ? 0 : (value / max) * 100;
  return (
    <div className="scorebar">
      <div className="scorebar-head">
        <span>{label}</span>
        <b>
          {value ?? '-'} / {max}
        </b>
      </div>
      <div className="track">
        <div className={`fill ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ======================= Status ======================= */
function Status({ scores, saved, setSaved, user }) {
  const [msg, setMsg] = useState('');
  const preDone = scores.pre !== null;
  const postDone = scores.post !== null;
  const bothDone = preDone && postDone;
  const total = (scores.pre ?? 0) + (scores.post ?? 0);
  const maxTotal = PRE_QUIZ.length + POST_QUIZ.length;

  async function save() {
    const url = import.meta.env.VITE_SHEET_URL;
    if (!url) {
      setMsg('ยังไม่ได้ตั้งค่า VITE_SHEET_URL');
      return;
    }
    const sentAt = new Date().toISOString();
    const base = { sentAt, name: user.name, cls: user.cls, no: user.no };
    const rows = [];
    if (scores.pre !== null) rows.push({ ...base, test: 'pre', score: scores.pre, total: PRE_QUIZ.length });
    if (scores.post !== null) rows.push({ ...base, test: 'post', score: scores.post, total: POST_QUIZ.length });
    if (rows.length === 0) {
      setMsg('ยังไม่มีผลสอบให้บันทึก');
      return;
    }
    setMsg('กำลังบันทึก...');
    try {
      // Apps Script ตอบกลับแบบ cross-origin จึงใช้ no-cors (อ่านผลตอบกลับไม่ได้ ต้องตรวจในชีต)
      await Promise.all(rows.map((r) => fetch(url, { method: 'POST', mode: 'no-cors', body: JSON.stringify(r) })));
      setSaved({ at: new Date().toLocaleString('th-TH'), user, scores });
      setMsg('บันทึกข้อมูลเรียบร้อยแล้ว ✅');
    } catch {
      setMsg('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  }

  const checklist = [
    ['แบบทดสอบก่อนเรียน', preDone],
    ['แบบทดสอบหลังเรียน', postDone],
    ['บันทึกผลการเรียน', !!saved],
  ];

  return (
    <section className="card">
      <SectionTitle icon="📋" title="สถานะการส่งงาน" />

      <ul className="checklist">
        {checklist.map(([label, ok]) => (
          <li key={label} className={ok ? 'ok' : ''}>
            <span className="check">{ok ? '✓' : ''}</span>
            {label}
          </li>
        ))}
      </ul>

      <div className="status-box">
        <div>
          <small>สถานะ</small>
          <span className={`pill ${bothDone ? 'wait' : 'todo'}`}>{bothDone ? 'รอตรวจ' : 'ยังทำไม่ครบ'}</span>
        </div>
        <div>
          <small>คะแนนรวม</small>
          <b>{bothDone ? `${total} / ${maxTotal}` : '-'}</b>
        </div>
      </div>

      <div className="center">
        <button className="btn save big-btn" onClick={save}>
          💾 บันทึกข้อมูล
        </button>
        {msg && <p className="muted">{msg}</p>}
        {saved && <p className="muted">บันทึกล่าสุด: {saved.at}</p>}
      </div>
    </section>
  );
}
