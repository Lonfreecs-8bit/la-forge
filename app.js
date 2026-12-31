"use strict";
/* ---------- État ---------- */
const KEY="forge_v1",KITKEY="forge_kit";
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
const net=x=>{x=x&&typeof x==="object"&&!Array.isArray(x)?x:{};const o=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
  return{done:o(x.done),act:o(x.act),scores:o(x.scores),rates:o(x.rates),veille:o(x.veille),cur:x.cur&&typeof x.cur==="object"?x.cur:null};};
let S=net(lire(KEY,{})),KIT=lire(KITKEY,{cartes:{}}),vue="jour";
function ecrire(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){toast("Attention : rien n'a été enregistré. Fais une sauvegarde dans Réglages.");return false;}}
const save=()=>ecrire(KEY,S);

/* ---------- Dates ---------- */
const p2=n=>String(n).padStart(2,"0");
// Une séance finie à 1h du matin compte pour la veille : la journée change à 4h.
const iso=ms=>{const d=new Date(ms);return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());};
const auj=()=>{const vrai=iso(Date.now());return vrai===PLAN[0].date?vrai:iso(Date.now()-4*36e5);}; // sauf le premier jour : pas de veille au programme
const utc=i=>{const[y,m,d]=i.split("-").map(Number);return Date.UTC(y,m-1,d);};
const ecart=(a,b)=>Math.round((utc(b)-utc(a))/864e5);
const plus=(i,n)=>new Date(utc(i)+n*864e5).toISOString().slice(0,10);
const joli=(i,o={weekday:"long",day:"numeric",month:"long"})=>new Date(utc(i)).toLocaleDateString("fr-FR",{...o,timeZone:"UTC"});
const maj=s=>s[0].toUpperCase()+s.slice(1);

/* ---------- Outils ---------- */
const $=s=>document.querySelector(s);
// Tout texte passe par textContent : un fichier importé ne peut pas injecter de code.
function h(tag,att={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(att)){if(v==null||v===false)continue;if(k==="on")e.addEventListener("click",v);else if(k==="sc")e.style.setProperty("--sc","var("+v+")");else e.setAttribute(k,v===true?"":v);}
  e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e;}
let tt;function toast(m){$("#toast").textContent=m;clearTimeout(tt);tt=setTimeout(()=>$("#toast").textContent="",4200);}
async function copier(t,m="Copié. Colle-le dans Claude."){try{await navigator.clipboard.writeText(t);toast(m);}catch(e){prompt("Copie ce texte :",t);}}
const tous=PLAN.flatMap(j=>j.tasks.map(t=>({...t,date:j.date})));
const tache=id=>tous.find(t=>t.id===id);
const jour=d=>PLAN.find(j=>j.date===d);
const moodle=l=>"https://moodle-lettres-26.sorbonne-universite.fr/mod/"+l[1]+"/view.php?id="+l[2];
const cartes=t=>t.k==="drill"?[...FORMATION,...conjugaisons(12)]:(KIT.cartes&&Array.isArray(KIT.cartes[t.id])?KIT.cartes[t.id]:[]).filter(c=>Array.isArray(c)&&c.length>1);
const testee=t=>t.k!=="libre";
const duree=m=>m?(m>=60?Math.floor(m/60)+" h"+(m%60?" "+p2(m%60):""):m+" min"):"";
const note=s=>s.sur?s.n/s.sur:0;
const melange=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

function serie(){let d=auj(),n=0,joker=1;if(!S.act[d])d=plus(d,-1);
  for(;;){if(S.act[d])n++;else if(joker&&n){joker=0;if(!S.act[plus(d,-1)])break;}else break;d=plus(d,-1);}return n;}

/* ---------- Consignes pour Claude ---------- */
function consigne(t){const m=SUB[t.s].n;
  if(t.k==="blanc")return"Fais-moi passer un essai blanc de "+m+" (L1 LLCER allemand, niveau A2). "+t.d+" Donne-moi d'abord le sujet entier, sans aucune aide. J'écris mes réponses à la main, puis je te les envoie. Corrige alors question par question avec un barème sur 20, donne ma note, puis mes 5 erreurs les plus coûteuses au format question ; réponse.";
  if(t.k==="write")return"Je m'entraîne en "+m+" : "+t.t+" (L1 LLCER allemand, niveau A2). "+(t.s==="litt"?"Tire au sort Brecht, Eich ou Kaschnitz et pose-moi 3 questions guidées : contexte, forme, sens. ":"")+"J'écris 8 à 10 phrases en allemand, puis je te les envoie. Corrige sans réécrire : dis-moi combien de phrases sont justes, donne mes 5 erreurs les plus graves (faux, juste, règle en une ligne), puis fais-moi réécrire ces phrases sans me montrer la réponse.";
  if(t.k==="err")return"Reprends mes erreurs en "+m+" (L1 LLCER allemand, niveau A2) : "+t.t+". "+(textes(t.s).length?"Voici ce que j'ai raté : "+textes(t.s).slice(0,12).map(r=>r.q).join(" / ")+". ":"")+"Interroge-moi une question à la fois, attends ma réponse, corrige, et fais revenir chaque raté jusqu'à une bonne réponse. Termine par mon score sur 10.";
  return"Interroge-moi en "+m+" sur : "+t.t+" (L1 LLCER allemand, niveau A2, partiel en janvier). 10 questions au format de l'examen, une à la fois. Attends ma réponse, corrige brièvement, tiens le score, et fais revenir les ratés à la fin. Pour finir, donne mon score sur 10 et mes 5 erreurs au plus, au format question ; réponse.";}

