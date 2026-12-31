"use strict";
/* Grammaire du groupe nominal (GN) : règles générales, exemples inventés, rien ne vient des cours. */
const {GRAMMAIRE,declinaisons}=(()=>{
const CAS=["nominatif","accusatif","datif","génitif"],GENRE={m:"masculin singulier",f:"féminin singulier",n:"neutre singulier",p:"pluriel"};
const DEF={m:["der","den","dem","des"],f:["die","die","der","der"],n:["das","das","dem","des"],p:["die","die","den","der"]};
const EIN={m:["ein","einen","einem","eines"],f:["eine","eine","einer","einer"],n:["ein","ein","einem","eines"]};
const KEIN=["keine","keine","keinen","keiner"],FORT=["e","e","en","er"]; // FORT : adjectif au pluriel sans déterminant
// Nom : [genre, nominatif singulier, génitif singulier, pluriel, datif pluriel]
const NOMS=[["m","Mann","Mannes","Männer","Männern"],["f","Frau","Frau","Frauen","Frauen"],["n","Kind","Kindes","Kinder","Kindern"],["m","Hund","Hundes","Hunde","Hunden"],["f","Katze","Katze","Katzen","Katzen"],["m","Freund","Freundes","Freunde","Freunden"]];
const ADJ=["alt","klein","jung","nett"];
const CADRE=[["Sujet du verbe","fonction sujet"],["Ich sehe …","complément d'objet direct de sehen"],["mit …","imposé par la préposition mit"],["wegen …","imposé par la préposition wegen"]];
function gn(nom,adj,cas,det){const[g,sg,gen,pl,dpl]=nom,p=det!=="der"&&det!=="ein",x=p?"p":g,n=p?(cas===2?dpl:pl):cas===3?gen:sg;
  const d=det==="der"||det==="die"?DEF[x][cas]:det==="ein"?EIN[g][cas]:det==="kein"?KEIN[cas]:"";
  const nu=d==="ein",faible=!p&&(cas===0||cas===1&&g!=="m")?"e":"en";
  const a=adj+(det==="sans"?FORT[cas]:nu?(g==="m"?"er":"es"):faible);
  const marque=det==="sans"?"Pas de déterminant : "+a+" porte la marque forte.":nu?"ein n'a pas de terminaison : "+a+" porte la marque forte.":d+" porte la marque forte, "+a+" la marque faible.";
  return{t:[d,a,n].filter(Boolean).join(" "),info:CAS[cas]+", "+GENRE[x]+" : "+CADRE[cas][1]+".",marque};}
function carteGN(nom,adj,cas,det){const r=gn(nom,adj,cas,det),[g,sg]=nom,art={m:"der",f:"die",n:"das"}[g];
  const quoi=det==="der"?"l'article défini":det==="ein"?"l'article indéfini":det==="die"?"l'article défini, au pluriel":det==="kein"?"kein, au pluriel":"aucun déterminant, au pluriel";
  return[CADRE[cas][0]+"\nDécline : "+adj+" + "+sg+" ("+art+") avec "+quoi+".",r.t+"\n"+r.info[0].toUpperCase()+r.info.slice(1)+"\n"+r.marque];}
// n GN différents : les 4 cas alternent, le déterminant est tiré au sort (singulier 4 fois sur 7).
function declinaisons(n,alea=Math.random){const vus=new Set(),l=[],pris=a=>a[Math.floor(alea()*a.length)];
  while(l.length<n){const i=l.length,c=carteGN(pris(NOMS),pris(ADJ),i%4,pris(["der","der","ein","ein","die","kein","sans"]));if(!vus.has(c[0])){vus.add(c[0]);l.push(c);}}
  return l;}
const GRAMMAIRE={
marquage:[
["Quels sont les 4 gestes pour analyser un groupe nominal ?","1. Délimiter le GN.\n2. Trouver le noyau : genre et nombre.\n3. Donner le cas et ce qui l'impose.\n4. Dire qui porte la marque forte."],
["Qu'est-ce que la marque forte ?","La terminaison qui montre le cas, le genre et le nombre, comme celles de der, den, dem, des, die, das.\nElle est portée par le premier élément qui peut la prendre : le déterminant, sinon l'adjectif."],
["L'article a une terminaison (der, dem, einen, einer) : quelle terminaison prend l'adjectif ?","La marque faible.\n-e au nominatif singulier et à l'accusatif féminin et neutre singulier.\n-en partout ailleurs."],
["Dans quels cas ein n'a-t-il aucune terminaison, et que se passe-t-il ?","Nominatif masculin, nominatif neutre, accusatif neutre.\nL'adjectif prend alors la marque forte : ein alter Mann, ein kleines Kind."],
["Sans déterminant, qui porte la marque forte ? Donne un exemple au datif.","L'adjectif : mit kaltem Wasser (datif neutre), mit guten Freunden (datif pluriel).\nException : au génitif masculin et neutre singulier, l'adjectif prend -en, car le nom porte déjà -s."],
["Récite les articles définis, masculin puis féminin.","Masculin : der, den, dem, des (nominatif, accusatif, datif, génitif).\nFéminin : die, die, der, der."],
["Récite les articles définis, neutre puis pluriel.","Neutre : das, das, dem, des.\nPluriel : die, die, den, der."],
["Que prend le nom au datif pluriel ? Et au génitif masculin ou neutre singulier ?","Datif pluriel : -n (mit den Kindern), sauf si le pluriel finit déjà par -n ou -s.\nGénitif masculin et neutre : -s ou -es (des Kindes)."],
["Quelles prépositions imposent toujours le datif ?","aus, bei, mit, nach, seit, von, zu."],
["Quelles prépositions imposent toujours l'accusatif ?","durch, für, gegen, ohne, um."],
["in, an, auf : quand l'accusatif, quand le datif ?","Accusatif : on change de lieu (Ich gehe in die Schule).\nDatif : on y est déjà (Ich bin in der Schule)."],
["mein, kein, sein, ihr se déclinent comme quoi ?","Comme ein au singulier : mein alter Freund, meinem alten Freund.\nAu pluriel, ils prennent une terminaison et l'adjectif prend -en : meine alten Freunde."]],
morphologie:[
["Lexème et morphème grammatical : quelle différence ? Exemple avec Kinder.","Le lexème porte le sens : Kind.\nLe morphème grammatical porte une information de grammaire : -er marque ici le pluriel."],
["Dérivation et composition : quelle différence ?","Dérivation : base + préfixe ou suffixe (Freund, freundlich).\nComposition : au moins deux lexèmes réunis (Haus + Tür, Haustür)."],
["Morphème libre et morphème lié : quelle différence ?","Libre : il peut former un mot seul (Haus, schön).\nLié : il est toujours attaché (un-, -lich, -en)."],
["Dans un mot composé, quel élément donne le genre et la catégorie ?","Le dernier, le déterminé.\ndas Haus + die Tür : die Haustür, féminin."],
["Analyse : Freundlichkeit","Freund (lexème, nom) + -lich (suffixe, forme un adjectif) + -keit (suffixe, forme un nom féminin).\nCatégorie : nom féminin, dérivé de freundlich."],
["Analyse : unverständlich","un- (préfixe de négation) + verständ- (base, avec inflexion, de la famille de verstehen) + -lich (suffixe adjectival).\nCatégorie : adjectif."],
["Analyse : Arbeitszimmer","Arbeit (lexème) + -s- (élément de liaison) + Zimmer (lexème, déterminé).\nCatégorie : nom composé, neutre comme das Zimmer."],
["Analyse : Lehrerinnen","lehr- (lexème verbal) + -er (nom d'agent) + -in (féminin) + -nen (pluriel, avec doublement du n).\nCatégorie : nom féminin pluriel."],
["Analyse : aufgestanden","auf- (particule séparable) + ge- (participe 2) + stand (base de stehen, voyelle changée) + -en (participe 2 d'un verbe fort).\nCatégorie : participe 2 de aufstehen."],
["Analyse : Haustürschlüssel","[Haus + Tür] + Schlüssel.\nNom composé dont le premier élément est lui-même composé. Masculin comme der Schlüssel : la clé de la porte de la maison."],
["Analyse : (die) kleinsten (Kinder)","klein (lexème, adjectif) + -st (superlatif) + -en (marque faible du pluriel).\nCatégorie : adjectif au superlatif."],
["Qu'est-ce que la conversion ? Donne un exemple.","Un mot change de catégorie sans suffixe.\nessen (verbe) devient das Essen (nom neutre)."],
["Quels suffixes forment des adjectifs ? Cites-en trois.","-lich (freundlich), -ig (windig), -isch (französisch).\nAussi : -bar (lesbar), -los (arbeitslos), -sam (langsam)."],
["Que veut dire le suffixe -bar ? Et -los ?","-bar : qu'on peut faire (lesbar, lisible).\n-los : sans (arbeitslos, sans travail)."]],
structure:[
["Quels éléments peut contenir un GN, dans l'ordre ?","Déterminant + adjectif épithète + nom noyau + compléments à droite.\nder alte Mann aus Berlin."],
["Quels compléments peut-on trouver à droite du noyau ?","Un GN au génitif : das Buch meiner Mutter.\nUn groupe prépositionnel : der Mann aus Berlin.\nUne relative : der Mann, der hier wohnt.\nUne apposition."],
["Le génitif saxon : où se place-t-il et que remplace-t-il ?","À gauche du noyau, à la place du déterminant : Annas neues Buch.\nSans article, l'adjectif prend la marque forte : neues."],
["Comment remplace-t-on un complément au génitif à l'oral ?","Par von + datif : das Auto von meinem Bruder."],
["Quelle est la place d'un participe avec ses compléments dans le GN ?","À gauche du nom, entre le déterminant et le noyau : die in Berlin lebende Frau, la femme qui vit à Berlin."],
["Analyse les GN : Der kleine Bruder meiner Freundin wohnt in einer großen Stadt.","der kleine Bruder meiner Freundin : nominatif masculin singulier, sujet.\nmeiner Freundin : génitif féminin singulier, complément du nom Bruder.\neiner großen Stadt : datif féminin singulier, imposé par in (lieu)."],
["Analyse les GN : Er schenkt dem Kind ein neues Buch.","dem Kind : datif neutre singulier, complément de schenken (à qui).\nein neues Buch : accusatif neutre singulier, objet direct. ein est nu, donc neues porte la marque forte."],
["Analyse les GN : Wegen des schlechten Wetters bleiben die Kinder im Haus.","des schlechten Wetters : génitif neutre singulier, imposé par wegen.\ndie Kinder : nominatif pluriel, sujet.\nim Haus (in dem) : datif neutre singulier, imposé par in (lieu)."],
["Analyse les GN : Die Frau mit dem roten Mantel liest einen langen Brief.","die Frau mit dem roten Mantel : nominatif féminin singulier, sujet.\ndem roten Mantel : datif masculin singulier, imposé par mit.\neinen langen Brief : accusatif masculin singulier, objet direct."],
["Analyse les GN : Alte Bücher liegen auf dem Tisch.","alte Bücher : nominatif pluriel, sujet. Pas de déterminant, donc alte porte la marque forte.\ndem Tisch : datif masculin singulier, imposé par auf (lieu)."],
["Analyse les GN : Sie geht mit ihren Freunden in die Schule.","ihren Freunden : datif pluriel, imposé par mit.\ndie Schule : accusatif féminin singulier, imposé par in (direction)."]],
genre:[
["Quels suffixes donnent un nom féminin ? Cites-en cinq.","-ung, -heit, -keit, -schaft, -ion.\nAussi : -tät, -ei, -in."],
["Quels suffixes donnent un nom neutre ?","-chen et -lein (diminutifs), et le plus souvent -ment et -um.\ndas Mädchen, das Dokument, das Museum."],
["Quels suffixes donnent un nom masculin ?","-er quand il désigne celui qui fait l'action (der Lehrer), -ling, -ismus."],
["Quel est le genre des jours, des mois et des saisons ?","Masculin : der Montag, der Januar, der Sommer."],
["Quel est le genre d'un infinitif employé comme nom ?","Neutre : das Essen, das Leben."],
["Pourquoi das Mädchen est-il neutre ?","À cause du suffixe diminutif -chen, toujours neutre. Le genre grammatical ne suit pas le sexe."],
["Quelles sont les marques possibles du pluriel ?","-e, -er, -(e)n, -s, ou aucune terminaison.\nL'inflexion (a, o, u deviennent ä, ö, ü) peut s'ajouter avec -e, -er ou sans terminaison."],
["Quel pluriel ont la plupart des noms féminins ?","-n ou -en : die Frau, die Frauen ; die Blume, die Blumen.\nExceptions fréquentes : die Städte, die Hände, die Mütter."],
["Quel pluriel ont les noms féminins en -in ?","-innen, avec deux n : die Freundin, die Freundinnen."],
["Quel pluriel ont les masculins et neutres en -er, -el, -en ?","Aucune terminaison, parfois une inflexion.\nder Lehrer, die Lehrer ; der Vater, die Väter."],
["Quels noms prennent -s au pluriel ?","Beaucoup de mots empruntés et de noms finis par une voyelle pleine : die Autos, die Hotels, die Omas."],
["Donne le pluriel : das Kind, das Buch, das Haus.","die Kinder, die Bücher, die Häuser.\nTerminaison -er, avec inflexion quand la voyelle le permet."],
["Donne le pluriel : der Tag, der Baum, die Stadt.","die Tage, die Bäume, die Städte.\nTerminaison -e, avec inflexion pour Bäume et Städte."],
["Qu'est-ce qu'un masculin faible ?","Un nom masculin qui prend -n ou -en à tous les cas, sauf au nominatif singulier.\nder Student, den Studenten, dem Studenten, des Studenten."],
["Quel est le genre : Freiheit, Zeitung, Häuschen, Frühling ?","die Freiheit (-heit), die Zeitung (-ung), das Häuschen (-chen), der Frühling (-ling)."]]};
return{GRAMMAIRE,declinaisons};
})();
if(typeof module!=="undefined")module.exports={GRAMMAIRE,declinaisons};
