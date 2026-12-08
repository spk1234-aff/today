/* ท่องสูตรคูณ แม่ 2–25 (วิชา ค32102)
   นักเรียน (เข้าด้วย PIN Sir'Earth Class): ดูความคืบหน้า + ซ้อมตอบภายใน 3 วินาที
   ครู: คุมสอบบนเครื่องครู → สุ่มถามจากทุกแม่ที่นักเรียนท่อง ตอบถูกครบ = ผ่านทุกแม่ที่ท่องรอบนั้น
        ผ่านครบ 24 แม่ = ส่งคะแนนเต็มเข้า Sir'Earth Class อัตโนมัติ (ไม่ครบ = ไม่แตะคะแนน → ติด ร) */
let mulRun = 0;   // เปลี่ยนเมื่อออกจากหน้า เพื่อหยุดตัวจับเวลาที่ค้าง
const MAES = Array.from({ length: 24 }, (_, i) => i + 2), MUL_SEC = 3;
const SEC_FB = { apiKey: "AIzaSyCSGxk3LxnkbXgHyXxGxXlcrC9TJEJwKCM", authDomain: "sirearth-class.firebaseapp.com", projectId: "sirearth-class" };
const secId = () => { const m = (me && me.email || "").match(/^s(\d{4,6})@sec\.daily-math\.app$/); return m ? m[1] : ""; };
const mulCount = p => MAES.filter(m => p && p[m]).length;
function mulQs(maes, n) {
  const out = [], used = new Set(), pool = maes.slice().sort(() => Math.random() - .5);
  for (let i = 0; out.length < n && i < 200; i++) {
    const a = i < pool.length ? pool[i] : maes[Math.floor(Math.random() * maes.length)], b = 2 + Math.floor(Math.random() * 11);
    if (used.has(a + "x" + b)) continue; used.add(a + "x" + b); out.push([a, b]);
  }
  return out;
}
function mulGrid(p, sel, pick) {
  return `<div class="mgrid">${MAES.map(m => `<button class="mc${p[m] ? " ok" : ""}${sel.has(m) ? " sel" : ""}" data-mae="${m}" ${pick && p[m] ? "disabled" : ""}>${m}${p[m] ? "<small>✓</small>" : ""}</button>`).join("")}</div>`;
}
function bar3(el, ms, done) {
  const t0 = performance.now(), run = mulRun; let raf;
  const step = now => { if (run !== mulRun) return; const f = Math.max(0, 1 - (now - t0) / ms); el.style.width = f * 100 + "%"; el.style.background = f < .34 ? "var(--bad)" : f < .67 ? "var(--gold)" : "var(--ok)";
    if (f <= 0) return done(); raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
}

/* ---------- นักเรียน ---------- */
/* รายงานความคืบหน้า: วงแหวน n/24 ระดับ เหรียญ และแจ้งแม่ที่ครูเพิ่งบันทึกผ่าน */
const MUL_MS = [[6, "🥉", "ทองแดง"], [12, "🥈", "เงิน"], [18, "🥇", "ทอง"], [24, "👑", "ราชาสูตรคูณ"]];
const thDate = d => { const [y, m, dd] = d.split("-").map(Number); return `${dd} ${"ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.".split(" ")[m - 1]} ${y + 543}`; };
function mulReport(sid, p) {
  const done = MAES.filter(m => p[m]), n = done.length, left = 24 - n, key = "daily-math-mulseen-" + sid;
  let seen = null; try { seen = JSON.parse(localStorage.getItem(key)); } catch (e) {}
  const fresh = Array.isArray(seen) ? done.filter(m => !seen.includes(m)) : [];
  try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) {}
  const got = MUL_MS.filter(x => n >= x[0]).pop(), nx = MUL_MS.find(x => n < x[0]);
  const rank = n >= 24 ? "👑 ราชาสูตรคูณ" : got ? `${got[1]} ระดับ${got[2]}` : n ? "🌱 นักท่องฝึกหัด" : "🚀 พร้อมเริ่มแล้ว";
  const dates = [...new Set(done.map(m => p[m]).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)))].sort(), last = dates[dates.length - 1];
  const msg = n >= 24 ? "ท่องผ่านครบทุกแม่ ได้คะแนนเต็ม 5 คะแนนแล้ว 🎉"
    : !n ? "ยังไม่มีแม่ที่ผ่าน เริ่มจากแม่ที่ถนัดก่อน แล้วไปท่องให้ครูฟังได้เลย"
    : `เหลืออีก <b>${left}</b> แม่ <span class="nw">ได้ 5 คะแนนเต็ม</span>${nx && nx[0] < 24 ? `<br><span class="nw">อีก <b>${nx[0] - n}</b> แม่ได้เหรียญ${nx[2]} ${nx[1]}</span>` : left <= 3 ? `<br><span class="nw">ใกล้ถึงแล้ว สู้อีกนิด!</span>` : ""}`;
  return `${fresh.length ? `<div class="mnew">🎉 ครูบันทึกให้แล้ว <span class="nw">ผ่านเพิ่ม <b>${fresh.length}</b> แม่</span> <span class="nw">(แม่ <b>${fresh.join(", ")}</b>)</span> <span class="nw">เก่งมาก!</span></div>` : ""}
<div class="mrep"><div class="ring" style="--f:${n / 24 * 360}deg"><div><b>${n}</b><small>จาก 24</small></div></div>
<div class="mi"><div class="rank">${rank}</div><div>${msg}</div>
${last ? `<div class="muted">ผ่านล่าสุด แม่ ${done.filter(m => p[m] === last).join(", ")}<br><span class="nw">${thDate(last)}</span> · <span class="nw">มาท่องแล้ว ${dates.length} วัน</span></div>` : ""}</div></div>
<div class="mbadges">${MUL_MS.map(x => `<div class="${n >= x[0] ? "on" : ""}"><span>${x[1]}</span><b>${x[0]} แม่</b><small>${n >= x[0] ? "ได้แล้ว ✓" : `อีก ${x[0] - n} แม่`}</small></div>`).join("")}</div>
${n < 24 ? `<p class="muted" style="margin:4px 0 0">ต้องผ่านครบ 24 แม่จึงได้ 5 คะแนน (ไม่ครบติด ร)</p>` : ""}`;
}
async function mulView() {
  const sid = secId();
  if (!sid) { app.innerHTML = `<h2 style="margin-top:0">🔢 ท่องสูตรคูณ</h2><div class="tip">โหมดนี้สำหรับนักเรียนที่เข้าสู่ระบบด้วย <b>เลขประจำตัว + PIN ของ Sir'Earth Class</b></div><div class="row"><button class="btn ghost" data-go="home">กลับหน้าแรก</button></div>`; return; }
  app.innerHTML = `<h2 style="margin-top:0">🔢 ท่องสูตรคูณ แม่ 2–25</h2><p>กำลังโหลด…</p>`;
  const run = mulRun; let p = {}, rep = "", sel = null, first = true;
  const draw = () => {
    app.innerHTML = `<h2 style="margin-top:0">🔢 ท่องสูตรคูณ แม่ 2–25</h2>
${rep}
<h3>ซ้อมท่อง</h3><p class="muted" style="margin:0">แตะเลือกแม่ที่จะซ้อม (แม่สีทอง = ผ่านแล้ว) ระบบสุ่มถาม ตอบให้ทันใน ${MUL_SEC} วินาทีเหมือนตอนสอบจริง</p>
${mulGrid(p, sel, false)}
<div class="row"><button class="btn" id="go">▶ เริ่มซ้อม (${sel.size} แม่)</button><button class="btn ghost" id="all">เลือกแม่ที่ยังไม่ผ่านทั้งหมด</button><button class="btn ghost" id="clr">ล้าง</button></div>
<h3>ดูสูตรคูณ</h3><p class="muted" style="margin:0">เปิดดูสูตรคูณทีละแม่เพื่อท่องก่อนซ้อม</p>
<div class="row"><button class="btn gold" data-go="multab-${MAES.find(m => !p[m]) || 2}">📖 เปิดสูตรคูณ</button></div>
<div class="tip">วิธีสอบจริง: ไปหาครู ท่องปากเปล่ากี่แม่ก็ได้ ครูจะสุ่มถาม 3–4 ข้อจากแม่ที่ท่อง ต้องตอบถูกภายใน ${MUL_SEC} วินาทีทุกข้อ ถ้าผิดต้องท่องแม่ชุดนั้นใหม่ทั้งหมด</div>`;
    app.querySelectorAll("[data-mae]").forEach(b => b.onclick = () => { const m = +b.dataset.mae; sel.has(m) ? sel.delete(m) : sel.add(m); draw(); });
    $("#all").onclick = () => { sel.clear(); MAES.filter(m => !p[m]).forEach(m => sel.add(m)); draw(); };
    $("#clr").onclick = () => { sel.clear(); draw(); };
    $("#go").onclick = () => { if (!sel.size) return toast("เลือกอย่างน้อย 1 แม่"); mulPractice([...sel]); };
  };
  /* ฟังข้อมูลสด: ครูบันทึกเมื่อไร หน้านี้เปลี่ยนทันทีโดยไม่ต้องเปิดใหม่ */
  const apply = d => {
    const np = d && d.p || {}, was = JSON.stringify(MAES.filter(m => p[m]));
    if (!first && was === JSON.stringify(MAES.filter(m => np[m]))) return;
    p = np; rep = mulReport(sid, p);
    if (first) sel = new Set(MAES.filter(m => !p[m]).slice(0, 3)); else { MAES.forEach(m => p[m] && sel.delete(m)); toast("ครูอัปเดตผลท่องสูตรคูณแล้ว"); }
    first = false; draw();
  };
  const ref = fb.F.doc(fb.db, "mul", sid);
  const unsub = fb.F.onSnapshot(ref, s => { if (run !== mulRun) return unsub(); apply(s.exists() ? s.data() : null); },
    () => { if (first && run === mulRun) apply(null); });
}
function mulPractice(maes) {
  setBack("mul"); const run = ++mulRun; let ok = 0, tot = 0, stop = null, cur = null; const miss = {};
  const next = () => {
    if (run !== mulRun) return;
    const [a, b] = mulQs(maes, 1)[0], ans = a * b; cur = ans;
    app.innerHTML = `<div class="top"><span class="tag">ซ้อม · แม่ ${maes.sort((x, y) => x - y).join(", ")}</span><span class="clock">${ok}/${tot}</span></div>
<div class="mq">${a} × ${b} = ?</div><div class="bar" style="height:14px"><i id="b3"></i></div>
<div class="num" style="margin-top:14px"><input id="ma" inputmode="numeric" autocomplete="off" placeholder="พิมพ์คำตอบ"><button class="btn" id="mok">ตอบ</button></div>
<div class="row"><button class="btn ghost" id="end">จบการซ้อม</button></div><div id="mf" class="fb"></div>`;
    const inp = $("#ma"); inp.focus();
    const done = right => { if (cur === null) return; stop && stop(); cur = null; tot++; if (right) ok++; else (miss[a] = miss[a] || []).push(`${a}×${b}=${ans}`);
      $("#mf").innerHTML = right ? `<b class="ok">✓ ถูก</b>` : `<b class="bad">✗ ${a} × ${b} = ${ans}</b>`; inp.disabled = true; setTimeout(next, right ? 450 : 1400); };
    stop = bar3($("#b3"), MUL_SEC * 1000, () => done(false));
    inp.oninput = () => { if (inp.value.length >= String(ans).length) done(+inp.value === ans); };
    inp.onkeydown = e => { if (e.key === "Enter" && inp.value) done(+inp.value === ans); };
    $("#mok").onclick = () => inp.value && done(+inp.value === ans);
    $("#end").onclick = () => { stop && stop(); cur = null; summary(); };
  };
  const summary = () => {
    const ms = Object.keys(miss);
    app.innerHTML = `<h2 style="margin-top:0">สรุปการซ้อม</h2><div class="box2"><b style="font-size:34px">${ok}/${tot}</b> ข้อที่ตอบถูกทันเวลา</div>
${ms.length ? `<h3>ข้อที่ควรทบทวน</h3><div class="box2">${ms.map(m => `<div><b>แม่ ${m}:</b> ${miss[m].join(" · ")}</div>`).join("")}</div>` : tot ? `<p class="ok"><b>ถูกทุกข้อ พร้อมไปท่องให้ครูฟังแล้ว</b></p>` : ""}
<div class="row"><button class="btn" id="again">ซ้อมต่อ</button><button class="btn ghost" data-go="mul">เลือกแม่ใหม่</button></div>`;
    $("#again").onclick = () => mulPractice(maes);
  };
  next();
}