/* ---------- Ratés ---------- */
const ratesDe=s=>Object.values(S.rates).filter(r=>!s||r.s===s);
// c : Land de la carte, p : à placer (sinon à nommer). Ces ratés n'ont pas de sens sans la carte : ni Claude ni Anki ne les reçoivent.
const textes=s=>ratesDe(s).filter(r=>!r.c);
const enCarte=r=>[r.q,r.r,r.s,r.c,r.p];
function rate(c,s){S.rates[c[0]]={q:c[0],r:c[1],s,d:auj(),...(c[3]?{c:c[3],p:c[4]}:{})};}

/* ---------- Écrans ---------- */
function rendre(){const v=$("#vue");v.replaceChildren(...({jour:vJour,parcours:vParcours,entrainer:vEntrainer,scores:vScores,reglages:vReglages}[vue])());
  document.querySelectorAll("nav button").forEach(b=>b.dataset.v===vue?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  const n=serie();$("#flame").textContent=n?"🔥 "+n+" jour"+(n>1?"s":""):"";}
function ligne(t,ouvrable=true){const s=S.scores[t.id],ok=!!S.done[t.id];
  return h("button",{class:"item"+(ok?" ok":""),sc:SUB[t.s].c,disabled:!ouvrable,on:()=>ouvrir(t.id)},h("span",{class:"mark","aria-hidden":"true"},ok?"✓":""),
    h("span",{class:"t"},h("span",{class:"tag"},SUB[t.s].n),h("span",{class:"ti"},t.t)),h("span",{class:"sco"},s?s.n+"/"+s.sur:ok?"fait":duree(t.m)));}
function prochain(d){const e=EXAMS.find(e=>e.d>=d);if(!e)return"Partiels terminés";const n=ecart(d,e.d);return e.n+(n===0?" aujourd'hui, "+e.h:n===1?" demain, "+e.h:" dans "+n+" jours");}
function vJour(){const d=auj(),j=jour(d),out=[h("p",{class:"when"},maj(joli(d))+" · "+prochain(d))];
  if(d<PLAN[0].date){out.push(h("div",{class:"card"},"Le programme commence le "+joli(PLAN[0].date)+"."));return out;}
  if(!j){out.push(h("div",{class:"card now"},h("h1",{class:"serif"},"C'est terminé."),h("p",{class:"dim"},"Les partiels sont derrière toi.")));return out;}
  const ex=EXAMS.filter(e=>e.d===d);
  if(ex.length)out.push(h("div",{class:"card exam"},ex.map(e=>h("p",{},h("strong",{},e.h+" · "+e.n),h("br"),h("span",{class:"dim"},e.l)))),h("p",{class:"when"},"Avant et après, seulement ceci :"));
  if(S.cur&&S.cur.d===d&&tache(S.cur.id)&&!S.done[S.cur.id]){const t=tache(S.cur.id);out.push(h("div",{class:"card now",sc:SUB[t.s].c},h("span",{class:"tag"},"Séance en cours"),h("h1",{},t.t),h("p",{class:"fin"},"Tu en étais à l'étape "+(S.cur.i+1)+"."),h("button",{class:"main",on:()=>ouvrir(t.id)},"Reprendre")));}
  else{const t=j.tasks.find(t=>!S.done[t.id]);
    if(t)out.push(h("div",{class:"card now",sc:SUB[t.s].c},h("span",{class:"tag"},"Maintenant · "+SUB[t.s].n),h("h1",{},t.t),
      h("p",{class:"fin"},[duree(t.m),testee(t)?etapes(t).length+" étapes":null,testee(t)?"fini quand ton score est noté":null].filter(Boolean).join(" · ")),t.d?h("p",{class:"fin"},t.d):null,
      h("div",{class:"row"},h("button",{class:"main",on:()=>ouvrir(t.id)},"Commencer"),testee(t)&&t.m>=60&&t.k==="learn"?h("button",{class:"link",on:()=>ouvrir(t.id,true)},"J'ai seulement 25 min"):null)));
    else if(j.tasks.length)out.push(h("div",{class:"card now"},h("h1",{class:"serif"},"C'est fini pour aujourd'hui."),h("p",{class:"dim"},demain(d))));}
  if(!Object.keys(KIT.cartes||{}).length)out.push(h("div",{class:"row",style:"margin-top:14px"},h("button",{on:()=>$("#fichier").click()},"Importer le kit de questions")));
  if(j.tasks.length>1)out.push(h("h2",{},"Le programme du jour"),h("div",{class:"list"},j.tasks.map(t=>ligne(t))));
  const h0=jour(plus(d,-1)),manque=h0?h0.tasks.filter(t=>testee(t)&&!S.done[t.id]):[];
  if(manque.length&&!ex.length)out.push(h("h2",{},"Hier a sauté en partie"),h("div",{class:"card"},h("p",{},"Fais d'abord ta séance du jour. Ensuite, demande à Claude de replacer ce qui manque dans un créneau moins utile."),
    h("div",{class:"row",style:"margin-top:14px"},h("button",{on:()=>copier("Dans La Forge, j'ai raté le "+joli(plus(d,-1))+" : "+manque.map(t=>SUB[t.s].n+", "+t.t).join(" ; ")+". Place une version courte dans le premier créneau à couper, sans doubler le lendemain.")},"Copier le message"))));
  const dem=EXAMS.filter(e=>e.d===plus(d,1));
  if(dem.length)out.push(h("h2",{},"Pour demain"),h("div",{class:"card"},dem.map(e=>h("p",{},e.h+" · "+e.n+" · "+e.l)),h("div",{class:"checks",style:"margin-top:10px"},["Convocation","Carte étudiante et pièce d'identité","Stylos","Heure de départ décidée"].map(x=>{const k=d+x,i=h("input",{type:"checkbox"});i.checked=!!S.veille[k];i.addEventListener("change",()=>{S.veille[k]=i.checked?1:0;save();});return h("label",{},i,x);})),h("p",{class:"dim small",style:"margin-top:8px"},"Rien de nouveau ce soir.")));
  return out;}
const demain=d=>{const j=jour(plus(d,1));const t=j&&j.tasks[0];return t?"Demain, tu commences par : "+SUB[t.s].n+", "+t.t.toLowerCase()+".":"Repose-toi.";};
function vParcours(){const d=auj();return[h("h2",{},"Du 27 décembre au 23 janvier"),...PLAN.map(j=>{const n=j.tasks.filter(t=>S.done[t.id]).length,ex=EXAMS.filter(e=>e.d===j.date);
  return h("details",{class:"day"+(j.date===d?" today":"")+(ex.length?" exam":""),open:j.date===d},h("summary",{},h("span",{},maj(joli(j.date)),ex.length?h("strong",{}," · "+ex.map(e=>e.n).join(", ")):null),h("span",{class:"sco"},j.tasks.length?n+"/"+j.tasks.length:"")),
    j.tasks.length?h("div",{class:"list"},j.tasks.map(t=>ligne(t,j.date<=d))):null);})];}
const MAT=["lang","trad","litt","cult","civi"];
function resume(s){const l=tous.filter(t=>t.s===s&&S.scores[t.id]);const dg=S.scores["2026-12-27-a"],r=l.filter(t=>t.k!=="blanc").slice(-3),b=l.filter(t=>t.k==="blanc").pop();
  return{dep:dg&&dg.det&&dg.det[s]?Math.round(100*dg.det[s][0]/dg.det[s][1]):null,moy:r.length?Math.round(100*r.reduce((a,t)=>a+note(S.scores[t.id]),0)/r.length):null,blanc:b?Math.round(200*note(S.scores[b.id]))/10:null,rates:ratesDe(s).length};}
const fr=x=>String(x).replace(".",",");
function vScores(){const R=MAT.map(s=>[s,resume(s)]),b=R.filter(([,r])=>r.blanc!=null),co=b.reduce((a,[s])=>a+SUB[s].co,0),d=auj();
  const lundi=plus(d,-((new Date(utc(d)).getUTCDay()+6)%7)),sem=tous.filter(t=>testee(t)&&t.date>=lundi&&t.date<=plus(lundi,6));
  const pc=x=>x==null?"–":x+" %";
  return[h("h2",{},"Séances testées cette semaine : "+sem.filter(t=>S.scores[t.id]).length+" sur "+sem.length),
    h("div",{class:"card"},h("table",{},h("thead",{},h("tr",{},["Épreuve","Départ","3 dernières","Essai blanc","À revoir"].map(x=>h("th",{scope:"col"},x)))),
      h("tbody",{},R.map(([s,r])=>h("tr",{},h("td",{},SUB[s].n),h("td",{},pc(r.dep)),h("td",{},pc(r.moy)),h("td",{},r.blanc==null?"–":fr(r.blanc)+"/20"),h("td",{},String(r.rates))))))),
    b.length?h("p",{class:"when"},"Moyenne de tes essais blancs, avec les coefficients : ",h("strong",{},fr(Math.round(10*b.reduce((a,[s,r])=>a+SUB[s].co*r.blanc,0)/co)/10)+"/20"),b.length<5?" ("+b.length+" épreuve"+(b.length>1?"s":"")+" sur 5)":""):h("p",{class:"when"},"Ta moyenne apparaîtra après le premier essai blanc, le 7 janvier."),
    h("div",{class:"row"},h("button",{on:()=>copier("Voici mes scores dans La Forge :\n"+R.map(([s,r])=>SUB[s].n+" : départ "+pc(r.dep)+", 3 dernières "+pc(r.moy)+", essai blanc "+(r.blanc==null?"–":fr(r.blanc)+"/20")).join("\n")+"\nRecalcule ma prévision et dis-moi quelle matière renforcer.")},"Copier mes scores pour Claude"),h("button",{on:partagerAnki,disabled:!textes().length},"Exporter mes ratés pour Anki"))];}
function vEntrainer(){const b=(t,x,e,s)=>h("button",{class:"item",on:()=>entrainer(t,e,s)},h("span",{class:"t"},h("span",{class:"ti"},t),h("span",{class:"dim small"},x)));
  return[h("p",{class:"when"},"Quand tu veux, sans score. Tes ratés reviennent dans les rappels."),
    h("h2",{},"Grammaire du groupe nominal"),h("div",{class:"list"},b("Décliner","12 groupes tirés au sort : le bon cas et qui porte la marque",{q:"decl"},"lang"),
      ...[["marquage","Marquage et cas"],["morphologie","Morphologie"],["structure","Structure du GN"],["genre","Genre et pluriel"]].map(([k,n])=>b(n,GRAMMAIRE[k].length+" questions",{q:k},"lang"))),
    h("h2",{},"Carte des Bundesländer"),h("div",{class:"list"},b("Apprendre la carte","Touche un Land pour voir son nom et sa capitale",{q:"voir"}),b("Placer les Länder","Un nom s'affiche, tu touches la région",{q:"placer"}),b("Nommer le Land et sa capitale","Une région s'allume, tu écris les deux noms",{q:"nommer"})),
    h("h2",{},"Présent, parfait, prétérit"),h("div",{class:"list"},b("Conjuguer","12 formes tirées au sort parmi "+Object.keys(VERBES).length+" verbes",{q:"conj"}),b("Expliquer la formation des temps",FORMATION.length+" questions de cours",{q:"formation"})),
    h("p",{class:"dim small",style:"margin-top:14px"},"Fond de carte : ",h("a",{href:"https://mapsvg.com/maps/germany",target:"_blank",rel:"noopener"},"MapSVG"),", licence ",h("a",{href:"https://creativecommons.org/licenses/by/4.0/",target:"_blank",rel:"noopener"},"CC BY 4.0"),", modifié.")];}
function vReglages(){const n=Object.keys(KIT.cartes||{}).length,c=Object.values(KIT.cartes||{}).reduce((a,l)=>a+(Array.isArray(l)?l.length:0),0);
  return[h("h2",{},"Le kit"),h("div",{class:"card"},h("p",{},n?c+" questions chargées pour "+n+" séances.":"Aucun kit chargé. Importe le fichier que Claude t'a donné pour avoir les questions dans les séances."),h("div",{class:"row",style:"margin-top:14px"},h("button",{class:n?"":"main",on:()=>$("#fichier").click()},n?"Ajouter un kit":"Importer le kit"))),
    h("h2",{},"Ta progression"),h("div",{class:"card"},h("p",{},"Elle reste sur cet appareil. Fais une sauvegarde de temps en temps, et sers-t'en pour passer de l'iPad au PC."),h("div",{class:"row",style:"margin-top:14px"},h("button",{on:()=>partager("la-forge-sauvegarde-"+auj()+".json",JSON.stringify({forge:1,etat:S,kit:KIT}),"application/json")},"Sauvegarder"),h("button",{on:()=>$("#fichier").click()},"Restaurer"),
      h("button",{class:"link",on:()=>{if(confirm("Effacer toute ta progression ? Le kit reste. Fais une sauvegarde avant si tu hésites.")){S=net({});save();rendre();}}},"Tout effacer")))];}

/* ---------- Fichiers ---------- */
async function partager(nom,txt,type){const f=new File([txt],nom,{type});
  if(navigator.canShare&&navigator.canShare({files:[f]})&&navigator.maxTouchPoints>1){try{await navigator.share({files:[f]});}catch(e){if(e.name!=="AbortError")toast("Le partage a échoué.");}return;}
  const a=h("a",{href:URL.createObjectURL(f),download:nom});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);}
