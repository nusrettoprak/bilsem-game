// Gizli ebeveyn menüsü: çark 3 saniye basılı tutulunca açılır.
import { resetProgress, unlockAll } from "../state.js";
import { buildReport, focusList, examRows } from "../report.js";

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Uzun basma. Erken bırakılırsa iptal olur. Ayırma fonksiyonu döndürür. */
export function attachLongPress(el, ms, onFire) {
  let timer = null;
  const cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    el.classList.remove("holding");
  };
  const start = (e) => {
    e.preventDefault();
    cancel();
    el.classList.add("holding");
    timer = setTimeout(() => {
      timer = null;
      el.classList.remove("holding");
      onFire();
    }, ms);
  };
  const block = (e) => e.preventDefault();
  el.addEventListener("pointerdown", start);
  el.addEventListener("pointerup", cancel);
  el.addEventListener("pointercancel", cancel);
  el.addEventListener("pointerleave", cancel);
  el.addEventListener("contextmenu", block);
  return () => {
    cancel();
    el.removeEventListener("pointerdown", start);
    el.removeEventListener("pointerup", cancel);
    el.removeEventListener("pointercancel", cancel);
    el.removeEventListener("pointerleave", cancel);
    el.removeEventListener("contextmenu", block);
  };
}

const RATES = [
  ["Yavaş", 0.75],
  ["Normal", 0.9],
  ["Hızlı", 1.1],
];

export function openParentMenu(ctx) {
  if (document.querySelector(".overlay")) return;
  const ov = document.createElement("div");
  ov.className = "overlay";

  let view = "menu";

  function examHtml(st) {
    const rows = examRows(st.examHistory);
    if (!rows.length) return `<h4>Deneme sınavları</h4><p>Henüz deneme sınavı yapılmadı. Haritadaki "Deneme sınavı" düğmesiyle başlatılabilir.</p>`;
    const last = buildReport(rows[0].stats).filter((r) => r.pct < 100).slice(0, 5);
    return `
      <h4>Son deneme sınavları</h4>
      <table class="rep-exams">
        <tr><th>Tarih</th><th>Doğru</th><th>Süre</th><th>Boş</th></tr>
        ${rows.map((r) => `<tr><td>${r.date}</td><td><b>${r.score}</b></td><td>${r.minutes} dk</td><td>${r.blank}</td></tr>`).join("")}
      </table>
      ${last.length ? `<p class="rep-note">Son sınavda yanlış ya da boş olan tipler: ${last.map((r) => `${esc(r.name)} ${r.correct}/${r.seen}`).join(" · ")}</p>` : ""}
      <h4>Bütün sorular (testler + sınavlar)</h4>`;
  }

  function reportHtml(st) {
    const rows = buildReport(st.questionStats);
    if (!rows.length) return `<p>Henüz çözülmüş soru yok. Birkaç test çözüldükten sonra burada hangi soru tiplerinde zorlandığı görünecek.</p>`;
    const seen = rows.reduce((n, r) => n + r.seen, 0), correct = rows.reduce((n, r) => n + r.correct, 0);
    const focus = focusList(rows);
    const line = (r) => `
      <div class="rep-row ${r.band}">
        <div class="rep-name">${esc(r.name)}<small>${r.levels.map((l) => `${l.label} ${l.correct}/${l.seen}`).join(" · ")}</small></div>
        <div class="rep-bar"><span style="width:${r.pct}%"></span></div>
        <div class="rep-pct">${r.fewData ? "az veri" : `%${r.pct}`}<small>${r.correct}/${r.seen}</small></div>
      </div>`;
    return `
      <div class="row">Toplam: <b>${correct}/${seen}</b> doğru (%${Math.round((100 * correct) / seen)})</div>
      ${focus.length ? `<div class="row rep-focus">Çalışılması önerilen: <b>${esc(focus.join(", "))}</b></div>` : ""}
      <div class="rep-list">${rows.map(line).join("")}</div>
      <p class="rep-note">Bu iPad'de bugüne kadar çözülen bütün sorular. Renk, tipin en zayıf düzeyine göredir: kırmızı %70 altı · sarı %70–84 · yeşil %85 ve üstü. 5 sorudan az görülen tipler "az veri".</p>`;
  }

  function draw() {
    const st = ctx.getState();
    if (view === "report") {
      ov.innerHTML = `
      <div class="panel report" role="dialog" aria-label="Rapor">
        <div class="row rep-head"><h3>Soru tiplerine göre rapor</h3><button class="btn small green" data-a="back" type="button">Geri</button></div>
        ${examHtml(st)}
        ${reportHtml(st)}
        <div class="row"><button class="btn green" data-a="back" type="button">Geri</button></div>
      </div>`;
      return;
    }
    ov.innerHTML = `
      <div class="panel" role="dialog" aria-label="Ebeveyn menüsü">
        <h3>Ebeveyn menüsü</h3>
        <div class="row">Altın: <b>${st.gold}</b> · Açık ada: <b>${Math.min(st.unlockedLevel + 1, ctx.levels.length)}</b> / ${ctx.levels.length}</div>
        <div class="row">
          <button class="btn small ${st.settings.sound ? "active" : "secondary"}" data-a="sound" type="button">Ses: ${st.settings.sound ? "Açık" : "Kapalı"}</button>
        </div>
        <div class="row">Konuşma hızı:
          ${RATES.map(([label, r]) => `<button class="btn small ${st.settings.rate === r ? "active" : "secondary"}" data-a="rate" data-r="${r}" type="button">${label}</button>`).join("")}
        </div>
        <div class="row"><button class="btn small secondary" data-a="report" type="button">Rapor</button></div>
        <div class="row">
          <button class="btn small secondary" data-a="unlock" type="button">Tüm adaları aç</button>
          <button class="btn small" data-a="reset" type="button">İlerlemeyi sıfırla</button>
        </div>
        <div class="row"><button class="btn green" data-a="close" type="button">Kapat</button></div>
      </div>`;
  }

  ov.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b) return;
    const st = ctx.getState();
    const a = b.dataset.a;
    if (a === "sound") ctx.setState({ ...st, settings: { ...st.settings, sound: !st.settings.sound } });
    else if (a === "rate") {
      const rate = Number(b.dataset.r);
      ctx.setState({ ...st, settings: { ...st.settings, rate } });
      ctx.audio.speak("Merhaba küçük korsan!", { rate });
    } else if (a === "report") view = "report";
    else if (a === "back") view = "menu";
    else if (a === "unlock") ctx.setState(unlockAll(st, ctx.levels.length));
    else if (a === "reset") {
      if (!window.confirm("Tüm ilerleme silinsin mi?")) return;
      ctx.setState(resetProgress(st));
    } else if (a === "close") {
      ov.remove();
      ctx.navigate("map");
      return;
    }
    draw();
  });

  draw();
  document.body.appendChild(ov);
}