/* ---------- ตารางสูตรคูณสำหรับดู ---------- */
function mulTable(m) {
  m = MAES.includes(+m) ? +m : 2; setBack(secId() ? "mul" : "home");
  app.innerHTML = `<h2 style="margin-top:0">📖 สูตรคูณ แม่ ${m}</h2>
<div class="mtabs">${MAES.map(x => `<button class="${x === m ? "on" : ""}" data-go="multab-${x}">${x}</button>`).join("")}</div>
<div class="mtab">${Array.from({ length: 12 }, (_, i) => i + 1).map(b => `<div><span>${m} × ${b}</span><span>=</span><b>${m * b}</b></div>`).join("")}</div>
<div class="row"><button class="btn ghost" data-go="multab-${m > 2 ? m - 1 : 25}">‹ แม่ ${m > 2 ? m - 1 : 25}</button><button class="btn ghost" data-go="multab-${m < 25 ? m + 1 : 2}">แม่ ${m < 25 ? m + 1 : 2} ›</button>${secId() ? `<button class="btn" id="tp">▶ ซ้อมแม่ ${m}</button>` : ""}</div>`;
  const on = app.querySelector(".mtabs .on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
  const tp = $("#tp"); if (tp) tp.onclick = () => mulPractice([m]);
}

/* ---------- ครู: คุมสอบ ---------- */
let sec = null, roster = null, mulAll = {};
async function secInit() {
  if (sec) return sec; await loadFB();
  const app2 = (await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`)).initializeApp(SEC_FB, "sec");
  const auth = fb.A.getAuth(app2); await auth.authStateReady(); sec = { auth }; return sec;
}
async function secCall(fn, args) {
  const s = await secInit(); if (!s.auth.currentUser) throw new Error("ยังไม่ได้เชื่อมต่อ Sir'Earth Class");
  const tok = await s.auth.currentUser.getIdToken();
  const r = await (await fetch(SEC_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ fn, be: "fs", args: [tok, ...args] }) })).json();
  if (!r.ok) throw new Error(r.e); return r.r;
}
async function proctor(room) {
  if (!isTeacher()) { app.innerHTML = `<div class="tip">หน้านี้สำหรับครู (เข้าด้วย Google บัญชีครู)</div>`; return; }
  app.innerHTML = `<h2 style="margin-top:0">🎙️ คุมสอบท่องสูตรคูณ</h2><p>กำลังโหลด…</p>`;
  const s = await secInit();
  if (!s.auth.currentUser) {
    app.innerHTML = `<h2 style="margin-top:0">🎙️ คุมสอบท่องสูตรคูณ</h2><div class="tip">เชื่อมต่อ Sir'Earth Class ครั้งแรกด้วยบัญชี Google ของครู เพื่อดึงรายชื่อ ค32102 และส่งคะแนน</div>
<button class="btn" id="cn">เชื่อมต่อ Sir'Earth Class</button>`;
    $("#cn").onclick = async () => { try { await fb.A.signInWithPopup(s.auth, new fb.A.GoogleAuthProvider()); roster = null; proctor(room); } catch (e) { toast("เชื่อมต่อไม่สำเร็จ: " + (e.code || e.message)); } };
    return;
  }
  try {
    if (!roster) roster = await secCall("dmMulRoster", []);
    const qs = await fb.F.getDocs(fb.F.collection(fb.db, "mul")); mulAll = {}; qs.forEach(d => mulAll[d.id] = d.data());
  } catch (e) { app.innerHTML = `<p class="bad">โหลดไม่สำเร็จ: ${esc(e.message)}</p><button class="btn" data-go="proctor">ลองใหม่</button>`; return; }
  const rooms = roster.rooms, r = rooms.includes(room) ? room : rooms[0], list = roster.students.filter(x => x.room === r);
  const full = roster.item ? roster.item.full || "5" : "";
  app.innerHTML = `<h2 style="margin-top:0">🎙️ คุมสอบท่องสูตรคูณ</h2>
<p class="muted" style="margin:0">${esc(roster.code)} · ภาคเรียน ${esc(roster.term)} · ${roster.item ? `รายการคะแนน "${esc(roster.item.name)}" เต็ม ${esc(full)}` : `<b class="bad">ยังไม่มีรายการคะแนนชื่อ "ท่องสูตรคูณ" ในวิชานี้ ระบบจะบันทึกการผ่านไว้ก่อน แต่ส่งคะแนนไม่ได้</b>`}</p>
<div class="row">${rooms.map(x => `<button class="btn ${x === r ? "" : "ghost"}" data-go="proctor-${encodeURIComponent(x)}">${esc(x)}</button>`).join("")}</div>
<div class="list">${list.map(x => { const p = (mulAll[x.id] || {}).p || {}, n = mulCount(p), sc = roster.scores[x.id];
  return `<button class="li${n >= 24 ? " ok" : ""}" data-sid="${x.id}"><span class="s">${x.no}</span><span class="q">${esc(x.name)}</span><span class="muted">${n}/24${n >= 24 ? (String(sc) === String(full) ? " · ส่งคะแนนแล้ว" : " · <b class=bad>ยังไม่ส่งคะแนน</b>") : ""}</span></button>`; }).join("")}</div>
<div class="row"><button class="btn ghost" id="resync">ส่งคะแนนคนที่ผ่านครบแต่ยังไม่มีคะแนน</button></div>`;
  app.querySelectorAll("[data-sid]").forEach(b => b.onclick = () => examStudent(list.find(x => x.id === b.dataset.sid), r));
  $("#resync").onclick = async () => {
    const ids = roster.students.filter(x => mulCount((mulAll[x.id] || {}).p) >= 24 && String(roster.scores[x.id]) !== String(full)).map(x => x.id);
    if (!ids.length) return toast("ไม่มีคนที่ต้องส่งคะแนน");
    try { const res = await secCall("dmMulScore", [ids]); ids.forEach(id => roster.scores[id] = full); toast(`ส่งคะแนน ${res.n} คนแล้ว`); proctor(r); } catch (e) { toast("ส่งไม่สำเร็จ: " + e.message); }
  };
}
function examStudent(st, room) {
  setBack("proctor-" + encodeURIComponent(room));
  const d = mulAll[st.id] || { p: {} }, p = Object.assign({}, d.p || {}), sel = new Set(); let nq = S.mulN || 4, rdate = today(), undo = false;
  const draw = () => {
    app.innerHTML = `<div class="top"><span class="tag">${esc(room)} เลขที่ ${st.no}</span><b style="flex:1">${esc(st.name)}</b><span class="clock">${mulCount(p)}/24</span></div>
<p class="muted" style="margin:6px 0">1) แตะแม่ที่นักเรียนจะท่อง สูตรคูณแม่นั้นจะขึ้นให้ครูดูตาม 2) ฟังนักเรียนท่องปากเปล่า 3) กดเริ่มถาม — แม่สีทอง = ผ่านแล้ว</p>
${mulGrid(p, sel, !undo)}
${!undo && sel.size ? `<div class="mkeys">${[...sel].reverse().map(m => `<div class="mkey"><b>แม่ ${m}</b><div>${Array.from({ length: 12 }, (_, i) => `<span>${m}×${i + 1}=<b>${m * (i + 1)}</b></span>`).join("")}</div></div>`).join("")}</div>` : ""}
${undo ? `<div class="tip" style="border-color:var(--bad)"><b class="bad">โหมดยกเลิก:</b> แตะแม่สีทองที่บันทึกผิดเพื่อยกเลิกการผ่าน</div>` : ""}
<div class="row">จำนวนข้อ <div class="seg" style="margin:0;width:160px">${[3, 4].map(k => `<button data-n="${k}" class="${nq === k ? "on" : ""}">${k} ข้อ</button>`).join("")}</div></div>
<div class="row"><button class="btn gold" id="ask">▶ เริ่มถาม (${sel.size} แม่)</button><button class="btn ghost" data-go="proctor-${encodeURIComponent(room)}">กลับรายชื่อ</button></div>
<div class="box2"><b>📝 บันทึกผลย้อนหลัง</b> <span class="muted">สำหรับแม่ที่ท่องผ่านแล้วบนกระดาษ — แตะเลือกแม่ด้านบน แล้วบันทึกผ่านโดยไม่ต้องถาม</span>
<div class="row" style="align-items:center">วันที่ผ่าน <input type="date" id="rd" value="${rdate}" max="${today()}" style="min-height:46px;font-size:22px;padding:2px 10px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:inherit"><button class="btn ghost" id="retro">บันทึกผ่านย้อนหลัง (${sel.size} แม่)</button></div>
<div class="row"><button class="btn ghost" id="undo" style="${undo ? "" : "border-color:var(--bad);color:var(--bad)"}">${undo ? "เสร็จสิ้นการยกเลิก" : "↩ ยกเลิกแม่ที่บันทึกผิด"}</button></div></div>`;
    $("#undo").onclick = () => { undo = !undo; sel.clear(); draw(); };
    $("#rd").onchange = e => { rdate = /^\d{4}-\d\d-\d\d$/.test(e.target.value) && e.target.value <= today() ? e.target.value : today(); };
    $("#retro").onclick = () => { if (undo) return toast("กดเสร็จสิ้นการยกเลิกก่อน"); if (!sel.size) return toast("แตะเลือกแม่ที่ผ่านบนกระดาษก่อน");
      const ms = [...sel].sort((x, y) => x - y);
      if (confirm(`บันทึกย้อนหลังให้ ${st.name}\nผ่านแม่ ${ms.join(", ")} (${thDate(rdate)}) โดยไม่ถามคำถาม?`)) result(true, "", rdate); };
    app.querySelectorAll("[data-mae]").forEach(b => b.onclick = async () => { const m = +b.dataset.mae;
      if (undo) { if (!p[m]) return toast("แม่นี้ยังไม่ได้บันทึกผ่าน");
        const was = mulCount(p) >= 24; if (!confirm(`ยกเลิกการผ่านแม่ ${m} ของ ${st.name}?`)) return;
        const old = p[m]; delete p[m];
        try { await fb.F.setDoc(fb.F.doc(fb.db, "mul", st.id), { p, name: st.name, room, t: Date.now() }); mulAll[st.id] = { p: Object.assign({}, p) };
          toast(was ? `ยกเลิกแม่ ${m} แล้ว · คะแนนที่ส่งเข้า Sir'Earth Class ไปแล้วต้องแก้เองในสมุดคะแนน` : `ยกเลิกแม่ ${m} แล้ว`); }
        catch (e) { p[m] = old; toast("ยกเลิกไม่สำเร็จ: " + (e.message || e.code)); }
        return draw(); }
      sel.has(m) ? sel.delete(m) : sel.add(m); draw(); });
    app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { nq = +b.dataset.n; S.mulN = nq; save(); draw(); });
    $("#ask").onclick = () => { if (undo) return toast("กดเสร็จสิ้นการยกเลิกก่อน"); if (!sel.size) return toast("แตะเลือกแม่ที่นักเรียนท่องก่อน"); ask(); };
  };
  const ask = () => {
    const run = ++mulRun, qs = mulQs([...sel], nq); let i = 0, stop = null;
    const show = () => {
      if (run !== mulRun) return; if (i >= qs.length) return result(true);
      const [a, b] = qs[i];
      app.innerHTML = `<div class="top"><span class="tag">${esc(st.name)}</span><span class="tag">ข้อ ${i + 1}/${qs.length}</span></div>
<div class="mq big">${a} × ${b}</div><p class="muted" style="text-align:center;margin:0">คำตอบ (ครูดู): <b>${a * b}</b></p>
<div class="bar" style="height:16px;margin:10px 0"><i id="b3"></i></div>
<div class="judge"><button class="btn" id="y" style="background:var(--ok);border-color:var(--ok)">✓ ถูก</button><button class="btn" id="n" style="background:var(--bad);border-color:var(--bad)">✗ ผิด</button></div>`;
      let over = false; const fin = right => { if (over) return; over = true; stop && stop(); if (right) { i++; show(); } else result(false, `${a} × ${b} = ${a * b}`); };
      stop = bar3($("#b3"), MUL_SEC * 1000, () => fin(false));
      $("#y").onclick = () => fin(true); $("#n").onclick = () => fin(false);
    };
    show();
  };
  const result = async (pass, wrong, retro) => {
    const ms = [...sel].sort((x, y) => x - y);
    if (!pass) {
      app.innerHTML = `<div class="res bad"><h3>✗ ยังไม่ผ่าน</h3><div>ข้อที่พลาด: <b>${wrong}</b> (ตอบผิดหรือไม่ทัน ${MUL_SEC} วินาที)</div><div>ต้องท่องแม่ <b>${ms.join(", ")}</b> ใหม่ทั้งหมด แล้วตอบคำถามชุดใหม่</div></div>
<div class="row"><button class="btn" id="re">ท่องใหม่แล้ว ถามชุดใหม่</button><button class="btn ghost" id="bk">เลือกแม่ใหม่</button></div>`;
      $("#re").onclick = ask; $("#bk").onclick = draw; return;
    }
    const today0 = retro || today(); ms.forEach(m => p[m] = today0); sel.clear();
    const n = mulCount(p); let msg = "";
    try { await fb.F.setDoc(fb.F.doc(fb.db, "mul", st.id), { p, name: st.name, room, t: Date.now() }); mulAll[st.id] = { p };
      if (n >= 24 && roster.item) { const res = await secCall("dmMulScore", [[st.id]]); roster.scores[st.id] = roster.item.full || "5"; msg = `ส่งคะแนน ${esc(roster.item.full || "5")} เข้า Sir'Earth Class แล้ว ✓`; }
      else if (n >= 24) msg = `<b class="bad">ผ่านครบแล้ว แต่ยังไม่มีรายการคะแนน "ท่องสูตรคูณ" ใน Sir'Earth Class</b>`;
    } catch (e) { msg = `<b class="bad">บันทึกไม่สำเร็จ: ${esc(e.message || e.code)}</b> ลองกดผ่านอีกครั้ง`; ms.forEach(m => delete p[m]); }
    app.innerHTML = `<div class="res ok"><h3>✓ ${retro ? "บันทึกย้อนหลังแล้ว" : "ผ่าน"} แม่ ${ms.join(", ")}</h3><div>${esc(st.name)} ผ่านแล้ว <b>${n}/24</b> แม่${n >= 24 ? " · 🎉 ครบทุกแม่" : ""}</div>${msg ? `<div>${msg}</div>` : ""}</div>
<div class="row"><button class="btn" id="more">${retro ? "บันทึกแม่อื่นต่อ" : "ท่องแม่อื่นต่อ"}</button><button class="btn ghost" data-go="proctor-${encodeURIComponent(room)}">คนถัดไป</button></div>`;
    $("#more").onclick = draw;
  };
  draw();
}