const champ=x=>'"'+String(x).replace(/"/g,'""').replace(/\n/g,"<br>")+'"';
const tsv=l=>"#separator:tab\n#html:true\n#tags column:3\n"+l.map(r=>[champ(r.q),champ(r.r),champ("LaForge::"+SUB[r.s].n.replace(/ /g,"_"))].join("\t")).join("\n");
function partagerAnki(){partager("la-forge-erreurs-anki.txt",tsv(textes()),"text/plain");}
function importer(o){if(!o||typeof o!=="object")throw 0;let m=[];
  const k=o.kit||(o.cartes?o:null);if(k&&k.cartes&&typeof k.cartes==="object"){KIT={cartes:{...KIT.cartes,...k.cartes}};if(ecrire(KITKEY,KIT))m.push("Kit chargé");}
  if(o.forge&&o.etat){const n=net(o.etat);for(const c of["done","act","scores","rates","veille"])S[c]={...S[c],...n[c]};if(save())m.push("Progression restaurée");}
  if(!m.length)throw 0;return m.join(". ")+".";}
$("#fichier").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{toast(importer(JSON.parse(await f.text())));}catch(x){toast("Ce fichier n'est ni un kit ni une sauvegarde de La Forge.");}rendre();});

/* ---------- Séance ---------- */
let Q=null,verrou=null,tic,hors=false; // hors : entraînement libre, la séance en cours ne doit pas bouger
function etapes(t,court){const d=court?25:t.m,L=(t.l&&t.l.length)?t.l:null,c=cartes(t).length;
  const lien={t:"Cours ciblé",m:Math.round(d*.25),x:"Lis pour répondre à 3 questions que tu te poses avant d'ouvrir. Ne surligne pas.",l:L};
  const test=c?{t:"Test",m:Math.round(d*.4),x:"",q:"test"}:{t:"Test avec Claude",m:Math.round(d*.4),x:"Copie la consigne, colle-la dans Claude et réponds aux questions une par une.",cl:1};
  const rappel={t:"Rappel sans notes",m:Math.round(d*.13),x:"",q:"rappel"};
  const fin={t:"Ton score",m:3,fin:1};
  if(t.k==="libre")return[];
  if(t.k==="diag")return[c?{t:"Diagnostic",m:55,q:"test"}:{t:"Diagnostic avec Claude",m:55,x:"Copie la consigne et réponds sans aide.",cl:1},fin];
  if(t.k==="blanc")return[{t:"Le sujet",m:5,x:"Copie la consigne, colle-la dans Claude et note le sujet. Range tes cours.",cl:1,l:L},{t:"Compose",m:t.m-30,x:"Écris à la main, sans aide, comme le jour J. Commence par la question la plus sûre. Ne laisse aucune question vide."},{t:"Corrige",m:20,x:"Envoie ta copie à Claude, par photo ou en la recopiant. Compare ensuite avec ton cours."},{...fin,s20:1}];
  if(t.k==="carte")return[{t:"Apprendre la carte",q:"voir"},{t:"Placer les Länder",q:"placer"},{t:"Nommer le Land et sa capitale",q:"nommer"},fin];
  if(t.k==="drill")return[test,fin];
  if(t.k==="write")return[rappel,{t:"Écris",m:Math.round(d*.45),x:"8 à 10 phrases en allemand, à la main et sans aide : une idée par phrase, verbe en deuxième position.",cl:1,l:L},{t:"Corrige",m:Math.round(d*.3),x:"Envoie ton texte à Claude, puis réécris tes phrases fautives sans regarder la correction. Ton score : le nombre de phrases justes."},fin];
  if(t.k==="err")return[ratesDe(t.s).length?{t:"Tes ratés",m:Math.round(d*.4),q:"rates"}:rappel,{t:"Avec Claude",m:Math.round(d*.5),x:"Copie la consigne : elle contient déjà tes ratés.",cl:1,l:L},fin];
  if(court)return[test,fin];
  return[rappel,lien,test,{t:"Écris sans modèle",m:Math.round(d*.15),x:t.s==="cult"||(t.s==="litt"&&t.t.startsWith("Question"))?"Choisis une question et écris une réponse de 10 lignes en français : une idée, une date, un nom, une œuvre.":t.s==="lang"?"Explique 3 exemples à l'écrit : délimite, donne genre et nombre, donne le cas et ce qui l'impose, dis qui porte la marque.":"Écris 5 phrases en allemand sur le sujet du jour, puis relis seulement les verbes."},fin];}
