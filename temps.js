"use strict";
/* Les temps de l'indicatif : règles générales de grammaire, rien ne vient des cours.
   Un verbe = infinitif : [français, présent (6 formes), prétérit (6 formes), auxiliaire, participe 2]. Sans participe : pas de carte au parfait. */
const {FORMATION,VERBES,conjugaisons}=(()=>{
const PERS=["ich","du","er","wir","ihr","sie (pluriel)"];
const AUX={haben:["habe","hast","hat","haben","habt","haben"],sein:["bin","bist","ist","sind","seid","sind"]};
const VERBES={
sein:["être","bin/bist/ist/sind/seid/sind","war/warst/war/waren/wart/waren","sein","gewesen"],
haben:["avoir","habe/hast/hat/haben/habt/haben","hatte/hattest/hatte/hatten/hattet/hatten","haben","gehabt"],
werden:["devenir","werde/wirst/wird/werden/werdet/werden","wurde/wurdest/wurde/wurden/wurdet/wurden","sein","geworden"],
machen:["faire","mache/machst/macht/machen/macht/machen","machte/machtest/machte/machten/machtet/machten","haben","gemacht"],
arbeiten:["travailler","arbeite/arbeitest/arbeitet/arbeiten/arbeitet/arbeiten","arbeitete/arbeitetest/arbeitete/arbeiteten/arbeitetet/arbeiteten","haben","gearbeitet"],
studieren:["faire des études","studiere/studierst/studiert/studieren/studiert/studieren","studierte/studiertest/studierte/studierten/studiertet/studierten","haben","studiert"],
gehen:["aller","gehe/gehst/geht/gehen/geht/gehen","ging/gingst/ging/gingen/gingt/gingen","sein","gegangen"],
kommen:["venir","komme/kommst/kommt/kommen/kommt/kommen","kam/kamst/kam/kamen/kamt/kamen","sein","gekommen"],
fahren:["aller en véhicule","fahre/fährst/fährt/fahren/fahrt/fahren","fuhr/fuhrst/fuhr/fuhren/fuhrt/fuhren","sein","gefahren"],
bleiben:["rester","bleibe/bleibst/bleibt/bleiben/bleibt/bleiben","blieb/bliebst/blieb/blieben/bliebt/blieben","sein","geblieben"],
sehen:["voir","sehe/siehst/sieht/sehen/seht/sehen","sah/sahst/sah/sahen/saht/sahen","haben","gesehen"],
geben:["donner","gebe/gibst/gibt/geben/gebt/geben","gab/gabst/gab/gaben/gabt/gaben","haben","gegeben"],
nehmen:["prendre","nehme/nimmst/nimmt/nehmen/nehmt/nehmen","nahm/nahmst/nahm/nahmen/nahmt/nahmen","haben","genommen"],
sprechen:["parler","spreche/sprichst/spricht/sprechen/sprecht/sprechen","sprach/sprachst/sprach/sprachen/spracht/sprachen","haben","gesprochen"],
schreiben:["écrire","schreibe/schreibst/schreibt/schreiben/schreibt/schreiben","schrieb/schriebst/schrieb/schrieben/schriebt/schrieben","haben","geschrieben"],
finden:["trouver","finde/findest/findet/finden/findet/finden","fand/fandest ou fandst/fand/fanden/fandet/fanden","haben","gefunden"],
verstehen:["comprendre","verstehe/verstehst/versteht/verstehen/versteht/verstehen","verstand/verstandest ou verstandst/verstand/verstanden/verstandet/verstanden","haben","verstanden"],
aufstehen:["se lever","stehe auf/stehst auf/steht auf/stehen auf/steht auf/stehen auf","stand auf/standest auf ou standst auf/stand auf/standen auf/standet auf/standen auf","sein","aufgestanden"],
bringen:["apporter","bringe/bringst/bringt/bringen/bringt/bringen","brachte/brachtest/brachte/brachten/brachtet/brachten","haben","gebracht"],
denken:["penser","denke/denkst/denkt/denken/denkt/denken","dachte/dachtest/dachte/dachten/dachtet/dachten","haben","gedacht"],
wissen:["savoir","weiß/weißt/weiß/wissen/wisst/wissen","wusste/wusstest/wusste/wussten/wusstet/wussten","haben","gewusst"],
können:["pouvoir","kann/kannst/kann/können/könnt/können","konnte/konntest/konnte/konnten/konntet/konnten"],
müssen:["devoir","muss/musst/muss/müssen/müsst/müssen","musste/musstest/musste/mussten/musstet/mussten"]};
const FORMATION=[
["Comment forme-t-on le présent d'un verbe régulier ?","Radical + -e, -st, -t, -en, -t, -en.\nmachen : ich mache, du machst, er macht, wir machen, ihr macht, sie machen."],
["Présent : que se passe-t-il quand le radical finit par -t ou -d ?","On ajoute un -e- devant -st et -t pour pouvoir prononcer.\narbeiten : du arbeitest, er arbeitet, ihr arbeitet."],
["Présent : quel changement ont beaucoup de verbes forts, et à quelles personnes ?","La voyelle change seulement avec du et er : a devient ä, e devient i ou ie.\nfahren : du fährst. geben : er gibt. sehen : er sieht."],
["Comment forme-t-on le parfait ?","haben ou sein au présent + participe 2 à la fin de la proposition.\nIch habe ein Buch gekauft. Er ist nach Berlin gefahren."],
["Parfait : quand prend-on sein comme auxiliaire ?","Avec un verbe sans complément à l'accusatif qui exprime un déplacement (gehen, fahren) ou un changement d'état (aufstehen, sterben), et avec sein, bleiben et werden.\nLes autres prennent haben."],
["Comment forme-t-on le participe 2 d'un verbe faible, puis d'un verbe fort ?","Faible : ge- + radical + -t (gemacht).\nFort : ge- + radical + -en, souvent avec une autre voyelle (gesprochen, gegangen)."],
["Quels verbes n'ont pas de ge- au participe 2 ?","Les verbes à préfixe inséparable : be-, ge-, er-, ver-, zer-, ent-, emp-, miss- (verstanden, besucht).\nLes verbes en -ieren (studiert)."],
["Où va le ge- au participe 2 d'un verbe à particule séparable ?","Entre la particule et le radical.\naufstehen : aufgestanden. einkaufen : eingekauft."],
["Comment forme-t-on le prétérit d'un verbe faible ?","Radical + -te, -test, -te, -ten, -tet, -ten.\nich machte, du machtest, er machte, wir machten, ihr machtet, sie machten."],
["Comment forme-t-on le prétérit d'un verbe fort ?","La voyelle du radical change, et ich et er n'ont pas de terminaison. Ailleurs : -st, -en, -t, -en.\nich ging, du gingst, er ging, wir gingen, ihr gingt, sie gingen."],
["Qu'est-ce qu'un verbe mixte ? Donne un exemple aux trois formes.","Il change de voyelle comme un verbe fort, mais prend les terminaisons d'un verbe faible (-te, ge-…-t).\nbringen, brachte, gebracht. denken, dachte, gedacht."],
["Prétérit ou parfait : quand emploie-t-on chacun ?","Parfait : surtout à l'oral, pour raconter un fait passé.\nPrétérit : surtout dans le récit écrit. À l'oral, on le garde pour sein, haben et les verbes de modalité (ich war, ich hatte, ich konnte)."],
["Comment forme-t-on le plus-que-parfait et le futur ?","Plus-que-parfait : haben ou sein au prétérit + participe 2 (ich hatte gelesen, ich war gegangen).\nFutur : werden au présent + infinitif à la fin (ich werde lesen)."]];
// Tire des verbes différents, en alternant présent, prétérit et parfait.
function conjugaisons(n){const l=Object.entries(VERBES).sort(()=>Math.random()-.5);
  return l.slice(0,n).map(([inf,[f,pr,pt,aux,p2]],i)=>{const k=Math.floor(Math.random()*6),qui=PERS[k].split(" ")[0],t=i%3===2&&!p2?1:i%3;
    const rep=t===0?pr.split("/")[k]:t===1?pt.split("/")[k]:AUX[aux][k]+" "+p2;
    return[inf+" ("+f+") : "+["présent","prétérit","parfait"][t]+", "+PERS[k],qui+" "+rep];});}
return{FORMATION,VERBES,conjugaisons};
})();
if(typeof module!=="undefined")module.exports={FORMATION,VERBES,conjugaisons};
