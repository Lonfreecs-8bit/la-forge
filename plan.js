"use strict";
/* Planning. Une tâche = {id, s: matière, t: titre, m: minutes, k: type, d: détail, l: [libellé, type Moodle, id]}.
   L'id ne change jamais : c'est lui qui porte la coche et le score. */
// Fonction isolée : ses abréviations (S, J, A, K) ne doivent pas entrer en conflit avec app.js.
const {PLAN,SUB,EXAMS}=(()=>{
const SUB={anat:{n:"Anatomie",c:"--anat"},lang:{n:"Langue (grammaire)",c:"--gram",co:5},trad:{n:"Traduction",c:"--mod",co:4},litt:{n:"Littérature",c:"--litt",co:5},
 cult:{n:"Culture BD",c:"--cult",co:5},civi:{n:"Civilisation",c:"--civ",co:5},diag:{n:"Diagnostic",c:"--rev"},anki:{n:"Anki",c:"--anki"},exam:{n:"Partiel",c:"--exam"}};
const EXAMS=[
 {d:"2027-01-12",h:"14h",n:"Langue",l:"Amphi 117, Malesherbes"},{d:"2027-01-12",h:"16h",n:"Langue et traduction",l:"Amphi 117, Malesherbes"},
 {d:"2027-01-13",h:"14h",n:"Littérature",l:"Amphi 111, Malesherbes"},{d:"2027-01-13",h:"16h",n:"Culture BD",l:"Amphi 111, Malesherbes"},
 {d:"2027-01-14",h:"14h",n:"Civilisation",l:"Amphi 128, Malesherbes"},{d:"2027-01-23",h:"9h",n:"Anatomie 1, QCM de 45 min",l:"Jussieu, amphi A3"}];
const J=(date,...x)=>({date,tasks:x.map(t=>({...t,id:t.id.length<3?date+"-"+t.id:t.id}))});
const A=(date,t="Nouveau chapitre",d="Le matin. Tu choisis le chapitre.",m=0)=>({id:date+"-anat",s:"anat",k:"libre",t,d,m});
const K=(date,m=15)=>({id:date+"-anki",s:"anki",k:"libre",t:"Anki",d:"Tes erreurs d'abord, 10 nouvelles cartes au plus.",m});
const S=(id,s,t,m,l,k="learn",d="")=>({id,s,t,m,l,k,d});
const PLAN=[
J("2026-12-27",A("2026-12-27"),S("a","diag","Mini-diagnostic des 5 épreuves",60,null,"diag","Sans cours et sans aide. Ce score sert de point de départ, il ne compte pas."),
 S("b","lang","Déclinaisons et marquage du GN",60,[["Tableaux de déclinaison","resource",76228],["Exercices de déclinaison","quiz",80622]]),
 S("c","civi","Réforme et guerre de Trente Ans",60,[["Diaporama de la séance 4","resource",76098]]),K("2026-12-27")),
J("2026-12-28",A("2026-12-28"),S("a","lang","Morphologie",60,[["Fiche 1, morphologie","resource",60820],["Activités de morphologie","quiz",20163]]),
 S("b","cult","Cours 1 à 4",60,[["Résumé 1","resource",62851],["Résumé 2","resource",62852],["Résumé 3","resource",62853],["Résumé 4","resource",62854]]),
 S("c","civi","Nation, mythes, Moyen Âge",60,[["Séance 1","resource",69365],["Séance 2","resource",69366],["Séance 3","resource",79325]]),K("2026-12-28")),
J("2026-12-29",A("2026-12-29"),S("a","litt","Brecht",60,[["Diaporama sur Brecht","resource",25381],["Texte du poème","resource",25380]]),
 S("b","litt","Question de cours : exil et nazisme",60,[["Vocabulaire du cours 1","resource",59543]]),
 S("c","trad","Présent et Nabada",60,[["Texte Nabada","resource",55775],["Former le présent","quiz",75232]]),K("2026-12-29")),
J("2026-12-30",A("2026-12-30"),S("a","lang","Structure du GN",60,[["Fiche 4, structure du GN","resource",83410],["Noms et compléments","quiz",20178]]),
 S("b","civi","Des Lumières à 1871",60,[["Séance 5","resource",81525],["Séance 6","resource",81959]]),
 S("c","cult","Cours 5 à 7",60,[["Résumé 5","resource",62855],["Résumé 6","resource",62856],["Résumé 7","resource",62857]]),K("2026-12-30")),
J("2026-12-31",A("2026-12-31","Chapitre léger ou consolidation"),S("a","litt","Eich",60,[["Diaporama sur Eich","resource",25388],["Test sur Eich","quiz",86898]]),
 S("b","trad","Prétérit, participe 2, Hundertwasser",60,[["Fiche Hundertwasser","resource",68814],["Former le participe 2","quiz",75242],["Exercices de prétérit","quiz",81388]]),
 S("c","civi","De 1871 à 1918",60,[["Kaiserreich","resource",88630],["Première Guerre mondiale","resource",94819]]),K("2026-12-31")),
J("2027-01-01",K("2027-01-01")),
J("2027-01-02",A("2027-01-02"),S("a","litt","Question de cours : 1945-1949",60,[["Vocabulaire du cours 2","resource",64612],["Vocabulaire du cours 3","resource",73930]]),
 S("b","cult","Cours 8 à 10",60,[["Résumé 8","resource",62858],["Résumé 9","resource",62859],["Résumé 10","resource",62860]]),
 S("c","lang","Genre et pluriel",60,[["Fiche sur le genre","resource",87536],["Formation du pluriel","resource",90678],["Exercices sur le genre","quiz",93722]]),K("2027-01-02")),
J("2027-01-03",A("2027-01-03"),S("a","litt","Kaschnitz",60,[["Diaporama sur Kaschnitz","resource",25396],["Test sur Kaschnitz","quiz",94029]]),
 S("b","civi","Weimar, nazisme, guerre",60,[["Naissance de Weimar","resource",94820],["Crise de Weimar","resource",101173],["Nazisme","resource",101174],["Guerre et Holocauste","resource",103388]]),
 S("c","trad","Subordonnées et Rattenfänger",35,[["Fiche Rattenfänger","resource",77300]]),
 S("d","trad","Carte des Bundesländer",25,null,"carte","Au programme du module de langue : placer les 16 Länder et leur capitale."),K("2027-01-03")),
J("2027-01-04",A("2027-01-04"),S("a","cult","Cours 11 à 13",60,[["Résumé 11","resource",62861],["Résumé 12","resource",62862],["Résumé 13","resource",103279]],"learn","Aujourd'hui aussi : télécharge ta convocation sur l'ENT, ouvert depuis 8h."),
 S("b","litt","Question de cours : années 50-60",60,[["Vocabulaire du cours 4","resource",76391],["Vocabulaire des cours 5 et 6","resource",90110]]),
 S("c","lang","Les 4 thèmes mélangés",60,[["Genre et pluriel","quiz",96756]]),K("2027-01-04")),
J("2027-01-05",A("2027-01-05"),S("a","cult","Analyse de Flix en allemand",60,[["Planche de Flix","resource",101145],["Méthodes d'analyse","resource",102463],["Corrigé, à ouvrir après","resource",103242]],"write"),
 S("b","trad","Wilhelm Tell et Bichsel",35,[["Fiche Wilhelm Tell","resource",83912],["Texte de Bichsel","resource",90600]]),
 S("d","trad","Former et conjuguer les 3 temps",25,null,"drill","Au programme du module de langue : présent, parfait, prétérit, et expliquer leur formation."),
 S("c","civi","Mélange et phrases à traduire",60,[["Glossaire","glossary",76467]]),K("2027-01-05")),
J("2027-01-06",A("2027-01-06"),S("a","litt","Un poème tiré au sort",60,[["Vocabulaire de l'explication de texte","resource",25369]],"write"),
 S("b","lang","Mélange chronométré",60,[["Exercices sur l'adjectif","quiz",90493]]),S("c","cult","Toutes les questions mélangées",60,null),K("2027-01-06")),
J("2027-01-07",A("2027-01-07"),S("a","cult","Essai blanc de culture",120,null,"blanc","4 questions en français sur 12, une planche jamais vue en allemand sur 8. 90 min, puis correction."),
 S("b","trad","Habemus Ilse et les 3 temps",45,[["Fiche Habemus Ilse","resource",97372]]),S("c","trad","Carte des Bundesländer, rappel",15,null,"carte"),K("2027-01-07")),
J("2027-01-08",A("2027-01-08"),S("a","civi","Essai blanc de civilisation",90,[["Contrôle blanc du TD","resource",85926]],"blanc","Le contrôle blanc du TD, plus des questions sur les 19e et 20e siècles."),
 S("b","lang","Points faibles",45,null,"err"),S("c","litt","Questions de cours",45,null,"err"),K("2027-01-08")),
J("2027-01-09",A("2027-01-09"),S("a","lang","Essai blanc de langue",75,null,"blanc","Commence à 14h, comme le jour J."),
 S("b","trad","Essai blanc de traduction",60,null,"blanc","Commence à 16h, comme le jour J. Le sujet doit aussi faire conjuguer au présent, au parfait et au prétérit, faire expliquer la formation d'un temps, et demander les 16 Bundesländer avec leur capitale."),S("c","civi","Erreurs de l'essai blanc",45,null,"err"),K("2027-01-09")),
J("2027-01-10",A("2027-01-10","QCM de consolidation"),S("a","litt","Essai blanc de littérature",120,null,"blanc","Un poème tiré au sort en allemand et une question de cours en français. 90 min, puis correction."),
 S("b","cult","Erreurs de l'essai blanc",60,null,"err"),K("2027-01-10")),
J("2027-01-11",S("a","lang","Erreurs et tableaux de mémoire",60,[["Tableaux de déclinaison","resource",76228]],"err"),S("b","trad","Erreurs et verbes",30,null,"err","Rien de nouveau ce soir. Stop à 19h."),S("c","trad","Carte des Bundesländer, dernier passage",15,null,"carte"),K("2027-01-11")),
J("2027-01-12",S("a","lang","Matin : réveil langue et traduction",40,null,"err","Puis tu fermes tout."),
 S("b","litt","Après les épreuves : littérature et culture",60,null,"err")),
J("2027-01-13",S("a","litt","Matin : réveil littérature et culture",40,null,"err","Puis tu fermes tout."),S("b","civi","Après les épreuves : civilisation",60,null,"err")),
J("2027-01-14",S("a","civi","Matin : réveil civilisation",40,null,"err","Puis tu fermes tout.")),
...["15","16","17","18"].map(x=>"2027-01-"+x).map(d=>J(d,A(d,"Chapitres restants et QCM","Toute la journée est pour l'anatomie."),K(d))),
J("2027-01-19",A("2027-01-19","QCM d'annales, chapitres mélangés",""),K("2027-01-19")),
J("2027-01-20",A("2027-01-20","QCM d'annales, points faibles",""),K("2027-01-20")),
J("2027-01-21",A("2027-01-21","Examen blanc chronométré","45 min, vrai barème : 1 faute 0,5 ; 2 fautes 0,2 ; 3 fautes ou plus 0."),K("2027-01-21")),
J("2027-01-22",A("2027-01-22","Révision légère des erreurs","Repos ensuite.")),
J("2027-01-23")];
return {PLAN,SUB,EXAMS};
})();
if(typeof module!=="undefined")module.exports={PLAN,SUB,EXAMS};