function ouvrir(id,court=false){const t=tache(id);if(!t)return;
  if(!testee(t)){S.cur={id,i:0,t0:Date.now(),d:auj()};save();$("#app").inert=true;$("#seance").hidden=false;libre(t);veiller();return;}
  if(!S.cur||S.cur.id!==id)S.cur={id,i:0,el:0,court:court?1:0};
  S.cur.d=auj();S.cur.t0=Date.now()-(S.cur.el||0);save();Q=S.cur.q||null;$("#app").inert=true;$("#seance").hidden=false;veiller();etape();}
function entrainer(titre,e,s="trad"){hors=true;Q=null;$("#app").inert=true;$("#seance").hidden=false;veiller();quiz({id:"libre",k:"libre",s,t:"Entraînement",m:0},{...e,t:titre},0,0);}
function fermer(){clearInterval(tic);if(S.cur&&!hors){S.cur.el=Date.now()-S.cur.t0;save();}$("#seance").hidden=true;$("#app").inert=false;if(verrou){verrou.release().catch(()=>{});verrou=null;}Q=null;hors=false;rendre();scrollTo(0,0);}
async function veiller(){try{if(navigator.wakeLock&&!verrou){verrou=await navigator.wakeLock.request("screen");verrou.addEventListener("release",()=>verrou=null);}}catch(e){verrou=null;}}
function cadre(t,titre,i,n,...kids){const reste=h("span",{});const v=$("#sv");
  v.replaceChildren(h("div",{class:"top"},h("span",{},n?"Étape "+(i+1)+" sur "+n:SUB[t.s].n),reste,h("button",{on:fermer},"Quitter")),h("div",{class:"bar"},h("i",{style:"width:"+(n?Math.round(100*i/n):0)+"%"})),h("div",{class:"step",sc:SUB[t.s].c},h("span",{class:"tag"},SUB[t.s].n+" · "+t.t),h("h1",{tabindex:"-1"},titre),...kids));
  const tot=hors?0:S.cur&&S.cur.court?25:t.m;const aff=()=>{if(!S.cur||!tot){reste.textContent="";return;}const r=Math.round(tot-(Date.now()-S.cur.t0)/6e4);reste.textContent=r>0?duree(r)+" restantes":"Temps prévu dépassé, termine cette étape";};
  clearInterval(tic);aff();tic=setInterval(aff,15e3);$("#seance").scrollTop=0;v.querySelector("h1").focus({preventScroll:true});}
