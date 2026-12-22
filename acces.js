/* ============ Duo d'Essence – accès réservé à l'équipe (même connexion que l'appli Stock & Ventes) ============ */
(function(){
  const ADMIN_MAILS = ["boutyemiliepro@gmail.com", "boutyemilie1803@gmail.com"];
  const CFG = {
    apiKey: "AIzaSyAzd7v3wbfpUfio_Taaavp4A-sLhP_I7Js",
    authDomain: "duo-essence-stock.firebaseapp.com",
    projectId: "duo-essence-stock",
    storageBucket: "duo-essence-stock.firebasestorage.app",
    messagingSenderId: "765636095602",
    appId: "1:765636095602:web:4fd0789a78bf3f4b071ceb"
  };
  const g = id => document.getElementById(id);
  const esc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const frDate = iso => { if(!iso) return "—"; try{ return new Date(iso).toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"}); }catch(e){ return iso.slice(0,10); } };
  const frHeure = iso => { try{ return new Date(iso).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}); }catch(e){ return ""; } };

  const css = document.createElement("style");
  css.textContent = `
  #gate{position:fixed;inset:0;z-index:100;background:var(--vert);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto}
  #gate .gbox{background:var(--papier);border:1.5px solid var(--or);border-radius:20px;max-width:380px;width:100%;padding:24px 20px;text-align:center}
  #gate .gt{font-family:"Playfair Display",serif;font-size:26px;color:var(--vert);font-weight:700}
  #gate .gs{color:var(--gris);font-size:14px;margin:4px 0 16px}
  #gate input{width:100%;border:1px solid var(--ligne);background:#fff;border-radius:10px;padding:11px 12px;margin-bottom:8px;font-size:15px}
  #gate .btn{width:100%}
  #gate .row2{display:flex;gap:8px}#gate .row2 .btn{flex:1}
  #gate .gmsg{color:var(--rouge);font-size:14px;margin-top:10px;min-height:18px}
  #gate .gsmall{color:var(--gris);font-size:12px;margin-top:12px}
  #gate .lien{background:none;border:none;color:var(--vert2);text-decoration:underline;font-size:13px;cursor:pointer;margin-top:8px}
  body.locked{overflow:hidden}
  #adminBtn{display:none;margin-top:6px;background:var(--or);color:var(--vert);border:none;border-radius:999px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer}
  body.admin #adminBtn{display:inline-block}
  #accPanel{position:fixed;inset:0;z-index:60;background:rgba(20,30,24,.5);display:none;align-items:flex-end;justify-content:center}
  #accPanel.open{display:flex}
  #accPanel .in{background:var(--papier);width:100%;max-width:640px;max-height:90vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 16px 28px}
  #accPanel h2{font-family:"Playfair Display",serif;color:var(--vert);margin:0 0 4px;font-size:22px}
  #accPanel .k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
  #accPanel .k div{background:var(--creme);border-radius:12px;padding:10px;text-align:center}
  #accPanel .k b{display:block;font-family:"Playfair Display",serif;font-size:26px;color:var(--vert)}
  #accPanel .k span{font-size:12px;color:var(--gris)}
  #accPanel .p{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--ligne);border-radius:12px;padding:10px 12px;margin:6px 0}
  #accPanel .p b{display:block}#accPanel .p span{font-size:12.5px;color:var(--gris)}
  #accPanel .p i{margin-left:auto;font-style:normal;font-size:18px}
  #accPanel details.p{display:block}#accPanel summary{display:flex;gap:10px;align-items:center;cursor:pointer;list-style:none;min-height:44px}#accPanel summary::-webkit-details-marker{display:none}
  #accPanel .bj{height:8px;border-radius:99px;background:#EADFC4;overflow:hidden;margin-top:6px}#accPanel .bj i{display:block;height:100%;margin:0;background:var(--or)}#accPanel .dt{font-size:13.5px;line-height:1.6;border-top:1px solid var(--ligne);margin-top:8px;padding-top:8px}#accPanel .dt b{display:inline}#accPanel .pt{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}#accPanel .pt span{background:var(--creme);border-radius:99px;padding:3px 9px;color:var(--encre)}
  #accPanel .sec{font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:var(--or);font-weight:700;margin:16px 0 6px}`;
  document.head.appendChild(css);

  const gate = document.createElement("div"); gate.id = "gate";
  gate.innerHTML = `<div class="gbox"><div class="gt">Duo d'Essence</div><div class="gs">Plateforme formation · espace équipe</div><div id="gBody">Chargement…</div><div class="gmsg" id="gMsg"></div></div>`;
  document.body.prepend(gate); document.body.classList.add("locked");

  const panel = document.createElement("div"); panel.id = "accPanel";
  panel.innerHTML = `<div class="in"><div style="display:flex;justify-content:space-between;align-items:center"><h2>👑 Mon équipe</h2><button class="btn ghost" id="accX" style="padding:8px 12px">✕</button></div><p class="small" style="color:var(--gris);margin:0">Visible seulement par toi. Se met à jour tout seul. Touche un nom pour voir le détail.</p><div class="k" id="accK"></div><div id="accL"></div></div>`;
  document.body.appendChild(panel);
  panel.addEventListener("click", e => { if (e.target === panel || e.target.id === "accX") panel.classList.remove("open"); });

  const msg = t => { g("gMsg").textContent = t || ""; };
  const unlock = () => { gate.remove(); document.body.classList.remove("locked"); };
  const errFr = e => ({"auth/invalid-email":"Adresse mail pas valide.","auth/missing-password":"Écris ton mot de passe.","auth/weak-password":"Mot de passe trop court (6 caractères minimum).","auth/email-already-in-use":"Ce compte existe déjà : appuie sur « Se connecter ».","auth/invalid-credential":"Adresse mail ou mot de passe incorrect.","auth/wrong-password":"Mot de passe incorrect.","auth/user-not-found":"Pas de compte avec cette adresse : appuie sur « Créer mon compte ».","auth/too-many-requests":"Trop d'essais, patiente quelques minutes.","auth/network-request-failed":"Pas de connexion internet.","auth/unauthorized-domain":"Connexion pas encore autorisée sur ce lien : préviens Emilie."}[e&&e.code] || "Ça n'a pas marché, réessaie.");

  if (!window.firebase) { g("gBody").innerHTML = "Impossible de charger la connexion. Vérifie ta connexion internet puis recharge la page."; return; }
  firebase.initializeApp(CFG);
  const auth = firebase.auth(), fs = firebase.firestore();

  function ecranConnexion(){
    g("gBody").innerHTML = `<button class="btn or" id="gGoogle" style="margin-bottom:12px">Se connecter avec Google</button>
      <div class="gsmall" style="margin:4px 0 8px">ou avec ton adresse mail</div>
      <input id="gMail" type="email" placeholder="ton@email.fr" autocomplete="email">
      <input id="gPass" type="password" placeholder="mot de passe (6 caractères minimum)" autocomplete="current-password">
      <div class="row2"><button class="btn" id="gIn">Se connecter</button><button class="btn ghost" id="gUp">Créer mon compte</button></div>
      <button class="lien" id="gReset">Mot de passe oublié ?</button>
      <div class="gsmall">Utilise le même compte que pour l'appli Stock &amp; Ventes.</div>`;
    g("gGoogle").onclick = async () => { msg(""); const p = new firebase.auth.GoogleAuthProvider(); try { await auth.signInWithPopup(p); } catch (e) { if (e && /popup/.test(e.code||"") && e.code !== "auth/popup-closed-by-user") { try { await auth.signInWithRedirect(p); } catch (e2) { msg(errFr(e2)); } } else if (!(e && e.code === "auth/popup-closed-by-user")) msg(errFr(e)); } };
    g("gIn").onclick = async () => { msg(""); try { await auth.signInWithEmailAndPassword(g("gMail").value.trim(), g("gPass").value); } catch (e) { msg(errFr(e)); } };
    g("gUp").onclick = async () => { msg(""); try { await auth.createUserWithEmailAndPassword(g("gMail").value.trim(), g("gPass").value); } catch (e) { msg(errFr(e)); } };
    g("gReset").onclick = async () => { const m = g("gMail").value.trim(); if (!m) { msg("Écris d'abord ton adresse mail."); return; } try { await auth.sendPasswordResetEmail(m); msg("C'est envoyé : regarde tes mails 📩"); } catch (e) { msg(errFr(e)); } };
  }

  function ecranCode(mail, mref){
    g("gBody").innerHTML = `<div style="font-size:22px;font-family:'Playfair Display',serif;color:var(--vert);font-weight:700">🔒 Code d'équipe</div>
      <p style="color:var(--gris);font-size:14px">Cette plateforme est réservée à l'équipe. Écris le code qu'Emilie t'a donné. On te le demande une seule fois.</p>
      <input id="gCode" placeholder="Code d'équipe" autocomplete="off" autocapitalize="characters" style="text-align:center;font-size:18px">
      <button class="btn or" id="gOk">Valider</button>
      <div class="gsmall">Connectée : ${esc(mail)} · <button class="lien" id="gOut">Changer de compte</button></div>`;
    g("gOut").onclick = async () => { await auth.signOut(); location.reload(); };
    g("gOk").onclick = async () => { const c = g("gCode").value.trim().toUpperCase().replace(/\s+/g, ""); if (!c) { msg("Écris le code d'équipe."); return; } g("gOk").disabled = true; msg("");
      try { await mref.set({ code: c, email: mail, depuis: new Date().toISOString() }); location.reload(); }
      catch (e) { msg("Code incorrect. Demande le bon code à Emilie."); g("gOk").disabled = false; } };
  }

  function bloque(){
    g("gBody").innerHTML = `<p>Ton accès a été retiré. Contacte Emilie si c'est une erreur.</p><button class="btn ghost" id="gOut">Changer de compte</button>`;
    g("gOut").onclick = async () => { await auth.signOut(); location.reload(); };
  }

  function afficherListe(membres, moi){
    const M = membres.filter(m => m.uid !== moi && !m.bloque);
    const ont = M.filter(m => m.formationVu).sort((a, b) => (b.formationVu || "").localeCompare(a.formationVu || ""));
    const pas = M.filter(m => !m.formationVu).sort((a, b) => (a.nom || a.email || "").localeCompare(b.nom || b.email || ""));
    const sem = new Date(Date.now() - 7 * 864e5).toISOString();
    g("accK").innerHTML = `<div><b>${ont.length}</b><span>ont déjà ouvert la plateforme</span></div><div><b>${ont.filter(m => m.formationVu >= sem).length}</b><span>l'ont ouverte cette semaine</span></div>`;
    const jrs = iso => Math.floor((Date.now() - new Date(iso)) / 864e5), P = m => window.PROGRES && m.formationOk === true ? PROGRES(m.formationLu) : null;
    const etat = m => { const p = P(m), d = [m.formationVu, p && p.dern].filter(Boolean).sort().pop(); if (!p) return jrs(d) >= 14 ? ["💤", ""] : ["", ""]; if (p.n === p.t) return ["🏆", "a tout lu"]; if (jrs(d) >= 14) return ["💤", "pas revenue depuis " + jrs(d) + " jours"]; if (!p.n) return ["👋", "n'a pas encore coché de fiche"]; if (p.dem < p.demT && jrs(p.dern) >= 7) return ["🧩", "arrêtée au démarrage depuis " + jrs(p.dern) + " jours"]; return ["🌱", "avance bien"]; };
    const ouverts = new Set([...document.querySelectorAll("#accL details[open]")].map(d => d.dataset.u));
    const ligne = (m, vu) => { const nom = `<b>${esc(m.nom || m.email || "Sans nom")}</b>`; if (!vu) return `<div class="p"><div>${nom}<span>${esc(m.email || "")} · inscrite le ${frDate(m.depuis)}</span></div><i>⏳</i></div>`;
      const p = P(m), [ic, et] = etat(m); return `<details class="p eq" data-u="${esc(m.uid)}"${ouverts.has(m.uid) ? " open" : ""}><summary><div style="flex:1;min-width:0">${nom}<span>${p ? `${p.n} fiche${p.n > 1 ? "s" : ""} sur ${p.t} · ${et}` : "n'a pas partagé ses fiches lues"}</span>${p ? `<div class="bj"><i style="width:${Math.round(p.n / p.t * 100)}%"></i></div>` : ""}</div><i>${ic || "✅"}</i></summary><div class="dt">${p ? `Démarrage : <b>${p.dem} étape${p.dem > 1 ? "s" : ""} sur ${p.demT}</b><br>${p.suiv ? `Prochaine fiche : <b>${esc(p.suiv)}</b><br>` : ""}${p.dern ? `Dernière fiche lue le ${frDate(p.dern)}<br>` : ""}` : ""}Dernière ouverture le ${frDate(m.formationVu)} à ${frHeure(m.formationVu)}${m.formationNb ? ` (${m.formationNb} fois en tout)` : ""}<br>${esc(m.email || "")}${p ? `<div class="pt">${p.parties.filter(x => x.n).map(x => `<span>${esc(x.t)} ${x.n}/${x.t2}</span>`).join("")}</div>` : ""}</div></details>`; };
    g("accL").innerHTML = (ont.length ? `<div class="sec">Ont ouvert la plateforme</div>` + ont.map(m => ligne(m, true)).join("") : "") +
      (pas.length ? `<div class="sec">Pas encore ouverte (à relancer)</div>` + pas.map(m => ligne(m, false)).join("") : "") +
      (!M.length ? `<p style="text-align:center;color:var(--gris)">Personne pour l'instant.</p>` : "");
  }

  function ligneCompte(mail){
    const h = g("v-home"); if (!h || g("cptLigne")) return;
    const d = document.createElement("div"); d.id = "cptLigne"; d.style.cssText = "text-align:center;color:var(--gris);font-size:13px;margin:18px 0 8px;line-height:1.7";
    d.innerHTML = `Compte : <b style="overflow-wrap:anywhere">${esc(mail)}</b><br><button type="button" id="cptBtn" style="background:none;border:none;color:var(--vert2);text-decoration:underline;font-size:14px;min-height:44px;padding:0 14px;cursor:pointer">Changer de compte</button><div id="cptConf" hidden>L'appli Stock &amp; Ventes changera de compte aussi sur ce téléphone. Rien n'est effacé.<br><button type="button" class="btn" id="cptOui" style="margin-top:8px">Oui, changer</button></div>`;
    h.appendChild(d);
    g("cptBtn").onclick = () => { g("cptConf").hidden = !g("cptConf").hidden; if (!g("cptConf").hidden) g("cptOui").scrollIntoView({ block: "center" }); };
    g("cptOui").onclick = async () => { await auth.signOut(); location.reload(); };
  }

  function modeAdmin(uid){
    document.body.classList.add("admin");
    const hdr = document.querySelector("header .in > div");
    if (hdr && !g("adminBtn")) { const b = document.createElement("button"); b.id = "adminBtn"; b.type = "button"; b.textContent = "👑 Mon équipe"; b.onclick = () => panel.classList.add("open"); hdr.appendChild(b); }
    fs.collection("membres").onSnapshot(s => afficherListe(s.docs.map(d => ({ ...d.data(), uid: d.id })), uid), () => { g("accL").innerHTML = `<p style="color:var(--rouge)">Impossible de lire la liste pour l'instant.</p>`; });
  }

  auth.onAuthStateChanged(async u => {
    msg("");
    if (!u) { ecranConnexion(); return; }
    const mail = u.email || (u.providerData && u.providerData[0] && u.providerData[0].email) || u.displayName || "ton compte";
    const mref = fs.collection("membres").doc(u.uid);
    let d = null; try { const s = await mref.get(); d = s.exists ? s.data() : null; } catch (e) { d = null; }
    if (d && d.bloque) { bloque(); return; }
    if (!d) { ecranCode(mail, mref); return; }
    unlock();
    try { await mref.update({ formationVu: new Date().toISOString(), formationNb: firebase.firestore.FieldValue.increment(1) }); }
    catch (e) { try { await mref.update({ formationVu: new Date().toISOString() }); } catch (_) {} }
    ligneCompte(mail);
    if (ADMIN_MAILS.includes(String(mail).trim().toLowerCase())) modeAdmin(u.uid);
  });
})();
