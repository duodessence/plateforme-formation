/* ============ Duo d'Essence – favoris ============
   Enregistré dans membres/<uid> : formationFav { "f-<fiche>" ou "i-<image>": titre }. Copie sur le téléphone, renvoyée en ligne à la prochaine ouverture.
   (« J'ai lu » et la progression ont été retirés le 27/12/2026 à la demande d'Émilie.) */
(function(){
  if (!window.firebase || !firebase.apps || !firebase.apps.length) return;
  const fs = firebase.firestore(), auth = firebase.auth();
  let LU = {}, FAV = {}, OK = null, REF = null, cleL = "", moi = "";
  const fiches = r => r.pages.filter(p => !p.go), toutes = () => FORMATION.flatMap(fiches);
  const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const texte = t => { const d = document.createElement("div"); d.innerHTML = t; return d.textContent.trim(); };
  const nbLu = (P, lu) => P.filter(p => lu[p.id]).length;
  const st = document.createElement("style");
  st.textContent = `.pg-b{background:#FFFDF6;border:1px solid var(--ligne);border-radius:14px;padding:12px 14px;margin:12px 0;display:block;text-decoration:none;color:var(--encre);font-size:14px}.pg-b b{color:var(--vert)}.pg-j{height:10px;border-radius:99px;background:#EADFC4;overflow:hidden;margin-top:8px}.pg-j i{display:block;height:100%;background:var(--or);border-radius:99px}
  .pg-l{display:flex;gap:8px;margin:14px 0}.pg-l button{min-height:48px;border-radius:12px;font:inherit;font-weight:600;font-size:15px;cursor:pointer;border:1.5px solid var(--or);background:#fff;color:var(--vert);padding:8px 14px}.pg-l .lu{flex:1}.pg-l .on{background:var(--vert);color:var(--creme);border-color:var(--vert)}
  .ptl,.ctile{position:relative}.pg-t{position:absolute;top:10px;right:10px;background:var(--vert);color:#FFF6DC;border-radius:99px;padding:3px 9px;font-size:12px;font-weight:700;z-index:2;font-family:inherit}
  .pg-c{margin-left:auto}.plist a .pg-c+i{margin-left:4px}
  figure[data-zoom]{position:relative}.pg-h{position:absolute;top:6px;right:6px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,253,246,.92);font-size:20px;line-height:1;cursor:pointer;padding:0;box-shadow:0 1px 4px rgba(0,0,0,.25);z-index:2;color:var(--vert)}`;
  document.head.appendChild(st);

  const garder = () => { try { localStorage.setItem(cleL, JSON.stringify({ LU, FAV, OK, afaire: AF })); } catch (x) {} };
  let AF = {};                                   // changements pas encore partis en ligne
  const envoyer = async () => { const K = Object.keys(AF).filter(k => OK === true || !k.startsWith("formationLu.")); if (!REF || !K.length) return; const d = {}, envoi = { ...AF }; K.forEach(k => { d[k] = envoi[k] === null ? firebase.firestore.FieldValue.delete() : envoi[k]; });
    try { await REF.update(d); K.forEach(k => { if (AF[k] === envoi[k]) delete AF[k]; }); garder(); } catch (x) {} };
  const noter = (champ, k, v) => { const M = champ === "formationLu" ? LU : FAV; if (v == null) delete M[k]; else M[k] = v; AF[champ + "." + k] = v == null ? null : v; garder(); rendre(); envoyer(); };

  function rendre(){
    if (!REF) return; document.querySelectorAll(".pg").forEach(x => x.remove());
    const h = (location.hash || "").replace("#", ""), sec = document.querySelector("section.on"); if (!sec) return;
    const el = (tag, cls, html) => { const x = document.createElement(tag); x.className = "pg " + cls; x.innerHTML = html; return x; };
    if (!h) {
      favoris(sec); return;
    }
    if (h.startsWith("f-")) { const id = h.slice(2), p = toutes().find(x => x.id === id), pg = sec.querySelector(".page");
      if (p && pg) { const f = !!FAV[h]; pg.after(el("div", "pg-l", `<button type="button" data-pg="fav" data-k="${e(h)}" data-t="${e(texte(p.t))}" aria-pressed="${f}" aria-label="Mettre cette fiche dans mes favoris">${f ? "❤️ Favori" : "🤍 Favori"}</button>`)); } }
    if (/^(visuels|[vf]-)/.test(h)) sec.querySelectorAll("figure[data-zoom]").forEach(f => { if (f.hidden || f.dataset.deck || f.classList.contains("masq")) return; f.appendChild(coeur("i-" + (f.dataset.orig || f.dataset.zoom), (f.querySelector("figcaption") || {}).textContent || "Visuel")); });
  }
  function coeur(k, t){ const b = document.createElement("button"), o = !!FAV[k]; b.type = "button"; b.className = "pg pg-h"; b.dataset.pg = "fav"; b.dataset.k = k; b.dataset.t = t.trim(); b.textContent = o ? "❤️" : "🤍"; b.setAttribute("aria-pressed", o); b.setAttribute("aria-label", (o ? "Enlever des favoris : " : "Mettre dans mes favoris : ") + t.trim()); return b; }
  function favoris(sec){
    const K = Object.keys(FAV), F = K.filter(k => k.startsWith("f-") && toutes().some(p => "f-" + p.id === k)), I = K.filter(k => k.startsWith("i-")).map(k => { const c = k.slice(2), a = window.AJ_IMAGE ? AJ_IMAGE(c) : null; if (a && a.masque) return null; const z = a && a.cle || c, src = a && a.mini || BON[c]; return src ? { k, z, src, t: a && a.titre || FAV[k] } : null; }).filter(Boolean);
    const d = document.createElement("div"); d.className = "pg pg-b";
    d.innerHTML = `<b>❤️ Mes favoris</b>` + (F.length || I.length ? "" : `<div class="small" style="color:var(--gris);margin-top:4px">Appuie sur 🤍 dans une fiche ou sur un visuel pour le retrouver ici.</div>`) + F.map(k => `<a class="lnk" href="#${e(k)}"><span>📄</span>${e(FAV[k])}<i>›</i></a>`).join("") + (I.length ? `<div class="gal gp" style="margin-top:10px">${I.map(x => `<figure data-zoom="${e(x.z)}" data-fn="visuel.jpg" data-c="${e(x.k)}"><img src="${e(x.src)}" alt="${e(x.t)}" loading="lazy"><figcaption>${e(x.t)}</figcaption></figure>`).join("")}</div>` : "");
    d.querySelectorAll("figure").forEach(f => { const b = coeur(f.dataset.c, f.querySelector("figcaption").textContent); b.classList.remove("pg"); f.appendChild(b); });
    const T = sec.querySelectorAll(".tile"); if (T.length) T[T.length - 1].after(d); else sec.appendChild(d);
  }
  window.addEventListener("click", ev => { const b = ev.target.closest && ev.target.closest("[data-pg]"); if (!b) return; ev.preventDefault(); ev.stopPropagation(); const k = b.dataset.k;
    { const v = !FAV[k]; noter("formationFav", k, v ? b.dataset.t.slice(0, 80) || "Favori" : null); toast(v ? "Ajouté à tes favoris ❤️" : "Enlevé des favoris"); } }, true);
  window.addEventListener("hashchange", () => setTimeout(rendre, 5)); document.addEventListener("aj-rendu", rendre); window.addEventListener("online", envoyer);

  auth.onAuthStateChanged(async u => { REF = null; if (!u) return; moi = u.uid; cleL = "duo-progres-" + u.uid; let L = {}; try { L = JSON.parse(localStorage.getItem(cleL)) || {}; } catch (x) {}
    const r = fs.collection("membres").doc(u.uid); let d = null; try { const s = await r.get(); if (!s.exists) return; d = s.data(); } catch (x) { if (!L.LU) return; } if (moi !== u.uid || (d && d.bloque)) return;
    OK = d ? (d.formationOk ?? null) : L.OK; LU = { ...(d && OK === true ? d.formationLu : L.LU) || {} }; FAV = { ...(d ? d.formationFav : L.FAV) || {} }; AF = L.afaire || {};
    Object.entries(AF).forEach(([k, v]) => { const i = k.indexOf("."), M = k.slice(0, i) === "formationLu" ? LU : FAV, c = k.slice(i + 1); if (v === null) delete M[c]; else M[c] = v; });
    REF = r; garder(); rendre(); envoyer(); });

})();