function libre(t){cadre(t,t.t,0,0,t.d?h("p",{class:"dim"},t.d):null,h("p",{style:"margin-top:12px"},"Reviens ici quand tu as terminé."),h("div",{class:"row"},h("button",{class:"main",on:()=>{finir(t);}},S.done[t.id]?"Fermer":"J'ai terminé"),S.done[t.id]?h("button",{class:"link",on:()=>{delete S.done[t.id];S.cur=null;save();fermer();}},"Annuler la coche"):null));}
function finir(t){S.done[t.id]=S.done[t.id]||auj();S.act[auj()]=1;S.cur=null;save();fermer();}
function suivant(){if(hors)return fermer();S.cur.i++;delete S.cur.q;save();Q=null;etape();}
function etape(){const t=tache(S.cur.id),E=etapes(t,S.cur.court);if(S.cur.i>=E.length)S.cur.i=E.length-1;const i=S.cur.i,e=E[i];
  if(e.fin)return score(t,i,E.length,e.s20);
  if(e.q)return quiz(t,e,i,E.length);
  cadre(t,e.t,i,E.length,h("p",{class:"dim"},e.x),e.l?h("div",{class:"links"},e.l.map(l=>h("a",{class:"btn",href:moodle(l),target:"_blank",rel:"noopener"},"Ouvrir : "+l[0]))):null,
    h("div",{class:"row"},e.cl?h("button",{on:()=>copier(consigne(t))},"Copier la consigne"):null,e.cl?h("a",{class:"btn",href:"https://claude.ai/new",target:"_blank",rel:"noopener"},"Ouvrir Claude"):null,h("button",{class:"main",on:suivant},"J'ai fini cette étape")));}
