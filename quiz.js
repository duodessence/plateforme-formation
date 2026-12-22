/* ============ Duo d'Essence – mini quiz à la fin des fiches ============
   Chaque question : [question, bonne réponse, autres réponses, explication]. Tout vient du texte de la fiche. Rien n'est enregistré. */
(function(){
  const QUIZ = {
    "etape-3": [
      ["Combien de noms faut-il viser dans ta liste ?", "50", ["10", "200"], "Famille, amis, connaissances, anciens collègues : on vise 50 noms."],
      ["Ta voisine ne se parfume jamais. Tu la mets dans ta liste ?", "Oui, on ne trie pas encore", ["Non, elle ne dira jamais oui", "Seulement si elle demande"], "Chaque contact peut être une opportunité. On ne décide pas à sa place."],
      ["Que proposes-tu dans le message de reprise de contact ?", "De lui envoyer la liste des parfums", ["De s'inscrire tout de suite", "De payer sa commande"], "On reste léger : une commande groupée avec une date de fin, et la liste si elle la veut."]
    ],
    "etape-5": [
      ["Combien de parfums faut-il vendre pour gagner 350 € ?", "20", ["10", "35"], "20 parfums × 17,50 € de bénéfice = 350 €, soit environ 3 par jour."],
      ["Quelqu'un n'a pas répondu. Tu relances quand ?", "Au bout de 48 h", ["Au bout d'une heure", "Jamais"], "48 h, c'est assez pour ne pas presser, et pas trop pour ne pas être oubliée."],
      ["Que fais-tu le jour 6 ?", "Tu annonces que la commande se termine demain", ["Tu écris ta liste de noms", "Tu passes ta commande"], "Une date de fin aide les personnes qui hésitent à se décider."]
    ],
    "etape-6": [
      ["Avec qui fais-tu le rendez-vous des 72 h ?", "Ton sponsor", ["Ta première cliente", "Fiska Group"], "Il fait le point avec toi et t'aide à débloquer ce qui coince."],
      ["Avec quoi repars-tu ?", "Un plan pour tes 7 prochains jours", ["Un stock à vendre", "Un contrat à signer"], "Tu repars en sachant quoi faire et comment t'organiser."]
    ],
    "remuneration-plan": [
      ["Quelle est ta marge sur un parfum ?", "50 %", ["20 %", "30 %"], "Un parfum à 35 € te laisse environ 17,50 €. Attention, la marge change selon la gamme."],
      ["Tu es à 16 % et ta ligne est à 8 %. Que touches-tu sur ses points ?", "8 %", ["16 %", "24 %"], "Tu touches la différence : 16 − 8 = 8 %."],
      ["Une personne de ton équipe a le même pourcentage que toi. Que se passe-t-il ?", "Tu ne touches rien sur sa ligne, mais ses points comptent", ["Elle quitte ton équipe pour une autre", "Tu touches le double sur sa ligne ce mois-là"], "Ses points comptent toujours pour ta position."]
    ],
    "explication-parfums": [
      ["Quelle est la concentration en essences de nos parfums ?", "30 %", ["15 %", "70 %"], "Ce sont des extraits de parfum. Les grandes marques sont plutôt à 15 ou 20 %."],
      ["Pourquoi tiennent-ils longtemps ?", "Grâce à leur concentration", ["Grâce à des fixateurs chimiques", "Grâce à l'eau ajoutée"], "Il y a 0 % d'eau et 0 % de fixateurs chimiques."],
      ["Pourquoi sont-ils moins chers ?", "On ne paie ni la publicité ni les magasins", ["Les essences sont moins bonnes", "Les flacons sont plus petits"], "On économise sur le superflu, pas sur la qualité."],
      ["Une cliente demande s'ils sont bio. Tu réponds quoi ?", "Non, certaines essences peuvent être de synthèse", ["Oui, ils sont tous bio et naturels à 100 %", "Oui, mais seulement les parfums pour femme"], "On dit toujours la vérité : c'est pareil chez les grandes marques."]
    ],
    "badge-coins": [
      ["Quand peux-tu utiliser tes Badge Coins ?", "Du 18 au 25 du mois", ["Quand tu veux", "Du 1er au 7 du mois"], "La sélection de produits est ouverte du 18 au 25 de chaque mois."],
      ["Que faut-il avoir validé avant ?", "Ton statut Ambassadeur du mois d'avant", ["Rien du tout", "10 filleules"], "Il faut le statut du mois d'avant, au moins 50 points et un solde suffisant."]
    ],
    "parrainage": [
      ["Que faut-il prendre pour démarrer l'activité ?", "Un kit", ["Rien, c'est gratuit", "Un stock complet de parfums"], "Il faut prendre le kit. On le dit dès le début, avec son prix, et on peut parler de l'autofinancement."],
      ["Sous combien de temps fais-tu le suivi après une présentation ?", "48 h", ["2 semaines", "1 mois"], "Tu réponds aux questions, tu rassures et tu proposes de démarrer."],
      ["Qu'est-ce qu'il ne faut surtout pas oublier à l'inscription ?", "Ton code sponsor", ["Une photo de toi", "Ta liste de parfums"], "C'est ce qui la relie à ton équipe."]
    ],
    "objections": [
      ["Quelqu'un te dit « C'est trop cher ». C'est quoi, au fond ?", "Souvent une question", ["Un non définitif", "Une critique contre toi"], "Écoute, reformule, puis réponds simplement."],
      ["« Ça ne tient pas, ce genre de parfum. » Le mieux à faire ?", "Lui faire essayer", ["Lui dire qu'elle a tort", "Baisser le prix"], "Rien ne vaut un essai sur sa peau."],
      ["« Je vais réfléchir. » Tu réponds quoi ?", "« Bien sûr ! Qu'est-ce qui te fait hésiter ? »", ["« Dépêche-toi, il n'en reste presque plus ! »", "« D'accord », et tu ne la recontactes plus jamais"], "Tu comprends ce qui bloque et vous fixez un moment pour en reparler."]
    ],
    "mallette-voyageuse": [
      ["Combien de temps la mallette reste-t-elle chez quelqu'un ?", "48 à 72 h", ["2 semaines", "1 mois"], "Quelques jours seulement, pour qu'elle tourne et que les commandes arrivent."],
      ["Qui décide de la récompense donnée pour la mallette ?", "Toi, car elle sort de ta commission", ["Chogan, c'est le même montant pour tous", "La personne qui garde la mallette chez elle"], "Choisis ton pourcentage avant de prêter la mallette, et vérifie ce qu'il te reste."],
      ["Qu'est-ce que tu notes à chaque prêt ?", "Le nom, la date et les commandes", ["Seulement la couleur de la mallette", "Rien, tu t'en souviendras"], "C'est ce qui te permet de la reprêter dans les 3 mois."]
    ],
    "porte-a-porte": [
      ["La personne n'est pas intéressée. Que fais-tu ?", "Tu remercies et tu pars avec le sourire", ["Tu insistes un petit peu", "Tu reviens le lendemain"], "On ne force jamais, et on respecte sa décision."],
      ["De combien de jours dispose-t-elle pour changer d'avis après un achat ?", "14 jours", ["2 jours", "30 jours"], "C'est le délai de rétractation. Remets-lui aussi le formulaire."],
      ["Peux-tu l'appeler plus tard ?", "Oui, si elle a donné son accord", ["Oui, toujours", "Oui, si tu trouves son numéro"], "Il faut son accord pour un appel, un SMS ou un e-mail."]
    ],
    "vdi": [
      ["Qui s'occupe de tes cotisations quand tu es VDI ?", "Fiska Group", ["Ta banque", "Ton sponsor"], "Fiska Group s'occupe de l'URSSAF et te verse tes commissions."],
      ["As-tu une comptabilité à tenir ?", "Non", ["Oui, chaque semaine", "Oui, avec un comptable"], "C'est un des avantages du statut VDI."],
      ["Où fais-tu ta demande ?", "Dans le back-office, menu « Gestion fiscale »", ["À la mairie, au service des entreprises", "Dans le groupe WhatsApp de l'équipe"], "Ensuite, prends le « Formulaire d'enregistrement VDI »."]
    ],
    "qui-est-chogan": [
      ["Peux-tu publier la liste des parfums en public ?", "Non, tu l'envoies en privé", ["Oui, partout", "Oui, mais seulement sur Facebook"], "C'est dans le code éthique : pas de liste en public."],
      ["Peux-tu vendre sur Vinted ou Amazon ?", "Non, c'est interdit", ["Oui, sans problème", "Oui, le week-end"], "Même chose pour eBay et TikTok Shop."],
      ["Peux-tu montrer le flacon d'une grande marque sur ton visuel ?", "Non, ni flacon ni nom de marque", ["Oui, si la photo est belle", "Oui, si tu floutes le fond"], "Le code éthique officiel est dans ton back office."]
    ],
    "mlm": [
      ["D'où viennent les revenus dans le marketing de réseau ?", "De la vente de vrais produits", ["Des frais d'entrée", "De la publicité"], "Dans un système pyramidal, ce sont les frais d'entrée qui rapportent. C'est interdit."],
      ["Que veut dire « duplication » ?", "Transmettre un système simple que l'équipe peut refaire", ["Copier les publications d'une autre équipe du réseau", "Commander deux fois le même produit dans le mois"], "Plus c'est simple, plus ton équipe peut le refaire."],
      ["Un « prospect », c'est qui ?", "Une future cliente ou partenaire possible", ["Une personne de ton équipe depuis longtemps", "Le fondateur de l'entreprise"], "C'est quelqu'un à qui tu peux parler de ton activité."]
    ]
  };
  window.QUIZ_FICHES = QUIZ;
  const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const st = document.createElement("style");
  st.textContent = `.qz{background:#FFFDF6;border:1.5px solid var(--or);border-radius:16px;padding:16px;margin:14px 0}.qz h3{margin:0 0 4px;font-family:"Playfair Display",serif;color:var(--vert);font-size:20px}.qz .qq{font-weight:600;margin:12px 0 8px;font-size:16px}
  .qz .qr{display:block;width:100%;text-align:left;min-height:48px;border:1.5px solid var(--ligne);background:#fff;border-radius:12px;padding:10px 14px;margin-top:8px;font:inherit;font-size:15px;color:var(--encre);cursor:pointer}.qz .qr:disabled{cursor:default;opacity:1;color:var(--encre)}.qz .ok{border-color:#23864F;background:#EAF5EC;font-weight:600}.qz .no{border-color:var(--rouge);background:#FBECEA}
  .qz .qe{background:#F3ECDA;border-radius:12px;padding:11px 13px;margin-top:12px;font-size:14.5px}.qz .btn{margin-top:12px;min-height:46px}`;
  document.head.appendChild(st);
  const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function poser(){
    document.querySelectorAll(".qz").forEach(x => x.remove()); const h = (location.hash || "").replace("#", ""), Q = h.startsWith("f-") && QUIZ[h.slice(2)], pg = document.querySelector("section.on .page"); if (!Q || !pg) return;
    const b = document.createElement("div"); b.className = "qz"; pg.after(b); let n = 0;
    const debut = () => { b.innerHTML = `<h3>🧠 Mini quiz</h3><div>${Q.length} questions pour voir si tout est clair. Pas de note, et personne ne voit tes réponses.</div><button type="button" class="btn or">C'est parti</button>`; b.querySelector("button").onclick = () => { n = 0; question(); }; };
    const question = () => { const [q, bon, autres, ex] = Q[n]; b.innerHTML = `<h3>Question ${n + 1} sur ${Q.length}</h3><div class="qq">${e(q)}</div><div class="qc">${melange([bon, ...autres]).map(r => `<button type="button" class="qr" data-r="${e(r)}">${e(r)}</button>`).join("")}</div><div class="qx" aria-live="polite"></div>`;
      b.querySelector(".qc").onclick = ev => { const c = ev.target.closest(".qr"); if (!c || c.disabled) return; const juste = c.dataset.r === bon; b.querySelectorAll(".qr").forEach(x => { x.disabled = true; if (x.dataset.r === bon) { x.classList.add("ok"); x.textContent = "✅ " + bon; } }); if (!juste) { c.classList.add("no"); c.textContent = "❌ " + c.dataset.r; }
        b.querySelector(".qx").innerHTML = `<div class="qe"><b>${juste ? "Bravo !" : "Pas tout à fait."}</b> ${e(ex)}</div><button type="button" class="btn or">${n + 1 < Q.length ? "Question suivante ›" : "Terminer"}</button>`; b.querySelector(".qx button").onclick = () => { n++; n < Q.length ? question() : fini(); }; }; };
    const fini = () => { b.innerHTML = `<h3>🎉 Quiz terminé !</h3><div>Si une réponse t'a surprise, relis la fiche tranquillement. Sinon, coche « J'ai lu » et passe à la suite.</div><button type="button" class="btn ghost">🔁 Recommencer</button>`; b.querySelector("button").onclick = debut; };
    debut();
  }
  window.addEventListener("hashchange", () => setTimeout(poser, 0)); setTimeout(poser, 0);
})();
