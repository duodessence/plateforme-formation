/* ============ Duo d'Essence – contenus ajoutés par Emilie depuis la plateforme (images, textes, liens, catégories) ============
   Base : contenu/<id> (fiche + miniature) et contenuImg/<id> (grande image). L'équipe lit, seule Emilie écrit (règles Firestore). */
(function(){
  if (!window.firebase || !firebase.apps || !firebase.apps.length) return;
  const ADMIN = ["boutyemiliepro@gmail.com", "boutyemilie1803@gmail.com"], auth = firebase.auth(), fs = firebase.firestore(), C = fs.collection("contenu"), CI = fs.collection("contenuImg");
  let L = [], admin = false, gerer = false, stop = null, erreur = "", charge = false;
  const recent = x => x.cree && Date.now() - new Date(x.cree).getTime() < 7 * 864e5;
  const nid = () => "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const page = () => (location.hash || "").replace("#", "");
  const okUrl = u => /^https?:\/\//i.test(u || "");
  const st = document.createElement("style");
  st.textContent = `.aj{margin-top:18px}.aj figure{position:relative}.aj-n{position:absolute;top:6px;left:6px;background:var(--rouge);color:#fff;border-radius:99px;font-size:11px;font-weight:700;padding:2px 8px}
  .aj-t{background:#fff;border:1px solid var(--ligne);border-radius:12px;padding:12px;margin:8px 0}.aj-t p{white-space:pre-line;margin:6px 0 10px;font-size:14px}
  .aj-b{border:1.5px dashed var(--or);border-radius:14px;padding:12px;margin:18px 0;background:#FFFDF6}.aj-b b{display:block;margin-bottom:8px;color:var(--vert)}.aj-b .bts{display:flex;flex-wrap:wrap;gap:8px}.aj-b .btn{padding:10px 12px;font-size:14px}
  .aj-g{display:flex;gap:6px;padding:6px 8px 8px}.aj-g button{flex:1;min-width:0;padding:0;min-height:36px;border:1px solid var(--ligne);background:#fff;border-radius:8px;font-size:14px;cursor:pointer}figure .aj-g{padding:4px;gap:4px}#zoom #ajDl{display:none;position:fixed;top:auto;right:auto;bottom:18px;left:50%;transform:translateX(-50%);width:auto;height:auto;border-radius:99px;padding:12px 18px;font-size:15px;white-space:nowrap}
  figure.masq img{opacity:.3}.aj-m{display:block;width:100%;border:0;background:var(--creme);padding:8px;font-size:12px;cursor:pointer}
  #ajOv{position:fixed;inset:0;z-index:70;background:rgba(20,30,24,.55);display:flex;align-items:flex-end;justify-content:center}#ajOv .in{background:var(--papier);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 16px 26px}
  #ajOv label{display:block;font-size:13px;font-weight:600;margin:12px 0 4px}#ajOv input,#ajOv textarea,#ajOv select{width:100%;box-sizing:border-box;border:1px solid var(--ligne);background:#fff;border-radius:10px;padding:11px 12px;font:inherit;font-size:16px}#ajOv textarea{min-height:130px}
  #ajOv .ft{display:flex;gap:8px;margin-top:16px}#ajOv .ft .btn{flex:1}#ajOv .er{color:var(--rouge);font-size:14px;min-height:18px;margin-top:8px}`;
  document.head.appendChild(st);

  /* ---- catégories ajoutées ---- */
  const majCats = () => {
    const nett = n => { if (n.kids) { n.kids = n.kids.filter(k => !k._aj); n.kids.forEach(nett); } }; nett(VIS);
    tri(L.filter(x => x.type === "cat")).forEach(x => { const p = (vFind(x.page) || [VIS])[0]; (p.kids ? p : VIS).kids.push({ id: x.id, ic: "vgift", t: esc(x.titre), h: "", _aj: 1 }); });
  };
  const tri = a => a.slice().sort((x, y) => (x.ordre || 0) - (y.ordre || 0));
  const feuilles = () => { const o = []; const va = (n, c) => (n.kids || []).forEach(k => k.kids ? va(k, c + k.t + " › ") : o.push(["v-" + k.id, c + k.t])); va(VIS, "🖼️ "); FORMATION.forEach(r => r.pages.forEach(p => o.push(["f-" + p.id, "🎓 " + r.t + " › " + p.t]))); return o; };
  const deci = t => { const d = document.createElement("div"); d.innerHTML = t; return d.textContent; };

  /* ---- affichage ---- */
  const outils = (x) => gerer ? `${x.type === "image" ? `<button class="aj-m" data-aj="remplacer" data-id="aj_${esc(x.id)}">🔄 Remplacer</button>` : ""}<div class="aj-g"><button data-aj="haut" data-id="${esc(x.id)}" aria-label="Avancer">⬅️</button><button data-aj="bas" data-id="${esc(x.id)}" aria-label="Reculer">➡️</button><button data-aj="modif" data-id="${esc(x.id)}" aria-label="Modifier">✏️</button></div>` : "";
  window.AJ_IMAGE = c => { if (L.some(x => x.type === "masque" && x.cle === c)) return { masque: true }; const x = /^aj_/.test(c) ? L.find(y => "aj_" + y.id === c) : L.find(y => y.type === "remplace" && y.cle === c); if (!x) return /^aj_/.test(c) ? { masque: true } : null; const k = "aj_" + x.id; if (!BON[k]) BON[k] = x.mini; return { cle: k, mini: x.mini, titre: x.titre }; };
  function injecter(){ dessiner(); document.dispatchEvent(new Event("aj-rendu")); }
  function dessiner(){
    document.body.classList.toggle("admin", admin);
    document.querySelectorAll(".aj,.aj-b,.aj-m,.aj-acc").forEach(e => e.remove());
    const h = page(), masq = new Set(L.filter(x => x.type === "masque").map(x => x.cle));
    if (!h) {
      if (auth.currentUser) { const c = document.createElement("p"); c.className = "aj-acc small"; c.style.cssText = "text-align:center;color:var(--gris);margin:22px 0"; c.innerHTML = `Connectée : ${esc(auth.currentUser.email || "")}<br><button type="button" class="btn ghost" data-aj="sortir" style="margin-top:8px">Changer de compte</button>`; const v = document.querySelector("#v-home"); if (v) v.appendChild(c); }
      const n = L.filter(x => recent(x) && /^(image|texte|lien|remplace)$/.test(x.type)), P = {}; n.forEach(x => P[x.page] = (P[x.page] || 0) + 1);
      const noms = new Map(feuilles()), d = document.createElement("div"); d.className = "aj-acc key";
      const li = Object.keys(P).filter(k => noms.has(k)).map(k => `<a class="lnk" href="#${esc(k)}"><span>🆕</span>${noms.get(k)} (${P[k]})<i>›</i></a>`).join("");
      if (admin) { const p = document.createElement("div"); p.className = "aj-b"; p.innerHTML = `<b>👑 Toi seule vois ceci</b><div class="bts"><button class="btn or" data-aj="partout" style="flex:1;min-height:52px;font-size:16px">➕ Ajouter des visuels</button></div>`; const s0 = document.querySelector("#v-home .srch"); if (s0) s0.after(p); }
      if (li) { d.innerHTML = `<b>🆕 Nouveau cette semaine</b>${li}`; const s = document.querySelector("#v-home .srch"); if (s) s.after(d); }
      return;
    }
    const sec = document.querySelector("section.on"); if (!sec || !/^(visuels|[vf]-)/.test(h)) return;
    const rempl = new Map(L.filter(x => x.type === "remplace").map(x => [x.cle, x]));
    sec.querySelectorAll("figure[data-zoom]").forEach(f => { const im = f.querySelector("img"), cap = f.querySelector("figcaption");
      if (f.dataset.orig) { f.dataset.zoom = f.dataset.orig; if (im) im.src = BON[f.dataset.orig]; if (cap && f._cap != null) cap.innerHTML = f._cap; delete f.dataset.orig; f.querySelectorAll(".aj-n").forEach(e => e.remove()); }
      const x = rempl.get(f.dataset.zoom); if (!x) return; f.dataset.orig = f.dataset.zoom; f.dataset.zoom = "aj_" + x.id; if (!BON["aj_" + x.id]) BON["aj_" + x.id] = x.mini; if (im) im.src = x.mini;
      if (cap) { f._cap = cap.innerHTML; if (x.titre && !f.dataset.deck) cap.textContent = x.titre; } if (recent(x) && !f.hidden) { f.style.position = "relative"; const n = document.createElement("span"); n.className = "aj-n"; n.textContent = "Mis à jour"; f.appendChild(n); } });
    sec.querySelectorAll("figure[data-zoom]").forEach(f => { const k = f.dataset.orig || f.dataset.zoom; if (/^aj_/.test(k)) return; const m = masq.has(k); f.classList.toggle("masq", m && admin);
      if (m && !admin) { f.remove(); return; }
      if (admin && gerer && !f.hidden && !f.dataset.deck) { const b = document.createElement("button"); b.className = "aj-m"; b.dataset.aj = "masque"; b.dataset.id = k; b.textContent = m ? "👁️ Remettre pour l'équipe" : "🙈 Masquer à l'équipe"; f.appendChild(b);
        if (!/\.pdf$/i.test(BON[k] || "")) { const c = document.createElement("button"); c.className = "aj-m"; c.dataset.aj = "remplacer"; c.dataset.id = k; c.textContent = "🔄 Remplacer"; f.insertBefore(c, b); if (f.dataset.orig) { const o = document.createElement("button"); o.className = "aj-m"; o.dataset.aj = "ancienne"; o.dataset.id = k; o.textContent = "↩️ Remettre l'ancienne"; f.insertBefore(o, b); } } } });
    const pg = sec.querySelector(".page"), bar = document.createElement("div"); bar.className = "aj-b";
    if (/^[vf]-/.test(h) && pg) {
      const M = tri(L.filter(x => x.page === h)), im = M.filter(x => x.type === "image"), tx = M.filter(x => x.type === "texte"), li = M.filter(x => x.type === "lien" && okUrl(x.url)), d = document.createElement("div"); d.className = "aj";
      const nv = x => recent(x) ? '<span class="aj-n">Nouveau</span>' : "";
      im.forEach(x => { if (!BON["aj_" + x.id]) BON["aj_" + x.id] = x.mini; });
      d.innerHTML = (im.length ? `<div class="gal gp">${im.map(x => `<figure data-zoom="aj_${esc(x.id)}" data-fn="${esc((x.titre || "visuel").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"))}.jpg"><img src="${esc(x.mini)}" alt="${esc(x.titre)}" loading="lazy">${nv(x)}<figcaption>${esc(x.titre)}</figcaption>${outils(x)}</figure>`).join("")}</div>` : "")
        + tx.map(x => `<div class="aj-t"><b>${esc(x.titre)}</b>${recent(x) ? " 🆕" : ""}<p>${esc(x.texte)}</p><button class="btn or" data-aj="copier" data-id="${esc(x.id)}">📋 Copier</button>${outils(x)}</div>`).join("")
        + li.map(x => `<a class="lnk" href="${esc(x.url)}" target="_blank" rel="noopener"><span>🔗</span>${esc(x.titre)}${recent(x) ? " 🆕" : ""}<i>›</i></a>${outils(x)}`).join("");
      if (!M.length && charge && !admin && !pg.textContent.trim()) d.innerHTML = '<p class="small">Les visuels arrivent bientôt ici.</p>';
      pg.appendChild(d);
      if (admin) { const cat = L.find(x => x.type === "cat" && "v-" + x.id === h);
        bar.innerHTML = `<b>👑 Ajouter sur cette page</b><div class="bts"><button class="btn" data-aj="image">🖼️ Des images</button><button class="btn" data-aj="texte">📝 Un texte</button><button class="btn" data-aj="lien">🔗 Un lien</button><button class="btn ghost" data-aj="gerer">${gerer ? "✅ J'ai fini" : "⚙️ Remplacer, ranger, modifier"}</button>${cat ? `<button class="btn ghost" data-aj="modif" data-id="${esc(cat.id)}">✏️ La catégorie</button>` : ""}</div>`; pg.appendChild(bar); }
    } else if (admin && (h === "visuels" || /^v-/.test(h))) { bar.innerHTML = `<b>👑 Toi seule vois ceci</b><div class="bts"><button class="btn or" data-aj="partout">➕ Ajouter des visuels</button><button class="btn" data-aj="cat">📁 Nouvelle catégorie ici</button></div>`; sec.querySelector("#vwrap").appendChild(bar); }
    if (admin && erreur && bar.isConnected) bar.insertAdjacentHTML("beforeend", `<p class="small" style="color:var(--rouge)">${esc(erreur)}</p>`);
  }
  const apres = () => setTimeout(injecter, 0);
  window.addEventListener("hashchange", () => { gerer = false; apres(); });

  /* ---- grande image chargée quand on ouvre ---- */
  const pleine = {};
  async function grande(k){ const id = k.slice(3); if (pleine[id]) return pleine[id]; const s = await CI.doc(id).get(); if (!s.exists) return ""; const p = s.data().src.split(","), b = atob(p[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return pleine[id] = BON[k] = URL.createObjectURL(new Blob([a], { type: "image/jpeg" })); }
  const zAvant = zShow, dl = document.createElement("button"); dl.id = "ajDl"; dl.type = "button"; dl.textContent = "⬇️ Enregistrer l'image"; $("#zoom").appendChild(dl);
  zShow = function(i){ zAvant(i); const z = zList[zI], k = z && z.dataset.zoom, mien = !!k && k.startsWith("aj_"); dl.style.display = mien ? "block" : "none"; if (mien) { dl.dataset.dl = k; dl.dataset.fn = z.dataset.fn || ""; } if (k && k.startsWith("aj_")) grande(k).then(u => { if (u && zList[zI] === z) $("#zoomImg").src = u; }).catch(() => {}); };

  /* ---- fenêtre ---- */
  function fenetre(titre, corps, ok, sup){
    const o = document.createElement("div"); o.id = "ajOv";
    o.innerHTML = `<div class="in"><h2 style="margin:0">${esc(titre)}</h2><form>${corps}<div class="er"></div><div class="ft">${sup ? '<button type="button" class="btn danger" data-s>🗑️ Supprimer</button>' : ""}<button type="button" class="btn ghost" data-n>Annuler</button><button class="btn or">Enregistrer</button></div></form></div>`;
    document.body.appendChild(o); const er = o.querySelector(".er"), f = o.querySelector("form"), bt = f.querySelector(".btn.or");
    const lance = async fn => { bt.disabled = true; er.textContent = "Enregistrement…"; try { await fn(er); o.remove(); toast("C'est en ligne ✓"); } catch (e) { bt.disabled = false; er.textContent = dit(e); } };
    o.querySelector("[data-n]").onclick = () => o.remove(); f.onsubmit = e => { e.preventDefault(); lance(er => ok(f, er)); };
    if (sup) { const s = o.querySelector("[data-s]"); s.onclick = () => { if (!s.dataset.sure) { s.dataset.sure = 1; s.textContent = "Sûre ? Touche encore"; return; } lance(sup); }; }
    return o;
  }
  const dit = e => e && e.moi ? e.moi : /permission/.test((e && e.code) || "") ? "Le réglage Firebase n'est pas encore fait : l'ajout est refusé." : "Ça n'a pas marché. Vérifie ta connexion et réessaie.";
  const champ = (l, n, v, t) => `<label>${l}</label>` + (t === "area" ? `<textarea name="${n}">${esc(v)}</textarea>` : `<input name="${n}" value="${esc(v)}"${t ? ` type="${t}"` : ""}>`);
  const choixPage = v => `<label>Sur quelle page</label><select name="page">${feuilles().map(([k, t]) => `<option value="${esc(k)}"${k === v ? " selected" : ""}>${esc(deci(t))}</option>`).join("")}</select>`;
  const fin = p => Math.max(0, ...L.filter(x => x.page === p).map(x => x.ordre || 0)) + 1;
  const exige = (v, m) => { v = (v || "").trim(); if (!v) throw { moi: m }; return v; };
  const lien = u => { u = exige(u, "Colle le lien."); if (!/^[a-z]+:/i.test(u)) u = "https://" + u; if (!okUrl(u)) throw { moi: "Ce lien ne marche pas." }; return u; };
  const image = f => new Promise((ok, ko) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const r = (M, q) => { const s = Math.min(1, M / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s)); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", q); }; let g = ""; for (const [M, q] of [[2200, .84], [1900, .82], [1600, .82], [1500, .75], [1300, .7], [1000, .65], [800, .6]]) { g = r(M, q); if (g.length < 900000) break; } URL.revokeObjectURL(u); g.length < 1000000 ? ok({ src: g, mini: r(380, .7) }) : ko({ moi: "Cette image est trop lourde." }); }; im.onerror = () => ko({ moi: "Je n'arrive pas à lire « " + f.name + " ». Essaie avec une capture d'écran." }); im.src = u; });

  const A = {
    remplacer(k){ const mien = /^aj_/.test(k), x = mien ? L.find(y => y.id === k.slice(3)) : null, fig = [...document.querySelectorAll("section.on figure")].find(f => (f.dataset.orig || f.dataset.zoom) === k), cap = fig && fig.querySelector("figcaption"), p = page(); if (mien && !x) return;
      fenetre("🔄 Remplacer l'image", `<p class="small">La nouvelle image prend exactement la place de l'ancienne.</p><label>Choisis la nouvelle image</label><input type="file" name="f" accept="image/*">` + champ("Titre", "titre", x ? x.titre : cap ? cap.textContent.trim() : ""), async f => {
        const F = f.f.files[0]; if (!F) throw { moi: "Choisis une image." }; const g = await image(F), id = mien ? x.id : "r_" + k, b = fs.batch(), c = new Date().toISOString(), t = f.titre.value.trim(); b.set(CI.doc(id), { src: g.src });
        if (mien) b.update(C.doc(id), { mini: g.mini, titre: t || x.titre, cree: c }); else b.set(C.doc(id), { type: "remplace", cle: k, page: p, titre: t, mini: g.mini, cree: c }); await b.commit(); }); },
    ancienne(k){ const x = L.find(y => y.type === "remplace" && y.cle === k); if (x) fenetre("↩️ Remettre l'ancienne image", "<p>Ta nouvelle image sera effacée et l'ancienne reviendra pour toute l'équipe.</p>", async () => { const b = fs.batch(); b.delete(C.doc(x.id)); b.delete(CI.doc(x.id)); await b.commit(); }); },
    image(){ const p = page(); fenetre("🖼️ Ajouter des images", `<label>Choisis une ou plusieurs photos</label><input type="file" name="f" accept="image/*" multiple>${champ("Titre", "titre", "")}<p class="small">Plusieurs photos ? Elles prennent le même titre avec un numéro.</p>`, async (f, er) => {
      const F = [...f.f.files]; if (!F.length) throw { moi: "Choisis au moins une photo." }; const t = exige(f.titre.value, "Écris un titre."); let o = fin(p);
      for (let i = 0; i < F.length; i++) { if (F[i]._ok) continue; er.textContent = `Image ${i + 1} sur ${F.length}…`; const g = await image(F[i]), id = nid(), b = fs.batch(); b.set(CI.doc(id), { src: g.src }); b.set(C.doc(id), { type: "image", page: p, titre: F.length > 1 ? t + " " + (i + 1) : t, mini: g.mini, ordre: o++, cree: new Date().toISOString() }); await b.commit(); F[i]._ok = true; } }); },
    partout(){ let der = ""; try { der = localStorage.getItem("aj-derniere") || ""; } catch (e) {}
      const T = feuilles(), G = g => T.filter(([k]) => k.startsWith(g)).map(([k, t]) => `<option value="${esc(k)}"${k === der ? " selected" : ""}>${esc(deci(t).replace(/^\S+ /, ""))}</option>`).join("");
      fenetre("➕ Ajouter des visuels", `<label>1. Choisis une ou plusieurs photos</label><input type="file" name="f" accept="image/*" multiple><label>2. Où tu les ranges ?</label><select name="page"><option value="">Choisis la catégorie</option><optgroup label="Visuels">${G("v-")}</optgroup><optgroup label="Fiches de formation">${G("f-")}</optgroup></select>${champ("3. Titre (si tu veux)", "titre", "")}`, async (f, er) => {
        const F = [...f.f.files]; if (!F.length) throw { moi: "Choisis au moins une photo." }; const p = f.page.value; if (!p) throw { moi: "Choisis où tu les ranges." };
        const t = f.titre.value.trim() || deci((T.find(x => x[0] === p) || ["", "Visuel"])[1]).replace(/^\S+ /, "").split(" › ").pop(); let o = fin(p); try { localStorage.setItem("aj-derniere", p); } catch (e) {}
        for (let i = 0; i < F.length; i++) { if (F[i]._ok) continue; er.textContent = `Image ${i + 1} sur ${F.length}…`; const g = await image(F[i]), id = nid(), b = fs.batch(); b.set(CI.doc(id), { src: g.src }); b.set(C.doc(id), { type: "image", page: p, titre: F.length > 1 ? t + " " + (i + 1) : t, mini: g.mini, ordre: o++, cree: new Date().toISOString() }); await b.commit(); F[i]._ok = true; } location.hash = "#" + p; }); },
    texte(){ const p = page(); fenetre("📝 Ajouter un texte", champ("Titre", "titre", "") + champ("Texte à copier", "texte", "", "area"), f => C.doc(nid()).set({ type: "texte", page: p, titre: exige(f.titre.value, "Écris un titre."), texte: exige(f.texte.value, "Écris le texte."), ordre: fin(p), cree: new Date().toISOString() })); },
    lien(){ const p = page(); fenetre("🔗 Ajouter un lien", champ("Titre", "titre", "") + champ("Lien (vidéo, document, site…)", "url", ""), f => C.doc(nid()).set({ type: "lien", page: p, titre: exige(f.titre.value, "Écris un titre."), url: lien(f.url.value), ordre: fin(p), cree: new Date().toISOString() })); },
    cat(){ const p = page() === "visuels" ? "visuels" : page().slice(2); fenetre("📁 Nouvelle catégorie", champ("Nom de la catégorie", "titre", ""), f => C.doc(nid()).set({ type: "cat", page: p, titre: exige(f.titre.value, "Écris un nom."), ordre: fin(p), cree: new Date().toISOString() })); },
    async sortir(){ await auth.signOut(); location.reload(); },
    gerer(){ gerer = !gerer; injecter(); },
    async copier(id){ const x = L.find(y => y.id === id); try { await navigator.clipboard.writeText(x.texte); toast("Texte copié"); } catch (e) { toast("Copie impossible ici"); } },
    async masque(k){ const m = L.find(x => x.type === "masque" && x.cle === k); try { if (m) await C.doc(m.id).delete(); else await C.doc("m_" + k).set({ type: "masque", cle: k, page: page() }); } catch (e) { toast(dit(e)); } },
    haut(id){ bouge(id, -1); }, bas(id){ bouge(id, 1); },
    modif(id){ const x = L.find(y => y.id === id); if (!x) return; const cat = x.type === "cat";
      fenetre("✏️ Modifier", champ("Titre", "titre", x.titre) + (x.type === "texte" ? champ("Texte", "texte", x.texte, "area") : "") + (x.type === "lien" ? champ("Lien", "url", x.url) : "") + (cat ? "" : choixPage(x.page)), async f => { const d = { titre: exige(f.titre.value, "Écris un titre.") }; if (f.texte) d.texte = exige(f.texte.value, "Écris le texte."); if (f.url) d.url = lien(f.url.value); if (!cat && f.page.value !== x.page) { d.page = f.page.value; d.ordre = fin(d.page); } await C.doc(id).update(d); },
        async () => { if (cat && L.some(y => y.page === "v-" + id)) throw { moi: "Cette catégorie n'est pas vide : supprime ou déplace d'abord ce qu'il y a dedans." }; const b = fs.batch(); b.delete(C.doc(id)); if (x.type === "image") b.delete(CI.doc(id)); await b.commit(); if (cat) location.hash = "#visuels"; }); }
  };
  async function bouge(id, s){ const x = L.find(y => y.id === id), M = tri(L.filter(y => y.page === x.page && y.type === x.type)), i = M.indexOf(x), y = M[i + s]; if (!y) return; M.splice(i, 1); M.splice(i + s, 0, x); try { const b = fs.batch(), o = tri(M).map(z => z.ordre || 0); M.forEach((z, j) => b.update(C.doc(z.id), { ordre: j + 1 })); await b.commit(); } catch (e) { toast(dit(e)); } }
  /* avant les autres clics de la page, pour ne pas ouvrir l'image en touchant un bouton */
  window.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-aj]"); if (b) { e.preventDefault(); e.stopPropagation(); if (/^(copier|sortir)$/.test(b.dataset.aj) || admin) A[b.dataset.aj](b.dataset.id); return; }
    const d = e.target.closest && e.target.closest("[data-dl]"); if (d && /^aj_/.test(d.dataset.dl)) { e.preventDefault(); e.stopPropagation(); grande(d.dataset.dl).then(u => { const a = document.createElement("a"); a.href = u; a.download = d.dataset.fn || "visuel.jpg"; document.body.appendChild(a); a.click(); a.remove(); toast("Image enregistrée"); }).catch(() => toast("Pas de connexion")); }
  }, true);

  auth.onAuthStateChanged(u => {
    if (stop) { stop(); stop = null; } admin = !!u && ADMIN.includes(String(u.email || "").toLowerCase()); if (!u) { L = []; return; }
    let essais = 0;
    const ecoute = () => { stop = C.onSnapshot(s => { charge = true; erreur = ""; const av = new Map(L.map(x => [x.id, x.cree])); L = s.docs.map(d => ({ ...d.data(), id: d.id })); L.forEach(x => { if (av.has(x.id) && av.get(x.id) !== x.cree) { delete pleine[x.id]; delete BON["aj_" + x.id]; } }); majCats(); const h = page(); if (h === "visuels" || h.startsWith("v-")) { const [t, b] = renderVisuels(h); $("#ttl").textContent = deci(t); backTo = b; } injecter(); },
      e => { erreur = dit(e); injecter(); if (essais++ < 5) setTimeout(ecoute, 20000); }); };
    ecoute(); apres();
  });
})();