function paquet(t,genre){if(genre==="test")return cartes(t).map(c=>[c[0],c[1],c[2]||t.s]);
  if(genre==="conj")return conjugaisons(12).map(c=>[...c,t.s]);
  if(genre==="formation")return melange(FORMATION).map(c=>[...c,t.s]);
  if(genre==="decl")return declinaisons(12).map(c=>[...c,t.s]);
  if(Object.hasOwn(GRAMMAIRE,genre))return melange(GRAMMAIRE[genre]).map(c=>[...c,t.s]);
  if(genre==="placer")return melange(Object.entries(LAENDER)).map(([id,l])=>["Place "+l.n+" sur la carte.",l.n+" ("+l.f+")\nCapitale : "+l.c,t.s,id,1]);
  if(genre==="nommer")return melange(Object.entries(LAENDER).map(([id,l],i)=>["Région "+(i+1)+", en orange : quel est ce Land, et quelle est sa capitale ?",l.n+" ("+l.f+")\nCapitale : "+l.c,t.s,id]));
  if(genre==="rates")return ratesDe(t.s).map(enCarte);
  const r=melange(ratesDe(t.s)).map(enCarte);
  const vues=melange(tous.filter(x=>x.date<=t.date&&x.id!==t.id&&S.done[x.id]&&x.s===t.s).flatMap(x=>cartes(x).map(c=>[c[0],c[1],t.s]))).filter(c=>!S.rates[c[0]]);
  let l=[...r,...vues].slice(0,8);if(!l.length)l=melange(ratesDe()).slice(0,6).map(enCarte);return l;}
