/* ============ Duo d'Essence – « J'ai lu », progression et favoris ============
   Enregistré dans membres/<uid> : formationLu { <fiche>: date } et formationOk (elle accepte ou non qu'Émilie voie ses fiches ; sinon formationLu reste sur son téléphone), formationFav { "f-<fiche>" ou "i-<image>": titre }.
   Copie sur le téléphone, renvoyée en ligne à la prochaine ouverture si l'enregistrement n'est pas passé. */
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
  .pg-go{display:flex;align-items:center;gap:14px;background:var(--vert);color:#FFF6DC;border:1.5px solid var(--or);border-radius:18px;padding:18px 16px;margin:14px 0;text-decoration:none}.pg-go .r{flex:none;width:52px;height:52px;border-radius:50%;background:var(--or);color:var(--vert);display:grid;place-items:center;font-size:24px;font-weight:700}.pg-go b{display:block;font-family:"Playfair Display",serif;font-size:22px;line-height:1.2}.pg-go span.d{display:block;font-size:15px;line-height:1.4;margin-top:3px}.pg-go.fini{background:#FFFDF6;color:var(--encre)}.pg-go.fini b{color:var(--vert)}
  .pg-s{margin:12px 0 4px}.pg-s b{color:var(--vert);font-size:15px}.pg-p{display:flex;gap:5px;margin-top:7px}.pg-p a{flex:1;height:44px;margin:-17px 0;display:flex;align-items:center}.pg-p a i{display:block;width:100%;height:10px;border-radius:99px;background:#EADFC4}.pg-p a.ok i{background:var(--vert)}.pg-p a.ici i{background:var(--or)}
  .pg-l .fin{flex:1;background:var(--or);border-color:var(--or);font-size:16px;min-height:54px}
  .pg-c{margin-left:auto}.plist a .pg-c+i{margin-left:4px}
  figure[data-zoom]{position:relative}.pg-h{position:absolute;top:6px;right:6px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,253,246,.92);font-size:20px;line-height:1;cursor:pointer;padding:0;box-shadow:0 1px 4px rgba(0,0,0,.25);z-index:2;color:var(--vert)}`;
  document.head.appendChild(st);

  const garder = () => { try { localStorage.setItem(cleL, JSON.stringify({ LU, FAV, OK, afaire: AF })); } catch (x) {} };
  let AF = {};                                   // changements pas encore partis en ligne
  const envoyer = async () => { const K = Object.keys(AF).filter(k => OK === true || !k.startsWith("formationLu.")); if (!REF || !K.length) return; const d = {}, envoi = { ...AF }; K.forEach(k => { d[k] = envoi[k] === null ? firebase.firestore.FieldValue.delete() : envoi[k]; });
    try { await REF.update(d); K.forEach(k => { if (AF[k] === envoi[k]) delete AF[k]; }); garder(); } catch (x) {} };
  const noter = (champ, k, v) => { const M = champ === "formationLu" ? LU : FAV; if (v == null) delete M[k]; else M[k] = v; AF[champ + "." + k] = v == null ? null : v; garder(); rendre(); envoyer(); };

  const barre = (P, titre) => { const n = nbLu(P, LU), t = P.length, pc = t ? Math.round(n / t * 100) : 0; return `<b>${titre}</b> : ${n} fiche${n > 1 ? "s" : ""} sur ${t}${pc === 100 ? " 🎉 Bravo, tu as tout lu !" : ""}<div class="pg-j" role="img" aria-label="${pc} % lu"><i style="width:${pc}%"></i></div>`; };
  /* parcours de démarrage : un seul bouton qui mène à la bonne étape */
  const DEM = () => fiches(FORMATION[0]), nomEt = p => texte(p.t).replace(/^Étape \d+ · /, "");
  function depart(){ const D = DEM(), n = nbLu(D, LU), i = D.findIndex(p => !LU[p.id]), a = document.createElement("a"); a.className = "pg pg-go" + (i < 0 ? " fini" : "");
    if (i < 0) { a.href = "#r-demarrage"; a.innerHTML = `<span class="r">🎉</span><span><b>Démarrage terminé</b><span class="d">Bravo ! Tu peux revoir les étapes quand tu veux.</span></span>`; }
    else { a.href = "#f-" + D[i].id; a.innerHTML = `<span class="r">▶</span><span><b>${n ? "Je continue" : "Je commence ici"}</b><span class="d">Étape ${i + 1} sur ${D.length} : ${e(nomEt(D[i]))}</span></span>`; }
    return a; }
  function rendre(){
    if (!REF) return; document.querySelectorAll(".pg").forEach(x => x.remove());
    const h = (location.hash || "").replace("#", ""), sec = document.querySelector("section.on"); if (!sec) return;
    const el = (tag, cls, html) => { const x = document.createElement(tag); x.className = "pg " + cls; x.innerHTML = html; return x; };
    if (!h) {
      const T = toutes(), s = sec.querySelector(".srch"), suiv = nbLu(DEM(), LU) === DEM().length ? T.find(p => !LU[p.id]) : null;
      if (s) s.before(depart());
      if (s) { const b = el("a", "pg-b", barre(T, "📚 Ma formation") + (suiv ? `<div style="margin-top:8px">👉 À lire maintenant : <b>${suiv.t}</b></div>` : "")); b.href = suiv ? "#f-" + suiv.id : "#formation"; s.after(b); b.after(el("div", "pg-b", `<label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer"><input type="checkbox" id="pgOk" style="width:24px;height:24px;flex:none" ${OK === true ? "checked" : ""}><span><b>J'accepte qu'Émilie voie mes fiches lues</b><br><span class="small" style="color:var(--gris)">Elle peut mieux t'aider. Sans ça, tes fiches restent seulement sur ton téléphone. Tu peux changer d'avis.</span></span></label>`)); }
      favoris(sec); return;
    }
    if (h === "formation") { const w = sec.querySelector(".welcome"); if (w) w.after(depart()); const s = sec.querySelector(".stiles"); if (s) s.before(el("div", "pg-b", barre(toutes(), "📚 Ma formation"))); }
    if (h.startsWith("r-")) { const r = FORMATION.find(x => x.id === h.slice(2)), w = sec.querySelector("#fwrap"); if (r && w) w.prepend(el("div", "pg-b", barre(fiches(r), "Cette partie"))); }
    if (h === "formation" || /^[rf]-/.test(h)) sec.querySelectorAll('a[href^="#r-"],a[href^="#f-"]').forEach(a => {
      if (a.closest(".pnav,.pg")) return; const id = a.getAttribute("href").slice(3), tuile = a.matches(".ptl,.ctile"), liste = a.closest(".plist"); if (!tuile && !liste) return; let t = "";
      if (a.getAttribute("href").startsWith("#r-")) { const r = FORMATION.find(x => x.id === id); if (r) { const P = fiches(r), n = nbLu(P, LU); t = n === P.length ? "✅" : n ? n + "/" + P.length : ""; } } else if (LU[id]) t = "✅";
      if (!t) return; const s = el("span", tuile ? "pg-t" : "pg-c", t); liste && a.querySelector("i") ? a.insertBefore(s, a.querySelector("i")) : a.appendChild(s); });
    if (h.startsWith("f-")) { const id = h.slice(2), p = toutes().find(x => x.id === id), pg = sec.querySelector(".page");
      if (p && pg) { const f = !!FAV[h], D = DEM(), k = D.indexOf(p);
        if (k >= 0) pg.before(el("div", "pg-s", `<b>Étape ${k + 1} sur ${D.length}</b><div class="pg-p">${D.map((x, j) => `<a href="#f-${x.id}" class="${j === k ? "ici" : LU[x.id] ? "ok" : ""}" aria-label="Étape ${j + 1} : ${e(nomEt(x))}${LU[x.id] ? ", faite" : ""}"><i></i></a>`).join("")}</div>`));
        if (k >= 0 && !LU[id]) pg.after(el("div", "pg-l", `<button type="button" class="fin" data-pg="fin" data-k="${e(id)}">${k < D.length - 1 ? "✓ J'ai fini, étape suivante ›" : "✓ J'ai fini le démarrage 🎉"}</button>`)); else pg.after(el("div", "pg-l", `<button type="button" class="lu ${LU[id] ? "on" : ""}" data-pg="lu" data-k="${e(id)}" aria-pressed="${!!LU[id]}">${LU[id] ? "✅ Fiche lue" : "☐ J'ai lu cette fiche"}</button><button type="button" data-pg="fav" data-k="${e(h)}" data-t="${e(texte(p.t))}" aria-pressed="${f}" aria-label="Mettre cette fiche dans mes favoris">${f ? "❤️ Favori" : "🤍 Favori"}</button>`)); } }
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
    if (b.dataset.pg === "fin") { const D = DEM(), i = D.findIndex(p => p.id === k); noter("formationLu", k, new Date().toISOString()); if (D[i + 1]) { toast("Étape " + (i + 1) + " faite ✓"); location.hash = "#f-" + D[i + 1].id; } else { toast("Démarrage terminé, bravo 🎉"); location.hash = "#formation"; } return; }
    if (b.dataset.pg === "lu") { const v = !LU[k]; noter("formationLu", k, v ? new Date().toISOString() : null); toast(v ? "Fiche lue ✓" : "Fiche à relire"); }
    else { const v = !FAV[k]; noter("formationFav", k, v ? b.dataset.t.slice(0, 80) || "Favori" : null); toast(v ? "Ajouté à tes favoris ❤️" : "Enlevé des favoris"); } }, true);
  document.addEventListener("change", async ev => { if (ev.target.id !== "pgOk" || !REF) return; const v = ev.target.checked; ev.target.disabled = true;
    try { await REF.update(v ? { formationOk: true, formationLu: { ...LU } } : { formationOk: false, formationLu: firebase.firestore.FieldValue.delete() }); OK = v; Object.keys(AF).forEach(k => { if (k.startsWith("formationLu.")) delete AF[k]; }); garder(); toast(v ? "Merci, Émilie peut t'aider ✓" : "Tes fiches ne sont plus visibles"); } catch (x) { toast("Pas enregistré, réessaie avec internet"); } rendre(); });
  window.addEventListener("hashchange", () => setTimeout(rendre, 5)); document.addEventListener("aj-rendu", rendre); window.addEventListener("online", envoyer);

  auth.onAuthStateChanged(async u => { REF = null; if (!u) return; moi = u.uid; cleL = "duo-progres-" + u.uid; let L = {}; try { L = JSON.parse(localStorage.getItem(cleL)) || {}; } catch (x) {}
    const r = fs.collection("membres").doc(u.uid); let d = null; try { const s = await r.get(); if (!s.exists) return; d = s.data(); } catch (x) { if (!L.LU) return; } if (moi !== u.uid || (d && d.bloque)) return;
    OK = d ? (d.formationOk ?? null) : L.OK; LU = { ...(d && OK === true ? d.formationLu : L.LU) || {} }; FAV = { ...(d ? d.formationFav : L.FAV) || {} }; AF = L.afaire || {};
    Object.entries(AF).forEach(([k, v]) => { const i = k.indexOf("."), M = k.slice(0, i) === "formationLu" ? LU : FAV, c = k.slice(i + 1); if (v === null) delete M[c]; else M[c] = v; });
    REF = r; garder(); rendre(); envoyer(); });

  /* pour la page « Mon équipe » d'Emilie */
  window.PROGRES = lu => { lu = lu || {}; const T = toutes(), D = fiches(FORMATION[0]), dates = Object.values(lu).filter(x => typeof x === "string").sort(); return { n: nbLu(T, lu), t: T.length, dem: nbLu(D, lu), demT: D.length, suiv: texte(((D.find(p => !lu[p.id]) || T.find(p => !lu[p.id])) || { t: "" }).t), dern: dates.pop() || "", parties: FORMATION.map(r => ({ t: texte(r.t), n: nbLu(fiches(r), lu), t2: fiches(r).length })) }; };
})();