const SVG=(tag,att,...k)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const[a,v]of Object.entries(att))if(v!=null)e.setAttribute(a,v);e.append(...k);return e;};
// cl : classe par Land, ville : Land dont on montre la capitale, nom : avec son nom, clic : régions à toucher.
function carte({cl={},ville,nom,clic}){const touche=(id,i,tag,att)=>{const e=SVG(tag,{...att,class:(cl[id]||"")+(clic?" clic":"")});
    if(clic){e.addEventListener("click",()=>clic(id));if(tag==="path"){e.setAttribute("tabindex","0");e.setAttribute("role","button");e.setAttribute("aria-label","Région "+(i+1));e.addEventListener("keydown",k=>{if(k.key==="Enter"||k.key===" "){k.preventDefault();clic(id);}});}}return e;};
  const L=Object.entries(LAENDER),v=ville&&LAENDER[ville],g=v&&v.x>380;
  return SVG("svg",{class:"carte",viewBox:"-6 -6 598 805",role:clic?"group":"img","aria-label":"Carte des Bundesländer"},...L.map(([id,l],i)=>touche(id,i,"path",{d:l.p})),
    ...(clic?L.map(([id,l],i)=>["be","hb","hh"].includes(id)?touche(id,i,"circle",{cx:l.x,cy:l.y,r:24}):null).filter(Boolean):[]), // villes-Länder : trop petites pour un doigt
    ...(v?[SVG("circle",{class:"ville",cx:v.x,cy:v.y,r:7})]:[]),...(v&&nom?[SVG("text",{x:v.x+(g?-13:13),y:v.y+7,"text-anchor":g?"end":"start"},v.c)]:[]));}
function voir(t,e,i,n,id){const l=LAENDER[id],go=x=>voir(t,e,i,n,x);
  cadre(t,e.t,i,n,h("p",{class:"q","aria-live":"polite"},l?l.n+" ("+l.f+") · "+l.c:"Touche un Land. Dis son nom et sa capitale avant de lire."),carte({cl:id?{[id]:"actif"}:{},ville:id,nom:1,clic:go}),
    h("div",{class:"row"},h("button",{class:"main",on:suivant},hors?"Terminer":"Passer au test")),
    h("h2",{},"Les 16 Länder"),h("div",{class:"list"},Object.entries(LAENDER).map(([x,l])=>h("button",{class:"item",on:()=>go(x)},h("span",{class:"t"},l.n+" ("+l.f+")"),h("span",{class:"sco"},l.c)))));}
function quiz(t,e,i,n){
  if(e.q==="voir")return voir(t,e,i,n);
  if(!Q){const l=paquet(t,e.q);if(!l.length)return cadre(t,e.t,i,n,h("p",{},"C'est ta première séance sur ce sujet. Écris sur une feuille tout ce que tu sais déjà, même peu, pendant quelques minutes."),h("div",{class:"row"},h("button",{class:"main",on:suivant},"C'est écrit")));
    Q={file:l,tot:l.length,ok:0,det:{},vu:{},vis:false};if(!hors)S.cur.q=Q;save();}
  if(!Q.file.length){if(!hors&&["test","placer","nommer"].includes(e.q)){const p=S.cur.parts={...S.cur.parts,[e.q]:[Q.ok,Q.tot]},som=k=>Object.values(p).reduce((a,x)=>a+x[k],0);S.cur.res={n:som(0),sur:som(1),det:Q.det};save();}
    return cadre(t,"Terminé : "+Q.ok+" sur "+Q.tot+" du premier coup",i,n,h("p",{class:"dim"},Q.ok<Q.tot?"Les ratés sont repassés jusqu'à une bonne réponse. Ils reviendront dans les prochains rappels.":"Tout était juste."),h("div",{class:"row"},h("button",{class:"main",on:suivant},hors?"Terminer":"Continuer")));}
  const c=Q.file[0],rep=juste=>{const neuf=!Q.vu[c[0]];Q.vu[c[0]]=1;Q.file.shift();
    if(neuf){const d=Q.det[c[2]]=Q.det[c[2]]||[0,0];d[1]++;if(juste){Q.ok++;d[0]++;}}
    if(juste){if(neuf)delete S.rates[c[0]];}else{rate(c,c[2]);if(t.k!=="diag")Q.file.push(c);}
    save();Q.vis=false;quiz(t,e,i,n);};
  if(c[4]&&LAENDER[c[3]]){const bon=Q.vis&&Q.tap===c[3];
    cadre(t,e.t,i,n,h("p",{class:"dim small"},"Touche la région. Encore "+Q.file.length+"."),h("p",{class:"q",role:"status"},Q.vis?(bon?"Juste : ":"Non, tu as touché "+LAENDER[Q.tap].n+". La réponse est en vert : ")+c[1].replace("\n",". ")+".":c[0]),
      Q.vis?h("div",{class:"row",style:"margin:0 0 14px"},h("button",{class:"main",id:"juste",on:()=>rep(bon)},"Suivant")):null,
      carte(Q.vis?{cl:{[Q.tap]:"faux",[c[3]]:"bon"},ville:c[3],nom:1}:{clic:x=>{Q.vis=true;Q.tap=x;save();quiz(t,e,i,n);}}));
    if(Q.vis)$("#juste").focus({preventScroll:true});return;}
  cadre(t,e.t,i,n,h("p",{class:"dim small"},"Réponds à l'écrit ou à voix haute avant de regarder. Encore "+Q.file.length+"."),h("div",{class:"card",style:"margin-top:14px"},LAENDER[c[3]]?carte({cl:{[c[3]]:"actif"},ville:c[3],nom:Q.vis}):null,h("p",{class:"q",style:"white-space:pre-line"},c[0]),Q.vis?h("p",{class:"r"},c[1]):h("button",{class:"main",id:"voir",on:()=>{Q.vis=true;quiz(t,e,i,n);}},"Voir la réponse")),
    Q.vis?h("div",{class:"row"},h("button",{class:"main",id:"juste",on:()=>rep(true)},"Juste"),h("button",{id:"rate",on:()=>rep(false)},"Raté ou incomplet")):null);
  const b=$("#voir")||$("#juste");if(b)b.focus({preventScroll:true});}
function score(t,i,n,s20){const r=S.cur.res||{},a=h("input",{type:"number",min:0,max:100,step:"0.5",inputmode:"decimal","aria-label":"Bonnes réponses",value:r.n==null?"":r.n}),b=h("input",{type:"number",min:1,max:100,inputmode:"numeric","aria-label":"Total",value:r.sur||(s20?20:10)}),z=h("textarea",{"aria-label":"Erreurs à revoir",placeholder:"question ; réponse"});
  const ok=()=>{const x=parseFloat(a.value),y=parseFloat(b.value);if(!(x>=0&&y>0&&x<=y)){toast("Note un score valable, par exemple 7 sur 10.");a.focus();return;}
    z.value.split("\n").map(l=>l.trim()).filter(Boolean).slice(0,5).forEach(l=>{const k=l.indexOf(";");rate(k>0?[l.slice(0,k).trim(),l.slice(k+1).trim()]:[l,"À compléter"],MAT.includes(t.s)?t.s:"lang");});
    S.scores[t.id]={n:x,sur:y,d:auj(),...(r.det?{det:r.det}:{})};S.done[t.id]=auj();S.act[auj()]=1;S.cur=null;save();
    const p=x/y;cadre(t,fr(x)+" sur "+fr(y),n,n,h("p",{},t.k==="diag"?"C'est ton point de départ. Il ne compte pas : il sert à mesurer tes progrès.":p>=.8?"Objectif atteint.":p>=.6?"C'est bon, tu passes à la suite. Les ratés reviendront au prochain rappel.":"On s'arrête là quand même. Ce point ouvrira ta prochaine séance de "+SUB[t.s].n+"."),h("div",{class:"row"},h("button",{class:"main",on:fermer},"Terminer"),textes().length?h("button",{on:partagerAnki},"Exporter mes ratés pour Anki"):null));reste0();};
  cadre(t,s20?"Ta note":"Ton score",i,n,h("p",{class:"dim"},r.n==null?"Note le résultat tel qu'il est. Un mauvais score utile vaut mieux qu'un bon score faux.":"Calculé à partir de tes premières réponses."),h("label",{},"Bonnes réponses, puis total"),h("div",{class:"row",style:"margin-top:0"},a,"sur",b),h("label",{},"Erreurs à revoir, une par ligne, 5 au plus (facultatif)"),z,h("div",{class:"row"},h("button",{class:"main",on:ok},"Enregistrer")));}
const reste0=()=>{clearInterval(tic);const r=document.querySelectorAll("#sv .top span")[1];if(r)r.textContent="";const s=document.querySelector("#sv .top span");if(s)s.textContent="Séance terminée";};

/* ---------- Démarrage ---------- */
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>{vue=b.dataset.v;rendre();scrollTo(0,0);}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#seance").hidden)fermer();});
// L'app reste en mémoire sur l'iPad : au changement de jour, on recharge pour avoir la bonne date et la dernière version.
let vu=auj();const nouveauJour=()=>{if(vu!==auj()&&$("#seance").hidden){vu=auj();location.reload();}};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.cur&&!hors&&!$("#seance").hidden){S.cur.el=Date.now()-S.cur.t0;save();}if(!document.hidden){nouveauJour();if(!$("#seance").hidden)veiller();}});
setInterval(nouveauJour,6e4);
addEventListener("storage",e=>{if(e.key===KEY){S=net(lire(KEY,{}));if($("#seance").hidden)rendre();}if(e.key===KITKEY)KIT=lire(KITKEY,{cartes:{}});});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
rendre();
