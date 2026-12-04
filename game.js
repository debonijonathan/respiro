(()=>{
'use strict';
/* ===== Costanti e utilita ===== */
const T=24, VH=300, DT=1/120, SPEED=104, JUMP=440, GRAV=1500;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash=n=>{n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const $=id=>document.getElementById(id);
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];

/* ===== Salvataggio (localStorage, tutto in try/catch) ===== */
const Store={
 k:'respiro.save.v1',
 d:{unlocked:1,done:{},cp:{},snap:{},notes:{},play:0,mute:false,last:0},
 load(){try{const s=localStorage.getItem(this.k);if(s)Object.assign(this.d,JSON.parse(s));}catch(e){}},
 save(){try{localStorage.setItem(this.k,JSON.stringify(this.d));}catch(e){}},
 reset(){const m=this.d.mute,lg=this.d.lang;this.d={ver:3,lang:lg,unlocked:1,done:{},cp:{},snap:{},notes:{},play:0,mute:m,last:0};this.save();}
};
Store.load();Store.d.notes=Store.d.notes||{};
/* ===== Lingue =====
   Le chiavi sono le frasi italiane; per ogni lingua c'è la traduzione. Se manca, resta l'italiano. */
const LANGS=['it','en','fr','de'];
const TR={
 en:{
  "un viaggio dentro la paura":"a journey into fear","creato da Jonathan De Boni":"created by Jonathan De Boni","tocca per entrare":"tap to enter","meglio con le cuffie":"best with headphones",
  "Un viaggio breve dentro la paura. Meglio con le cuffie.":"A short journey into fear. Best with headphones.","Entra nel gioco":"Enter the game",
  "Continua":"Continue","Riprendi":"Resume","Audio: on":"Sound: on","Audio: off":"Sound: off","Azzera progressi":"Reset progress","Conferma azzera":"Confirm reset","Schermata iniziale":"Title screen","Lingua":"Language",
  "Capitolo":"Chapter","in arrivo":"coming soon","completato":"completed","checkpoint":"checkpoint","nuovo":"new","bloccato":"locked","da capo":"restart",
  "Rumore":"Noise","Sguardi":"Gazes","Ritorno":"Return","Scadenza":"Deadline","Eco":"Echo","Gabbia":"Cage","Marea":"Tide","Respiro":"Breath",
  "sovraccarico sensoriale":"sensory overload","giudizio":"judgement","procrastinazione e loop":"procrastination and loops","urgenza":"urgency","ruminazione":"rumination","evitamento":"avoidance","panico":"panic","accettazione":"acceptance",
  "Fine. Grazie per aver respirato con me.":"The end. Thank you for breathing with me.","Fine. Hai attraversato tutto. Ora puoi respirare.":"The end. You made it through. Now you can breathe.",
  "Non sono spariti.":"They haven't disappeared.","Ma non devo più tenerli stretti.":"But I don't have to hold on to them anymore.",
  "un peso in più.":"one more weight.","ora puoi andare.":"now you can go.","di nuovo qui.":"here again.","ancora.":"again.","sempre lo stesso posto.":"always the same place.",
  "c'è qualcosa che stai evitando. guarda indietro.":"there's something you're avoiding. look back.","la cassa deve salire. qualcosa può portarla su.":"the crate has to go up. something can carry it.",
  "il compito è lassù. aggrappati al bordo.":"the task is up there. grab the edge.","fermati sotto la luce. respira.":"stop under the light. breathe.",
  "guarda il quadro. acceso, spento, acceso.":"look at the painting. on, off, on.","due piastre, due casse. una è in alto.":"two plates, two crates. one is up high.",
  "la porta resta aperta solo finché la piastra è premuta.":"the door stays open only while the plate is pressed.","quel muro è troppo alto senza una cassa.":"that wall is too high without a crate.",
  "le leve dello stesso colore aprono la stessa porta.":"levers of the same colour open the same door.","due piastre, una cassa sola.":"two plates, only one crate.",
  "una cassa ferma gli sguardi.":"a crate stops the gazes.","aprire quella porta ti esporrà.":"opening that door will expose you.","aspetta che gli occhi guardino altrove.":"wait for the eyes to look away.",
  "due leve. una è in alto.":"two levers. one is up high.","qualcosa ti segue, qualche secondo dopo.":"something follows you, a few seconds behind.","fermati. respira. lascia che arrivi.":"stop. breathe. let it come.","una leva, prima del muro. tirala.":"a lever, before the wall. pull it.",
  "i pensieri rifanno i tuoi passi, qualche secondo dopo.":"your thoughts retrace your steps, a few seconds later.","aspetta davanti alla porta. il pensiero arriverà alla piastra.":"wait by the door. the thought will reach the plate.",
  "due piastre insieme: tu e il tuo pensiero.":"two plates at once: you and your thought.","più resti fermo, più a lungo il pensiero ritorna.":"the longer you stand still, the longer the thought comes back.",
  "ora i pensieri sono due.":"now there are two thoughts.","se ti raggiungono, respira: si dissolvono.":"if they catch you, breathe: they fade away.",
  "la paura cresce se le volti le spalle. avvicinati e resta fermo.":"fear grows if you turn your back on it. come closer and stay still.","respirare vicino a lei la scioglie più in fretta.":"breathing close to it melts it faster.",
  "quella paura tiene premuta la piastra.":"that fear is holding the plate down.","se scappi, ricresce. ma non dove c'è qualcosa.":"if you run away, it grows back. but not where something stands.",
  "due leve. una è dietro una paura.":"two levers. one is behind a fear.",
  "in acqua la paura sale. puoi nuotare premendo salto.":"in the water, fear rises. press jump to swim.","quella leva fa salire l'acqua.":"that lever raises the water.",
  "qui l'acqua sale con il panico. sulle isole puoi respirare.":"here the water rises with panic. you can breathe on the islands.","la marea va e viene. aspetta che scenda.":"the tide comes and goes. wait for it to drop.",
  "una cassa può muovere un'altra acqua.":"a crate can move other water.",
  "respira accanto alla lanterna.":"breathe beside the lantern.","anche nel rumore si può respirare.":"you can breathe even in the noise.","la luce calma gli sguardi.":"light calms the gazes.",
  "i pensieri tornano. lasciali aiutarti.":"thoughts come back. let them help you.","quasi giorno.":"almost day.","aspetta che passi sotto il peso. poi tira la leva.":"wait until it passes under the weight. then pull the lever.","tre frammenti aprono il cancello.":"three fragments open the gate.","questa leva tiene la porta aperta solo per poco.":"this lever keeps the door open only briefly.","tre frammenti. uno è rimasto indietro.":"three fragments. one was left behind.","una porta si chiude quando l'altra si apre.":"one door closes when the other opens.","quest'acqua è pesante. trattieni il fiato.":"this water is heavy. hold your breath.","tre luci aprono l'ultima porta.":"three lights open the last door."},
 fr:{
  "un viaggio dentro la paura":"un voyage au cœur de la peur","creato da Jonathan De Boni":"créé par Jonathan De Boni","tocca per entrare":"touchez pour entrer","meglio con le cuffie":"à jouer avec un casque",
  "Un viaggio breve dentro la paura. Meglio con le cuffie.":"Un court voyage au cœur de la peur. À jouer avec un casque.","Entra nel gioco":"Entrer dans le jeu",
  "Continua":"Continuer","Riprendi":"Reprendre","Audio: on":"Son : activé","Audio: off":"Son : coupé","Azzera progressi":"Réinitialiser","Conferma azzera":"Confirmer","Schermata iniziale":"Écran titre","Lingua":"Langue",
  "Capitolo":"Chapitre","in arrivo":"bientôt","completato":"terminé","checkpoint":"point de contrôle","nuovo":"nouveau","bloccato":"verrouillé","da capo":"recommencer",
  "Rumore":"Bruit","Sguardi":"Regards","Ritorno":"Retour","Scadenza":"Échéance","Eco":"Écho","Gabbia":"Cage","Marea":"Marée","Respiro":"Souffle",
  "sovraccarico sensoriale":"surcharge sensorielle","giudizio":"jugement","procrastinazione e loop":"procrastination et boucles","urgenza":"urgence","ruminazione":"rumination","evitamento":"évitement","panico":"panique","accettazione":"acceptation",
  "Fine. Grazie per aver respirato con me.":"Fin. Merci d'avoir respiré avec moi.","Fine. Hai attraversato tutto. Ora puoi respirare.":"Fin. Tu as tout traversé. Maintenant, tu peux respirer.",
  "Non sono spariti.":"Ils n'ont pas disparu.","Ma non devo più tenerli stretti.":"Mais je n'ai plus besoin de les serrer.",
  "un peso in più.":"un poids de plus.","ora puoi andare.":"maintenant, tu peux avancer.","di nuovo qui.":"encore ici.","ancora.":"encore.","sempre lo stesso posto.":"toujours le même endroit.",
  "c'è qualcosa che stai evitando. guarda indietro.":"il y a quelque chose que tu évites. regarde derrière toi.","la cassa deve salire. qualcosa può portarla su.":"la caisse doit monter. quelque chose peut la porter.",
  "il compito è lassù. aggrappati al bordo.":"la tâche est là-haut. agrippe-toi au bord.","fermati sotto la luce. respira.":"arrête-toi sous la lumière. respire.",
  "guarda il quadro. acceso, spento, acceso.":"regarde le tableau. allumé, éteint, allumé.","due piastre, due casse. una è in alto.":"deux plaques, deux caisses. l'une est en hauteur.",
  "la porta resta aperta solo finché la piastra è premuta.":"la porte ne reste ouverte que tant que la plaque est enfoncée.","quel muro è troppo alto senza una cassa.":"ce mur est trop haut sans caisse.",
  "le leve dello stesso colore aprono la stessa porta.":"les leviers de la même couleur ouvrent la même porte.","due piastre, una cassa sola.":"deux plaques, une seule caisse.",
  "una cassa ferma gli sguardi.":"une caisse arrête les regards.","aprire quella porta ti esporrà.":"ouvrir cette porte va t'exposer.","aspetta che gli occhi guardino altrove.":"attends que les yeux regardent ailleurs.",
  "due leve. una è in alto.":"deux leviers. l'un est en hauteur.",
  "i pensieri rifanno i tuoi passi, qualche secondo dopo.":"tes pensées refont tes pas, quelques secondes après.","aspetta davanti alla porta. il pensiero arriverà alla piastra.":"attends devant la porte. la pensée atteindra la plaque.",
  "due piastre insieme: tu e il tuo pensiero.":"deux plaques à la fois : toi et ta pensée.","più resti fermo, più a lungo il pensiero ritorna.":"plus tu restes immobile, plus la pensée revient longtemps.",
  "ora i pensieri sono due.":"maintenant, les pensées sont deux.","se ti raggiungono, respira: si dissolvono.":"si elles te rattrapent, respire : elles se dissipent.",
  "la paura cresce se le volti le spalle. avvicinati e resta fermo.":"la peur grandit si tu lui tournes le dos. approche-toi et reste immobile.","respirare vicino a lei la scioglie più in fretta.":"respirer près d'elle la fait fondre plus vite.",
  "quella paura tiene premuta la piastra.":"cette peur maintient la plaque enfoncée.","se scappi, ricresce. ma non dove c'è qualcosa.":"si tu fuis, elle repousse. mais pas là où il y a quelque chose.",
  "due leve. una è dietro una paura.":"deux leviers. l'un est derrière une peur.",
  "in acqua la paura sale. puoi nuotare premendo salto.":"dans l'eau, la peur monte. appuie sur saut pour nager.","quella leva fa salire l'acqua.":"ce levier fait monter l'eau.",
  "qui l'acqua sale con il panico. sulle isole puoi respirare.":"ici, l'eau monte avec la panique. sur les îlots, tu peux respirer.","la marea va e viene. aspetta che scenda.":"la marée va et vient. attends qu'elle descende.",
  "una cassa può muovere un'altra acqua.":"une caisse peut déplacer une autre eau.",
  "respira accanto alla lanterna.":"respire près de la lanterne.","anche nel rumore si può respirare.":"même dans le bruit, on peut respirer.","la luce calma gli sguardi.":"la lumière apaise les regards.",
  "i pensieri tornano. lasciali aiutarti.":"les pensées reviennent. laisse-les t'aider.","quasi giorno.":"presque le jour.","aspetta che passi sotto il peso. poi tira la leva.":"attends qu'il passe sous le poids. puis tire le levier.","tre frammenti aprono il cancello.":"trois fragments ouvrent le portail.","questa leva tiene la porta aperta solo per poco.":"ce levier ne garde la porte ouverte qu'un instant.","tre frammenti. uno è rimasto indietro.":"trois fragments. l'un est resté en arrière.","una porta si chiude quando l'altra si apre.":"une porte se ferme quand l'autre s'ouvre.","quest'acqua è pesante. trattieni il fiato.":"cette eau est lourde. retiens ton souffle.","tre luci aprono l'ultima porta.":"trois lumières ouvrent la dernière porte."},
 de:{
  "un viaggio dentro la paura":"eine Reise in die Angst","creato da Jonathan De Boni":"von Jonathan De Boni","tocca per entrare":"tippe, um einzutreten","meglio con le cuffie":"am besten mit Kopfhörern",
  "Un viaggio breve dentro la paura. Meglio con le cuffie.":"Eine kurze Reise in die Angst. Am besten mit Kopfhörern.","Entra nel gioco":"Spiel betreten",
  "Continua":"Weiter","Riprendi":"Fortsetzen","Audio: on":"Ton: an","Audio: off":"Ton: aus","Azzera progressi":"Fortschritt löschen","Conferma azzera":"Wirklich löschen?","Schermata iniziale":"Titelbildschirm","Lingua":"Sprache",
  "Capitolo":"Kapitel","in arrivo":"demnächst","completato":"abgeschlossen","checkpoint":"Kontrollpunkt","nuovo":"neu","bloccato":"gesperrt","da capo":"neu starten",
  "Rumore":"Lärm","Sguardi":"Blicke","Ritorno":"Rückkehr","Scadenza":"Frist","Eco":"Echo","Gabbia":"Käfig","Marea":"Flut","Respiro":"Atem",
  "sovraccarico sensoriale":"Reizüberflutung","giudizio":"Urteil","procrastinazione e loop":"Aufschieben und Schleifen","urgenza":"Dringlichkeit","ruminazione":"Grübeln","evitamento":"Vermeidung","panico":"Panik","accettazione":"Akzeptanz",
  "Fine. Grazie per aver respirato con me.":"Ende. Danke, dass du mit mir geatmet hast.","Fine. Hai attraversato tutto. Ora puoi respirare.":"Ende. Du hast alles durchquert. Jetzt kannst du atmen.",
  "Non sono spariti.":"Sie sind nicht verschwunden.","Ma non devo più tenerli stretti.":"Aber ich muss sie nicht mehr festhalten.",
  "un peso in più.":"ein Gewicht mehr.","ora puoi andare.":"jetzt kannst du gehen.","di nuovo qui.":"wieder hier.","ancora.":"schon wieder.","sempre lo stesso posto.":"immer derselbe Ort.",
  "c'è qualcosa che stai evitando. guarda indietro.":"da ist etwas, dem du ausweichst. schau zurück.","la cassa deve salire. qualcosa può portarla su.":"die Kiste muss nach oben. etwas kann sie tragen.",
  "il compito è lassù. aggrappati al bordo.":"die Aufgabe ist dort oben. halt dich an der Kante fest.","fermati sotto la luce. respira.":"bleib im Licht stehen. atme.",
  "guarda il quadro. acceso, spento, acceso.":"sieh dir das Bild an. an, aus, an.","due piastre, due casse. una è in alto.":"zwei Platten, zwei Kisten. eine ist oben.",
  "la porta resta aperta solo finché la piastra è premuta.":"die Tür bleibt nur offen, solange die Platte gedrückt ist.","quel muro è troppo alto senza una cassa.":"diese Mauer ist ohne Kiste zu hoch.",
  "le leve dello stesso colore aprono la stessa porta.":"Hebel derselben Farbe öffnen dieselbe Tür.","due piastre, una cassa sola.":"zwei Platten, nur eine Kiste.",
  "una cassa ferma gli sguardi.":"eine Kiste hält die Blicke auf.","aprire quella porta ti esporrà.":"wenn du diese Tür öffnest, wirst du gesehen.","aspetta che gli occhi guardino altrove.":"warte, bis die Augen wegsehen.",
  "due leve. una è in alto.":"zwei Hebel. einer ist oben.",
  "i pensieri rifanno i tuoi passi, qualche secondo dopo.":"deine Gedanken gehen deine Schritte nach, ein paar Sekunden später.","aspetta davanti alla porta. il pensiero arriverà alla piastra.":"warte vor der Tür. der Gedanke wird die Platte erreichen.",
  "due piastre insieme: tu e il tuo pensiero.":"zwei Platten zugleich: du und dein Gedanke.","più resti fermo, più a lungo il pensiero ritorna.":"je länger du stillstehst, desto länger kehrt der Gedanke zurück.",
  "ora i pensieri sono due.":"jetzt sind es zwei Gedanken.","se ti raggiungono, respira: si dissolvono.":"wenn sie dich einholen, atme: sie lösen sich auf.",
  "la paura cresce se le volti le spalle. avvicinati e resta fermo.":"die Angst wächst, wenn du ihr den Rücken kehrst. geh näher und bleib stehen.","respirare vicino a lei la scioglie più in fretta.":"neben ihr zu atmen löst sie schneller auf.",
  "quella paura tiene premuta la piastra.":"diese Angst hält die Platte gedrückt.","se scappi, ricresce. ma non dove c'è qualcosa.":"wenn du fliehst, wächst sie nach. aber nicht dort, wo etwas steht.",
  "due leve. una è dietro una paura.":"zwei Hebel. einer ist hinter einer Angst.",
  "in acqua la paura sale. puoi nuotare premendo salto.":"im Wasser steigt die Angst. drück Springen, um zu schwimmen.","quella leva fa salire l'acqua.":"dieser Hebel lässt das Wasser steigen.",
  "qui l'acqua sale con il panico. sulle isole puoi respirare.":"hier steigt das Wasser mit der Panik. auf den Inseln kannst du atmen.","la marea va e viene. aspetta che scenda.":"die Flut kommt und geht. warte, bis sie sinkt.",
  "una cassa può muovere un'altra acqua.":"eine Kiste kann anderes Wasser bewegen.",
  "respira accanto alla lanterna.":"atme neben der Laterne.","anche nel rumore si può respirare.":"auch im Lärm kann man atmen.","la luce calma gli sguardi.":"Licht beruhigt die Blicke.",
  "i pensieri tornano. lasciali aiutarti.":"die Gedanken kehren zurück. lass sie dir helfen.","quasi giorno.":"fast Tag.","aspetta che passi sotto il peso. poi tira la leva.":"warte, bis es unter dem Gewicht ist. dann zieh den Hebel.","tre frammenti aprono il cancello.":"drei Fragmente öffnen das Tor.","questa leva tiene la porta aperta solo per poco.":"dieser Hebel hält die Tür nur kurz offen.","tre frammenti. uno è rimasto indietro.":"drei Fragmente. eines ist zurückgeblieben.","una porta si chiude quando l'altra si apre.":"eine Tür schließt sich, wenn die andere aufgeht.","quest'acqua è pesante. trattieni il fiato.":"dieses Wasser ist schwer. halte den Atem an.","tre luci aprono l'ultima porta.":"drei Lichter öffnen die letzte Tür."}
};
let LANG='it';
Object.assign(TR.en,{'qualcosa rotola verso di te. sali in alto!':'something is rolling toward you. get up high!',"quell'albero pende sul vuoto. spingilo.":'that tree hangs over the void. push it.','un albero per ogni baratro.':'one tree for each chasm.'});
Object.assign(TR.fr,{'qualcosa rotola verso di te. sali in alto!':'quelque chose roule vers toi. monte !',"quell'albero pende sul vuoto. spingilo.":'cet arbre penche au-dessus du vide. pousse-le.','un albero per ogni baratro.':'un arbre pour chaque gouffre.'});
Object.assign(TR.de,{'qualcosa rotola verso di te. sali in alto!':'etwas rollt auf dich zu. klettere hoch!',"quell'albero pende sul vuoto. spingilo.":'dieser Baum hängt über dem Abgrund. schieb ihn.','un albero per ogni baratro.':'ein Baum für jeden Abgrund.'});
Object.assign(TR.en,{'se ti bloccano, fermati e respira.':'if they block you, stop and breathe.'});Object.assign(TR.fr,{'se ti bloccano, fermati e respira.':'s\'ils te bloquent, arrête-toi et respire.'});Object.assign(TR.de,{'se ti bloccano, fermati e respira.':'wenn sie dich blockieren, bleib stehen und atme.'});
Object.assign(TR.en,{'i palloncini salgono. lasciati portare, poi vai a destra.':'the balloons rise. let them carry you, then go right.'});Object.assign(TR.fr,{'i palloncini salgono. lasciati portare, poi vai a destra.':'les ballons montent. laisse-toi porter, puis va à droite.'});Object.assign(TR.de,{'i palloncini salgono. lasciati portare, poi vai a destra.':'die Ballons steigen. lass dich tragen, dann geh nach rechts.'});
Object.assign(TR.en,{'spingi la cassa: ti fa da scudo.':'push the crate: it shields you.'});Object.assign(TR.fr,{'spingi la cassa: ti fa da scudo.':'pousse la caisse : elle te protège.'});Object.assign(TR.de,{'spingi la cassa: ti fa da scudo.':'schieb die Kiste: sie schützt dich.'});
Object.assign(TR.en,{'il rumore si è spento. ma il cuore no.':'the noise is gone. the heart is not.','nessuno ti guarda più. ne sei sicuro?':'nobody is watching you now. are you sure?','hai smesso di girare in tondo. almeno questa volta.':'you stopped going in circles. at least this once.','il tempo si è fermato. e tu con lui.':'time has stopped. and you with it.','la voce nella testa si è calmata. per ora.':'the voice in your head has calmed. for now.','hai attraversato le sbarre. nessuno le aveva chiuse.':'you crossed the bars. no one had locked them.','l\'acqua si ritira. tu respiri ancora.':'the water is withdrawing. you are still breathing.',"ancora un po'.":'just a little longer.'});Object.assign(TR.fr,{'il rumore si è spento. ma il cuore no.':'le bruit s\'est éteint. mais pas le cœur.','nessuno ti guarda più. ne sei sicuro?':'personne ne te regarde plus. en es-tu sûr ?','hai smesso di girare in tondo. almeno questa volta.':'tu as cessé de tourner en rond. cette fois au moins.','il tempo si è fermato. e tu con lui.':'le temps s\'est arrêté. et toi avec lui.','la voce nella testa si è calmata. per ora.':'la voix dans ta tête s\'est calmée. pour l\'instant.','hai attraversato le sbarre. nessuno le aveva chiuse.':'tu as franchi les barreaux. personne ne les avait fermés.','l\'acqua si ritira. tu respiri ancora.':'l\'eau se retire. tu respires encore.',"ancora un po'.":'encore un peu.'});Object.assign(TR.de,{'il rumore si è spento. ma il cuore no.':'der Lärm ist verstummt. das Herz nicht.','nessuno ti guarda più. ne sei sicuro?':'niemand sieht dich mehr an. bist du sicher?','hai smesso di girare in tondo. almeno questa volta.':'du drehst dich nicht mehr im Kreis. wenigstens dieses Mal.','il tempo si è fermato. e tu con lui.':'die Zeit ist stehen geblieben. und du mit ihr.','la voce nella testa si è calmata. per ora.':'die Stimme im Kopf ist ruhig. vorerst.','hai attraversato le sbarre. nessuno le aveva chiuse.':'du bist durch die Gitter gegangen. niemand hatte sie verschlossen.','l\'acqua si ritira. tu respiri ancora.':'das Wasser weicht zurück. du atmest noch.',"ancora un po'.":'noch ein bisschen.'});
Object.assign(TR.en,{'sulla scala: tieni premuto salto per salire, giù per scendere.':'on the ladder: hold jump to climb, down to descend.','un cunicolo basso: ci si striscia dentro.':'a low tunnel: you crawl through it.','scendi nel buio. laggiù c\'è una luce.':'go down into the dark. there is a light down there.','quattro luci aprono l\'ultima porta.':'four lights open the last door.'});Object.assign(TR.fr,{'sulla scala: tieni premuto salto per salire, giù per scendere.':'sur l\'échelle : maintiens saut pour monter, bas pour descendre.','un cunicolo basso: ci si striscia dentro.':'un tunnel bas : on y rampe.','scendi nel buio. laggiù c\'è una luce.':'descends dans le noir. il y a une lumière en bas.','quattro luci aprono l\'ultima porta.':'quatre lumières ouvrent la dernière porte.'});Object.assign(TR.de,{'sulla scala: tieni premuto salto per salire, giù per scendere.':'an der Leiter: Sprung halten zum Klettern, unten zum Absteigen.','un cunicolo basso: ci si striscia dentro.':'ein niedriger Tunnel: man kriecht hindurch.','scendi nel buio. laggiù c\'è una luce.':'geh hinunter ins Dunkel. dort unten ist ein Licht.','quattro luci aprono l\'ultima porta.':'vier Lichter öffnen die letzte Tür.'});
Object.assign(TR.en,{'e la voce che ti diceva "ancora un po" era la tua.':'and the voice that kept saying "just a little longer" was yours.','Tempo di gioco':'Play time','biglietti':'notes','Condividi':'Share','Link copiato':'Link copied'});Object.assign(TR.fr,{'e la voce che ti diceva "ancora un po" era la tua.':'et la voix qui te disait « encore un peu » était la tienne.','Tempo di gioco':'Temps de jeu','biglietti':'mots','Condividi':'Partager','Link copiato':'Lien copié'});Object.assign(TR.de,{'e la voce che ti diceva "ancora un po" era la tua.':'und die Stimme, die "noch ein bisschen" sagte, war deine.','Tempo di gioco':'Spielzeit','biglietti':'Zettel','Condividi':'Teilen','Link copiato':'Link kopiert'});
Object.assign(TR.en,{'non farti vedere.':"don't let it see you."});
Object.assign(TR.fr,{'non farti vedere.':'ne te laisse pas voir.'});
Object.assign(TR.de,{'non farti vedere.':'lass dich nicht sehen.'});
Object.assign(TR.en,{'il silenzio dura un attimo. poi senti che qualcuno ti guarda.':'the silence lasts a moment. then you feel someone watching you.','ti nascondi. ma ogni porta ti riporta al punto di prima.':'you hide. but every door leads you back to where you were.','l\'attesa finisce. ora il tempo corre, e non aspetta te.':'the waiting ends. now time runs, and it will not wait for you.','quando tutto si ferma, restano i pensieri. e rifanno i tuoi passi.':'when everything stops, the thoughts remain. and they retrace your steps.','per non ascoltarli, ti chiudi dentro. le sbarre sembrano sicure.':'to stop hearing them, you shut yourself in. the bars feel safe.','le sbarre si aprono. fuori non c\'è più terra: solo acqua.':'the bars open. outside there is no more land: only water.','riemergi. l\'aria è diversa. all\'orizzonte, una luce.':'you surface. the air is different. on the horizon, a light.'});
Object.assign(TR.fr,{'il silenzio dura un attimo. poi senti che qualcuno ti guarda.':'le silence ne dure qu\'un instant. puis tu sens qu\'on te regarde.','ti nascondi. ma ogni porta ti riporta al punto di prima.':'tu te caches. mais chaque porte te ramène au point de départ.','l\'attesa finisce. ora il tempo corre, e non aspetta te.':'l\'attente prend fin. maintenant le temps court, et il ne t\'attend pas.','quando tutto si ferma, restano i pensieri. e rifanno i tuoi passi.':'quand tout s\'arrête, les pensées restent. et elles refont tes pas.','per non ascoltarli, ti chiudi dentro. le sbarre sembrano sicure.':'pour ne plus les entendre, tu t\'enfermes. les barreaux semblent sûrs.','le sbarre si aprono. fuori non c\'è più terra: solo acqua.':'les barreaux s\'ouvrent. dehors, plus de terre : seulement de l\'eau.','riemergi. l\'aria è diversa. all\'orizzonte, una luce.':'tu refais surface. l\'air est différent. à l\'horizon, une lumière.'});
Object.assign(TR.de,{'il silenzio dura un attimo. poi senti che qualcuno ti guarda.':'die Stille hält einen Moment. dann spürst du, dass dich jemand ansieht.','ti nascondi. ma ogni porta ti riporta al punto di prima.':'du versteckst dich. doch jede Tür führt dich dorthin zurück, wo du warst.','l\'attesa finisce. ora il tempo corre, e non aspetta te.':'das Warten endet. jetzt rennt die Zeit, und sie wartet nicht auf dich.','quando tutto si ferma, restano i pensieri. e rifanno i tuoi passi.':'wenn alles stillsteht, bleiben die Gedanken. und sie gehen deine Schritte nach.','per non ascoltarli, ti chiudi dentro. le sbarre sembrano sicure.':'um sie nicht zu hören, schließt du dich ein. die Gitter fühlen sich sicher an.','le sbarre si aprono. fuori non c\'è più terra: solo acqua.':'die Gitter öffnen sich. draußen ist kein Land mehr: nur Wasser.','riemergi. l\'aria è diversa. all\'orizzonte, una luce.':'du tauchst auf. die Luft ist anders. am Horizont, ein Licht.'});
Object.assign(TR.en,{'inspira':'breathe in','espira':'breathe out','fermati e tieni il dito fermo: il respiro cala la paura.':'stop and keep your finger still: breathing lowers fear.','fermati e tieni premuto S: il respiro cala la paura.':'stop and hold S: breathing lowers fear.'});
Object.assign(TR.fr,{'inspira':'inspire','espira':'expire','fermati e tieni il dito fermo: il respiro cala la paura.':'arrête-toi et garde le doigt immobile : respirer calme la peur.','fermati e tieni premuto S: il respiro cala la paura.':'arrête-toi et maintiens S : respirer calme la peur.'});
Object.assign(TR.de,{'inspira':'einatmen','espira':'ausatmen','fermati e tieni il dito fermo: il respiro cala la paura.':'bleib stehen und halte den Finger still: Atmen senkt die Angst.','fermati e tieni premuto S: il respiro cala la paura.':'bleib stehen und halte S gedrückt: Atmen senkt die Angst.'});
function L(s){const t=TR[LANG];return (t&&t[s])||s}
function setLang(l){if(!LANGS.includes(l))l='en';LANG=l;Store.d.lang=l;Store.save();document.documentElement.lang=l;
 document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=L(e.getAttribute('data-i18n'))});
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>{e.setAttribute('aria-label',L(e.getAttribute('data-i18n-aria')))});
 document.querySelectorAll('#langs button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));
 if(menu&&menu.classList.contains('open'))buildMenu();syncSnd()}

// livelli rifatti: i checkpoint vecchi non valgono più, i capitoli sbloccati sì
if(Store.d.ver!==2&&Store.d.ver!==3){Store.d.cp={};Store.d.snap={};Store.d.ver=2;Store.save()}
// sblocco uno alla volta: si ricalcola dai capitoli davvero completati (toglie lo sblocco totale di prima)
if(Store.d.ver!==3){let u=1;for(let i=1;i<=8;i++)if(Store.d.done[i])u=Math.max(u,Math.min(8,i+1));Store.d.unlocked=u;Store.d.ver=3;Store.save()}

/* ===== Audio procedurale (Web Audio) ===== */
// superficie sotto i piedi, per capitolo (cambia il suono dei passi)
const SURF={1:'stone',2:'stone',3:'stone',4:'stone',5:'stone',6:'stone',7:'wet',8:'stone'};
// quanto riverbero ha lo spazio di ogni capitolo
const REV={1:0.3,2:0.8,3:0.5,4:0.55,5:1,6:0.6,7:0.4,8:0.35};
const Snd={
 ctx:null,on:!Store.d.mute,
 // iOS: il tasto "silenzioso" azzera Web Audio. Un <audio> muto in loop (e audioSession 'playback') fa trattare la pagina come riproduzione multimediale.
 iosUnmute(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{if(this.keep)return;
   const sr=8000,n=sr,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i)};
   w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
   v.setUint32(24,sr,true);v.setUint32(28,sr,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
   for(let i=0;i<n;i++)b[44+i]=128;
   const a=this.keep=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));
   a.loop=true;a.volume=0.01;a.setAttribute('playsinline','');a.play().catch(()=>{});
  }catch(e){}
 },
 init(){
  this.iosUnmute();
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const c=this.ctx=new AC();
  this.master=c.createGain();this.master.gain.value=this.on?0.9:0;this.master.connect(c.destination);
  const mk=(brown)=>{const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;
   for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+0.02*w)/1.02;d[i]=l*3.5}else d[i]=w}return b};
  this.wb=mk(false);this.bb=mk(true);
  const loop=(buf)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.start();return s};
  // spazio: riverbero a convoluzione. La risposta è rumore che decade e si scurisce, come una stanza grande e vuota.
  {const sr=c.sampleRate,n=Math.floor(sr*(this.lite?1.6:2.6)),ir=c.createBuffer(this.lite?1:2,n,sr),pre=Math.floor(sr*0.018);
   for(let ch=0;ch<ir.numberOfChannels;ch++){const d=ir.getChannelData(ch);let p=0;
    for(let i=pre;i<n;i++){const t=(i-pre)/(n-pre);p+=((Math.random()*2-1)-p)*Math.max(0.06,0.85-0.9*t);d[i]=p*Math.pow(1-t,2.6)}}
   const cv=c.createConvolver();cv.buffer=ir;this.conv=cv;
   this.revIn=c.createGain();this.revIn.channelCount=1;this.revIn.channelCountMode='explicit';this.revOut=c.createGain();this.revOut.gain.value=this.lite?0:0.5;
   if(!this.lite)this.revIn.connect(cv);cv.connect(this.revOut);this.revOut.connect(this.master);this.echo=this.revIn}
  // tono di fondo: rumore bruno molto grave, senza intonazione. Con la tensione si schiarisce e sale.
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=110;lp.Q.value=0.5;
  const dg=c.createGain();dg.gain.value=0.1;lp.connect(dg);dg.connect(this.master);
  loop(this.bb).connect(lp);
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=0.05;lg.gain.value=25;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  this.dlp=lp;this.dg=dg;
  // ronzio dei rumori forti: rumore filtrato, non un'onda quadra
  const hl=c.createBiquadFilter();hl.type='bandpass';hl.frequency.value=120;hl.Q.value=0.8;
  this.hg=c.createGain();this.hg.gain.value=0;loop(this.bb).connect(hl);hl.connect(this.hg);this.hg.connect(this.master);this.hum=hl;
  // acufene (solo con la tensione alta, molto lieve)
  const ti=c.createOscillator();ti.frequency.value=6100;this.tg=c.createGain();this.tg.gain.value=0;ti.connect(this.tg);this.tg.connect(this.master);ti.start();
  // respiro
  const bn=loop(this.wb),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=0.7;
  this.bg=c.createGain();this.bg.gain.value=0;bn.connect(bp);bp.connect(this.bg);this.bg.connect(this.master);this.bp=bp;
  // ambiente: due rumori filtrati che cambiano carattere a ogni capitolo
  const a1=loop(this.wb),a2=loop(this.bb);
  this.af1=c.createBiquadFilter();this.ag1=c.createGain();this.ag1.gain.value=0;a1.connect(this.af1);this.af1.connect(this.ag1);this.ag1.connect(this.master);
  this.af2=c.createBiquadFilter();this.ag2=c.createGain();this.ag2.gain.value=0;a2.connect(this.af2);this.af2.connect(this.ag2);this.ag2.connect(this.master);
  this.ambCh=0;this.evT={};
 },
 setOn(v){this.on=v;Store.d.mute=!v;Store.save();if(this.ctx)this.master.gain.setTargetAtTime(v?0.9:0,this.ctx.currentTime,0.05)},
 // audio leggero per i telefoni lenti: niente riverbero e meno nodi per ogni passo
 setLite(v){this.lite=!!v;if(this.ctx&&this.revIn){try{if(this.lite)this.revIn.disconnect();else this.revIn.connect(this.conv)}catch(e){}
  if(this.revOut)this.revOut.gain.setTargetAtTime(this.lite?0:(REV[this.ambCh]||0.5),this.ctx.currentTime,0.3)}},
 tick(g){
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime,k=g.k;
  this.amb(g,t);this.cmTick(g,t);
  this.tg.gain.setTargetAtTime(0.0015+0.012*sstep(0.35,1,k),t,0.2);
  this.hg.gain.setTargetAtTime(0.004+g.noiseLvl*0.5,t,0.05);
  this.hum.frequency.setTargetAtTime(98+g.noiseLvl*30+k*8,t,0.1);
  this.dg.gain.setTargetAtTime(0.008+0.075*k*k,t,0.3);
  this.dlp.frequency.setTargetAtTime(100+170*k,t,0.3);
  this.bp.frequency.setTargetAtTime(g.guided?420:650+400*k,t,0.2);
  this.bg.gain.setTargetAtTime(g.breathAmp*(g.guided?1:0.3),t,0.05);
 },
 // mandata al riverbero (di default un poco, per dare spazio a ogni suono)
 sendTo(node,amt){if(this.lite)return;if(amt==null)amt=0.14;if(amt>0&&this.revIn){const e=this.ctx.createGain();e.gain.value=amt;node.connect(e);e.connect(this.revIn)}},
 env(src,filt,type,fr,vol,dur,q,send,f1){
  if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime;
  const s=c.createBufferSource();s.buffer=src;s.loop=true;
  const f=c.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(fr,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);if(q)f.Q.value=q;
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(this.master);this.sendTo(g,send);s.start(t,Math.random()*1.5);s.stop(t+dur+0.05);
 },
 tone(f0,f1,vol,dur,type,send){
  if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime;
  const o=c.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*0.6);
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(this.master);this.sendTo(g,send);o.start(t);o.stop(t+dur+0.05);
 },
 // sforzo di un bambino: un 'hnn' trattenuto, voce bassa e un po' di fiato
 effort(k){
  if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime,d=0.55,v=0.05*k;
  const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(205+Math.random()*25,t);o.frequency.linearRampToValueAtTime(150,t+d);
  const lf=c.createOscillator();lf.frequency.value=26;const lg=c.createGain();lg.gain.value=7;lf.connect(lg);lg.connect(o.frequency);
  const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=620;f.Q.value=2.2;
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.1);g.gain.linearRampToValueAtTime(v*0.6,t+d*0.7);g.gain.linearRampToValueAtTime(0.0001,t+d);
  o.connect(f);f.connect(g);g.connect(this.master);this.sendTo(g,0.15);o.start(t);lf.start(t);o.stop(t+d+0.05);lf.stop(t+d+0.05);
 },
 // raffica: rumore con un filtro che scorre piano, attacco e coda lunghi
 gust(f0,f1,vol,dur,q,send){
  if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime;
  const s=c.createBufferSource();s.buffer=this.wb;s.loop=true;
  const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=q||0.8;f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+dur);
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*0.45);g.gain.linearRampToValueAtTime(0.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(this.master);this.sendTo(g,send==null?0.3:send);s.start(t,Math.random()*1.5);s.stop(t+dur+0.05);
 },
 // scricchiolio: rumore in una banda stretta che scivola, con l'ampiezza a scatti irregolari (legno o metallo che cede)
 creak(f0,f1,vol,dur,send){
  if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime;
  const s=c.createBufferSource();s.buffer=this.wb;s.loop=true;
  const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=14;f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+dur);
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);const n=Math.max(3,Math.floor(dur*9));
  for(let i=1;i<=n;i++){g.gain.linearRampToValueAtTime(vol*Math.sin(Math.PI*i/n)*(0.35+0.65*Math.random()),t+dur*i/n)}
  g.gain.linearRampToValueAtTime(0.0001,t+dur+0.05);
  s.connect(f);f.connect(g);g.connect(this.master);this.sendTo(g,send==null?0.3:send);s.start(t,Math.random()*1.5);s.stop(t+dur+0.1);
 },
 // goccia: un piccolo suono che sale di tono, con una lunga coda di eco
 drip(){const f=1100+Math.random()*900;this.tone(f,f*1.8,0.03,0.09,'sine',0.9);this.env(this.wb,0,'bandpass',f*1.6,0.012,0.03,3,0.7)},
 // tintinnio di metallo: uno scatto di rumore e qualche parziale non armonico
 clink(){const f=2300+Math.random()*700;this.env(this.wb,0,'bandpass',f,0.02,0.05,6,0.55);[1,2.4,4.1].forEach((r,i)=>this.tone(f*r,f*r*0.998,0.006/(1+i),0.35/(1+i*0.6),'sine',0.55))},
 // campana lontana: parziali inarmonici, ovattata
 bell(f,vol,dur,lp){[[1,1],[2.01,0.5],[2.76,0.35],[4.07,0.18],[5.4,0.1]].forEach((p,i)=>this.note(f*p[0],vol*p[1],dur/(1+i*0.45),'sine',0.45,null,lp))},
 // sbadiglio/sospiro di un bambino appena sveglio: soprattutto fiato, con una voce piccola e acuta che sale e scende, e un lamento breve in chiusura
 yawn(v){
  if(!this.ctx||!this.on)return;v=v||1;const c=this.ctx,t=c.currentTime;
  const form=(vol,at,dur,fr)=>{ // fiato filtrato con le formanti di una gola piccola
   for(const [f,q,k] of [[900*fr,3,1],[2100*fr,4,0.6],[3300*fr,5,0.3]])this.env(this.wb,0,'bandpass',f,vol*k,dur,q,0.15)};
  // 1) piccola inspirazione
  this.env(this.wb,0,'bandpass',1300,0.03*v,0.5,1.2,0.12,2400);
  // 2) "aaah": fiato + voce sottile (triangolare, non a sega, che suona meno elettronica), tono alto con salita e discesa irregolari
  const a=t+0.5,d=0.85;setTimeout(()=>form(0.05*v,0,d,1),500);
  const o=c.createOscillator();o.type='triangle';
  o.frequency.setValueAtTime(380,a);o.frequency.linearRampToValueAtTime(520,a+0.22);o.frequency.linearRampToValueAtTime(455,a+0.45);o.frequency.exponentialRampToValueAtTime(300,a+d);
  const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=5.5;lg.gain.value=11;lf.connect(lg);lg.connect(o.frequency);
  const f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),mix=c.createGain();
  f1.type='bandpass';f1.Q.value=3;f1.frequency.setValueAtTime(900,a);f1.frequency.linearRampToValueAtTime(1150,a+0.25);f1.frequency.linearRampToValueAtTime(800,a+d);
  f2.type='bandpass';f2.Q.value=4;f2.frequency.setValueAtTime(2000,a);f2.frequency.linearRampToValueAtTime(2300,a+0.25);f2.frequency.linearRampToValueAtTime(1800,a+d);
  g.gain.setValueAtTime(0.0001,a);g.gain.linearRampToValueAtTime(0.07*v,a+0.16);g.gain.linearRampToValueAtTime(0.045*v,a+d*0.7);g.gain.linearRampToValueAtTime(0.0001,a+d);
  o.connect(f1);o.connect(f2);f1.connect(mix);f2.connect(mix);mix.connect(g);g.connect(this.master);this.sendTo(g,0.2);
  o.start(a);lf.start(a);o.stop(a+d+0.05);lf.stop(a+d+0.05);
  // 3) lamento finale breve ("mm") che scende
  const b=a+d-0.1,o2=c.createOscillator(),g2=c.createGain(),n2=c.createBiquadFilter();o2.type='sine';
  o2.frequency.setValueAtTime(360,b);o2.frequency.exponentialRampToValueAtTime(250,b+0.33);n2.type='lowpass';n2.frequency.value=900;
  g2.gain.setValueAtTime(0.0001,b);g2.gain.linearRampToValueAtTime(0.03*v,b+0.07);g2.gain.linearRampToValueAtTime(0.0001,b+0.36);
  o2.connect(n2);n2.connect(g2);g2.connect(this.master);this.sendTo(g2,0.15);o2.start(b);o2.stop(b+0.4);
  setTimeout(()=>this.env(this.wb,0,'bandpass',1200,0.02*v,0.4,0.9,0.1,600),1500);
 },
 // trascinare una cassa: sfregamento a scatti più un fondo sordo
 drag(v){v=v||1;const r=0.9+Math.random()*0.2;this.creak(380*r,260*r,0.05*v,0.34,0.08);this.env(this.bb,0,'lowpass',240,0.07*v,0.36,0,0.1);this.env(this.wb,0,'bandpass',1100*r,0.012*v,0.3,0.7,0.05,600)},
 surf(){return SURF[this.ambCh]||'stone'},
 vib(p){try{if(navigator.vibrate&&this.on!==undefined)navigator.vibrate(p)}catch(e){}},
 beat(k){this.vib(10+16*k);const v=0.35+0.4*k;this.tone(64,34,v,0.22);setTimeout(()=>this.tone(54,30,v*0.7,0.2),150-60*k)},
 boom(v){this.vib(Math.round(30+50*(v||1)));if(!this.ctx)return;this.env(this.bb,0,'lowpass',200,0.7*v,0.8,0,0.35);this.tone(52,28,0.5*v,0.7,'sine',0.3)},
 // passi: cambiano con la superficie e variano un poco a ogni passo
 step(){if(this.inW>0.05){this.wade();return}const s=this.surf(),r=0.85+Math.random()*0.3,v=0.8+Math.random()*0.4,tn=(...a)=>{if(!this.lite)this.tone(...a)};
  if(s==='wood'){tn(150*r,85*r,0.045*v,0.09,'sine',0.18);this.env(this.wb,0,'bandpass',520*r,0.03*v,0.06,1.2,0.18)}
  else if(s==='metal'){this.env(this.wb,0,'bandpass',1700*r,0.03*v,0.09,4,0.3);tn(620*r,600*r,0.008*v,0.25,'sine',0.4)}
  else if(s==='wet'){this.splash(0.55*v,r)}
  else if(s==='grass'){this.env(this.wb,0,'bandpass',2800*r,0.02*v,0.11,0.5,0.1);tn(90*r,60*r,0.02*v,0.07,'sine',0.1)}
  else{this.env(this.wb,0,'bandpass',900*r,0.035*v,0.055,1.2,0.22);tn(110*r,70*r,0.03*v,0.06,'sine',0.2)}},
 jump(){this.env(this.wb,0,'bandpass',380+Math.random()*120,0.04,0.1,1)},
 // stoffa che si muove (cappotto, coperta): rumore ovattato a fruscio
 cloth(v){v=v||1;this.env(this.wb,0,'bandpass',1200+Math.random()*500,0.022*v,0.35,0.5,0.15,600);this.env(this.wb,0,'highpass',3500,0.008*v,0.2,0,0.1)},
 // corpo che si appoggia a terra
 thud(v){v=v||1;this.env(this.bb,0,'lowpass',200,0.14*v,0.18,0,0.2);if(!this.lite)this.tone(80,48,0.06*v,0.14,'sine',0.15)},
 // acqua: sciacquio (rumore che sale di tono) + gocce che sciolgono. v = intensità, r = variazione
 splash(v,r){r=r||1;this.env(this.wb,0,'bandpass',500*r,0.05*v,0.16,0.9,0.3,1300*r);this.env(this.wb,0,'highpass',3000,0.014*v,0.07,0,0.25);
  if(!this.lite){const n=1+(Math.random()*2|0);for(let i=0;i<n;i++)setTimeout(()=>{const f=700+Math.random()*900;this.tone(f,f*1.7,0.016*v,0.07,'sine',0.5)},30+Math.random()*110)}},
 // camminare nell'acqua: sciabordio basso e lento
 wade(){const r=0.85+Math.random()*0.3,d=Math.min(1,this.inW*1.4);this.env(this.wb,0,'bandpass',330*r,0.05+0.04*d,0.22+0.1*d,0.7,0.35,700*r);this.env(this.bb,0,'lowpass',260,0.05*d,0.2,0,0.3);
  if(Math.random()<0.5&&!this.lite){const f=500+Math.random()*500;this.tone(f,f*1.8,0.012,0.08,'sine',0.5)}},
 // bracciata: uno sciacquio più ampio con una piccola onda in uscita
 swim(){const r=0.9+Math.random()*0.2;this.env(this.wb,0,'bandpass',420*r,0.075,0.34,0.7,0.4,1100*r);this.env(this.bb,0,'lowpass',300,0.08,0.3,0,0.3);this.env(this.wb,0,'highpass',2800,0.015,0.12,0,0.3);
  if(!this.lite)for(let i=0;i<2;i++)setTimeout(()=>{const f=600+Math.random()*800;this.tone(f,f*1.8,0.014,0.07,'sine',0.5)},80+i*90+Math.random()*60)},
 // tuffo o uscita dall'acqua
 plunge(v){v=v||1;this.env(this.wb,0,'bandpass',700,0.14*v,0.4,0.6,0.4,250);this.env(this.bb,0,'lowpass',240,0.2*v,0.35,0,0.35);this.env(this.wb,0,'highpass',2500,0.03*v,0.2,0,0.3)},
 // blocco che cede: schiocco secco del legno/pietra che si spezza, poi frammenti che cadono
 snap(){const r=0.9+Math.random()*0.2;
  this.env(this.wb,0,'bandpass',2600*r,0.16,0.035,2.5,0.25);this.tone(1100*r,300,0.06,0.04,'square',0.15);
  setTimeout(()=>{this.env(this.wb,0,'bandpass',1900*r,0.13,0.03,3,0.25);this.tone(780*r,240,0.04,0.035,'square',0.15)},70+Math.random()*50);
  setTimeout(()=>{this.env(this.wb,0,'bandpass',3200*r,0.08,0.02,3,0.2)},170+Math.random()*60)},
 // pezzi che cadono e rotolano dopo il crollo del blocco
 debris(){for(let i=0;i<5;i++)setTimeout(()=>{this.env(this.wb,0,'bandpass',900+Math.random()*1800,0.03+Math.random()*0.03,0.035,3,0.2)},i*(35+Math.random()*45));
  this.env(this.bb,0,'lowpass',280,0.12,0.25,0,0.3)},
 land(){if(this.inW>0.05){this.plunge(0.7);return}const s=this.surf(),r=0.9+Math.random()*0.2;if(!this.lite)this.tone(75*r,42,0.16,0.18,'sine',0.25);
  if(s==='metal')this.env(this.wb,0,'bandpass',1500,0.06,0.18,3,0.4);
  else if(s==='wet')this.splash(1.4,0.9);
  else if(s==='grass')this.env(this.wb,0,'bandpass',2200,0.04,0.14,0.5,0.1);
  else this.env(this.bb,0,'lowpass',320,0.12,0.14,0,0.2)},
 click(){this.env(this.wb,0,'bandpass',1400,0.05,0.05,2.5,0.3);this.tone(220,130,0.08,0.09,'sine',0.25)},
 chime(){this.vib(14);this.tone(523,520,0.05,1.4,'sine',0.45);setTimeout(()=>this.tone(784,780,0.04,1.8,'sine',0.45),180)},
 rumble(){this.env(this.bb,0,'lowpass',130,0.4,1.2,0,0.3)},
 crack(){this.env(this.wb,0,'highpass',1500,0.2,0.25,0,0.35);this.env(this.wb,0,'bandpass',700,0.12,0.18,1,0.35);this.tone(200,50,0.2,0.3,'sine',0.3)},
 collapse(){this.vib([70,50,140]);this.env(this.bb,0,'lowpass',260,0.5,1.6,0,0.35);this.tone(90,24,0.4,1.5,'sine',0.35)},
 clock(v){this.env(this.wb,0,'bandpass',3000,0.05*v,0.03,3,0.1);this.tone(1700,1500,0.015*v,0.03,'sine',0.1)},
 rewind(){this.tone(1100,90,0.09,0.6,'sawtooth',0.2);this.env(this.wb,0,'bandpass',900,0.12,0.5,0.8,0.2)},
 ping(){this.tone(1320,1318,0.025,0.25,'sine',0.4);setTimeout(()=>this.tone(1760,1758,0.02,0.35,'sine',0.4),110)},
 /* Musica della schermata iniziale: un carillon in la minore, lento, con un basso morbido.
    È lo stesso motivo della melodia finale, ma in minore: alla fine del gioco torna in maggiore. */
 music(on){
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime;
  if(!this.mus){this.mus=c.createGain();this.mus.gain.value=0;this.mus.connect(this.master);const e=c.createGain();e.gain.value=0.5;this.mus.connect(e);e.connect(this.echo);this.musOn=false}
  if(on===this.musOn)return;this.musOn=on;
  this.mus.gain.cancelScheduledValues(t);this.mus.gain.setTargetAtTime(on?1:0,t,on?0.8:0.5);
  if(on){this.ag1.gain.setTargetAtTime(0,t,0.4);this.ag2.gain.setTargetAtTime(0,t,0.4);this.dg.gain.setTargetAtTime(0.015,t,0.6);
   if(!this.musTimer){this.musNext=t+0.2;this.musStep=0;this.musTimer=setInterval(()=>this.musSched(),100)}}
  else{clearInterval(this.musTimer);this.musTimer=null}
 },
 musSched(){
  const c=this.ctx;if(!c)return;const SPB=0.52;
  // 4 battute per accordo-ciclo: la min, fa, do, mi  (8 note per battuta = crome)
  const BASS=[110,87.31,130.81,82.41],
   MEL=[[440,523.25,659.25,523.25,440,523.25,659.25,783.99],[440,523.25,698.46,523.25,440,523.25,698.46,659.25],
        [392,523.25,659.25,523.25,587.33,659.25,587.33,523.25],[415.3,493.88,659.25,493.88,415.3,493.88,587.33,493.88]];
  while(this.musNext<c.currentTime+0.4){
   const st=this.musStep,bar=Math.floor(st/8)%4,n=st%8,at=this.musNext,round=Math.floor(st/32);
   if(n===0)this.mnote(BASS[bar],at,SPB*7.5,0.05,'sine');
   // ogni tanto qualche nota manca: un carillon che si ferma un attimo
   const skip=(round%2===1)&&(n===3||n===7)&&bar!==3;
   if(!skip)this.mnote(MEL[bar][n]*(round%4===3&&n%2===0?2:1),at,SPB*2.6,n%2?0.018:0.026,'triangle');
   this.musNext+=SPB/2*(n===7&&bar===3?1.6:1);this.musStep++;
  }
 },
 mnote(f,at,dur,vol,type){const c=this.ctx,o=c.createOscillator();o.type=type;o.frequency.value=f;
  const g=c.createGain();g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(vol,at+0.01);g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(g);g.connect(this.mus);o.start(at);o.stop(at+dur+0.05)},
 /* ===== Musica dei capitoli =====
    Pad caldo che respira, basso, qualche nota di carillon. Ogni capitolo ha tonalità e carattere suoi.
    Con la tensione il suono si scurisce e compare un grappolo dissonante; respirando il pad si apre. */
 CM:{
  1:{root:33,scale:[0,3,5,7,10],prog:[[0,7]],bpm:52,dens:0,fm:3.5,vol:1.15,limbo:true},
  2:{root:50,scale:[0,1,3,5,7,8,10],prog:[[0,3,7],[1,5,8],[0,3,7],[-2,2,5]],bpm:50,dens:0.16,fm:2,vol:1},
  3:{root:52,scale:[0,2,3,5,7,9,10],prog:[[0,3,7],[5,9,12],[0,3,7],[-2,2,5]],bpm:56,dens:0.3,fm:3.5,vol:1,motif:true},
  4:{root:55,scale:[0,2,3,5,7,8,10],prog:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],bpm:68,dens:0.28,fm:2,vol:1},
  5:{root:49,scale:[0,2,3,5,7,8,10],prog:[[0,3,7],[-4,0,3],[-2,2,5],[3,7,10]],bpm:54,dens:0.3,fm:3.5,vol:1,echo:true},
  6:{root:41,scale:[0,2,3,5,7,8,10],prog:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],bpm:46,dens:0.08,fm:2,vol:1.1,low:true},
  7:{root:50,scale:[0,2,4,6,7,9,11],prog:[[0,4,7],[-3,2,6],[-5,-1,4],[-7,-3,0]],bpm:46,dens:0.2,fm:3.5,vol:1},
  8:{root:48,scale:[0,2,4,5,7,9,11],prog:[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0]],bpm:60,dens:0.38,fm:3.5,vol:1.05}
 },
 mf(n){return 440*Math.pow(2,(n-69)/12)},
 chapMusic(id){
  if(id>=1&&id<=7)id=0;   // musica solo nell'ultimo capitolo
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime;
  if(!this.mb){
   this.mb=c.createGain();this.mb.gain.value=0;this.mb.connect(this.master);
   const e=c.createGain();e.gain.value=0.6;this.mb.connect(e);e.connect(this.echo);
   this.padLP=c.createBiquadFilter();this.padLP.type='lowpass';this.padLP.frequency.value=900;this.padLP.Q.value=0.3;
   this.padG=c.createGain();this.padG.gain.value=1;this.padLP.connect(this.padG);this.padG.connect(this.mb);
   // basso: seno puro, sotto il pad
   this.subO=c.createOscillator();this.subO.type='sine';this.subO.frequency.value=55;this.subG=c.createGain();this.subG.gain.value=0.02;this.subO.connect(this.subG);this.subG.connect(this.mb);this.subO.start();
   // grappolo dissonante (due note a distanza di semitono), compare solo con la tensione
   const cl=c.createBiquadFilter();cl.type='lowpass';cl.frequency.value=700;this.clG=c.createGain();this.clG.gain.value=0;cl.connect(this.clG);this.clG.connect(this.mb);
   this.clO=[0,1].map(()=>{const o=c.createOscillator();o.type='triangle';o.frequency.value=220;o.connect(cl);o.start();return o});
   this.cm=null;this.cmTimer=null;
  }
  if(!id){this.mb.gain.cancelScheduledValues(t);this.mb.gain.setTargetAtTime(0,t,0.7);this.cmOn=false;if(this.cmTimer){clearInterval(this.cmTimer);this.cmTimer=null}return}
  const cfg=this.CM[id];if(!cfg)return;
  this.cm={id,cfg,step:0,next:t+0.8,pi:5,chord:-1,hist:[]};this.cmOn=true;
  this.mb.gain.cancelScheduledValues(t);this.mb.gain.setTargetAtTime(1.25*cfg.vol,t,2.2);
  if(!this.cmTimer)this.cmTimer=setInterval(()=>this.cmSched(),100);
 },
 cmPad(f,at,dur,vol,pan){
  const c=this.ctx,det=this.lite?[0]:[-7,7];
  det.forEach((d,i)=>{const o=c.createOscillator();o.type=this.lite?'triangle':'sawtooth';o.frequency.value=f;o.detune.value=d;
   const g=c.createGain();g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(vol,at+2.4);g.gain.setValueAtTime(vol,at+dur);g.gain.linearRampToValueAtTime(0.0001,at+dur+3.2);
   let out=g;if(c.createStereoPanner&&!this.lite){const p=c.createStereoPanner();p.pan.value=pan*(i?1:-1)*0.6;g.connect(p);out=p}
   o.connect(g);out.connect(this.padLP);o.start(at);o.stop(at+dur+3.4)});
  const o2=c.createOscillator();o2.type='sine';o2.frequency.value=f/2;const g2=c.createGain();g2.gain.setValueAtTime(0.0001,at);g2.gain.linearRampToValueAtTime(vol*1.4,at+2.8);g2.gain.setValueAtTime(vol*1.4,at+dur);g2.gain.linearRampToValueAtTime(0.0001,at+dur+3.2);
  o2.connect(g2);g2.connect(this.padLP);o2.start(at);o2.stop(at+dur+3.4);
 },
 cmPluck(f,at,vol,fm,dur){
  const c=this.ctx,o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain();
  o.type='sine';o.frequency.value=f;m.type='sine';m.frequency.value=f*fm;
  mg.gain.setValueAtTime(f*0.9,at);mg.gain.exponentialRampToValueAtTime(f*0.04,at+0.5);
  m.connect(mg);mg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(vol,at+0.006);g.gain.exponentialRampToValueAtTime(0.0001,at+dur);
  o.connect(g);g.connect(this.mb);o.start(at);m.start(at);o.stop(at+dur+0.05);m.stop(at+dur+0.05);
 },
 limboSched(c,cm,cfg,k){
  const now=c.currentTime;
  // bordone: due voci scure (fondamentale e quinta) che salgono e scendono lentamente, mai una melodia
  if(cm.ld==null||now>cm.ld-6){
   const at=Math.max(now+0.2,cm.ld||now+0.2),dur=16+Math.random()*6,R=cfg.root,fl=[R,R+7,R+(Math.random()<0.4?1:12)];
   if(this.on)fl.forEach((n,i)=>{const f=this.mf(n),v=[0.05,0.026,0.012][i];
    [['sine',1],['triangle',2.003]].forEach(([ty,mul],j)=>{const o=c.createOscillator();o.type=ty;o.frequency.value=f*(j?1:1);o.detune.value=(Math.random()-.5)*10;
     const g=c.createGain();g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(v*(j?0.35:1),at+6);g.gain.setValueAtTime(v*(j?0.35:1),at+dur-2);g.gain.linearRampToValueAtTime(0.0001,at+dur+7);
     o.connect(g);g.connect(this.padLP);o.start(at);o.stop(at+dur+7.2)})});
   this.subO.frequency.setTargetAtTime(this.mf(R-12),at,1.5);
   cm.ld=at+dur;
  }
  // rintocchi metallici lontani, rari e fuori tempo, con molto riverbero
  if(cm.lc==null)cm.lc=now+7+Math.random()*6;
  if(now>cm.lc-0.5){
   const at=Math.max(now+0.1,cm.lc);
   if(this.on&&k<0.85){const f=this.mf(cfg.root+24+[0,3,7,10,12,15][Math.random()*6|0]),r=2.76,o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),g=c.createGain(),lp=c.createBiquadFilter();
    lp.type='lowpass';lp.frequency.value=1100;o.type='sine';o.frequency.value=f;m.type='sine';m.frequency.value=f*r;mg.gain.setValueAtTime(f*0.7,at);mg.gain.exponentialRampToValueAtTime(f*0.02,at+1.2);m.connect(mg);mg.connect(o.frequency);
    const v=0.011*(0.6+Math.random()*0.6);g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(v,at+0.01);g.gain.exponentialRampToValueAtTime(0.0001,at+6);
    o.connect(lp);lp.connect(g);g.connect(this.mb);o.start(at);m.start(at);o.stop(at+6.1);m.stop(at+6.1)}
   cm.lc=at+(11+Math.random()*16)*(1-0.5*k);
  }
  // colpo sordo e lontano, come un macchinario nel buio
  if(cm.lt==null)cm.lt=now+16+Math.random()*10;
  if(now>cm.lt-0.5){
   const at=Math.max(now+0.1,cm.lt);
   if(this.on&&k<0.9){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(58,at);o.frequency.exponentialRampToValueAtTime(30,at+1.4);g.gain.setValueAtTime(0.0001,at);g.gain.linearRampToValueAtTime(0.07,at+0.03);g.gain.exponentialRampToValueAtTime(0.0001,at+2.2);o.connect(g);g.connect(this.mb);o.start(at);o.stop(at+2.3)}
   cm.lt=at+22+Math.random()*20;
  }
 },
 cmSched(){
  const c=this.ctx,cm=this.cm;if(!c||!cm||!this.cmOn)return;const cfg=cm.cfg;
  if(cfg.limbo){this.limboSched(c,cm,cfg,(typeof G!=='undefined'&&G)?G.k:0);return}
  const spb=60/cfg.bpm,gg=(typeof G!=='undefined'&&G)?G:null,k=gg?gg.k:0,br=gg&&gg.guided;
  while(cm.next<c.currentTime+0.6){
   const at=cm.next,st=cm.step;
   if(st%16===0){
    const ci=Math.floor(st/16)%cfg.prog.length,ch=cfg.prog[ci],R=cfg.root,dur=spb*8;
    if(this.on){
     ch.forEach((n,i)=>{this.cmPad(this.mf(R+n+12),at,dur,0.012,i-1);if(!cfg.low)this.cmPad(this.mf(R+n+24),at+0.15*i,dur,0.005,1-i)});
     if(cfg.low)ch.forEach((n,i)=>this.cmPad(this.mf(R+n),at,dur,0.02,i-1));
    }
    this.subO.frequency.setTargetAtTime(this.mf(R+ch[0]-12),at,0.4);
    this.clO[0].frequency.setTargetAtTime(this.mf(R+ch[0]+7+12),at,0.5);this.clO[1].frequency.setTargetAtTime(this.mf(R+ch[0]+8+12),at,0.5);
    cm.chord=ci;
    if(cfg.motif)cm.motif=[];
   }
   // note di carillon: radi, più rade con la tensione, un po' più aperte quando respiri
   if(this.on&&k<0.8){
    const beat=st%2===0,p=cfg.dens*(beat?1:0.35)*(1-0.85*k)*(br?1.5:1);
    if(Math.random()<p){
     const pool=[];for(let o=12;o<=36;o+=12)for(const d of cfg.scale)pool.push(cfg.root+o+d);
     let n;
     if(cfg.motif&&cm.motif.length>=4&&st%16>=8){n=cm.motif[(st/2|0)%cm.motif.length]}
     else{cm.pi=clamp(cm.pi+((Math.random()*5|0)-2),Math.floor(pool.length*0.25),Math.floor(pool.length*0.85));
      if(st%16===0&&Math.random()<0.6){const ct=cfg.root+cfg.prog[cm.chord][Math.random()*3|0]+24;cm.pi=pool.reduce((b,v,i)=>Math.abs(v-ct)<Math.abs(pool[b]-ct)?i:b,0)}
      n=pool[cm.pi];if(cfg.motif&&cm.motif.length<4)cm.motif.push(n)}
     const v=(br?0.05:0.036)*(0.7+Math.random()*0.5);
     this.cmPluck(this.mf(n),at,v,cfg.fm,2.6);
     if(cfg.echo){this.cmPluck(this.mf(n),at+spb*0.75,v*0.5,cfg.fm,2.0);this.cmPluck(this.mf(n),at+spb*1.5,v*0.25,cfg.fm,1.6)}
    }
   }
   cm.next+=spb/2;cm.step++;
  }
 },
 // chiamata a ogni frame dal gioco: il mix segue tensione e respiro
 cmTick(g,t){
  if(!this.cmOn||!this.padLP)return;const k=g.k;
  this.padLP.frequency.setTargetAtTime((900+500*(1-k))*(g.guided?1.35:1)*(1-0.35*k*k),t,0.5);
  this.padG.gain.setTargetAtTime(1-0.35*k,t,0.6);
  this.subG.gain.setTargetAtTime(0.02+0.05*k,t,0.5);
  this.clG.gain.setTargetAtTime(0.045*sstep(0.45,1,k),t,0.6);
 },
 // nota morbida, con riverbero e, se serve, un filtro che la rende lontana e ovattata
 note(f,vol,dur,type,echo,f1,lp){
  if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime;
  const o=c.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur*0.5);
  const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(0.06,dur*0.2));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  if(lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);l.connect(g)}else o.connect(g);
  g.connect(this.master);if(echo){const e=c.createGain();e.gain.value=echo;g.connect(e);e.connect(this.echo)}o.start(t);o.stop(t+dur+0.05);
 },
 pad(fs,vol,dur){if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime;
  for(const f of fs)for(const d of[-1.5,1.5]){const o=c.createOscillator();o.type='triangle';o.frequency.value=f;o.detune.value=d*4;
   const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*0.35);g.gain.linearRampToValueAtTime(0.0001,t+dur);
   const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;o.connect(lp);lp.connect(g);g.connect(this.master);o.start(t);o.stop(t+dur+0.05)}},
 // un suono ogni tanto: ogni evento ha il suo intervallo casuale
 every(key,t,a,b,fn){const n=this.evT[key];if(n==null){this.evT[key]=t+a+Math.random()*(b-a);return}if(t>=n){this.evT[key]=t+a+Math.random()*(b-a);fn()}},
 amb(g,t){
  const id=g.def.id,end=g.state==='ending';
  if(this.ambCh!==id){this.ambCh=id;this.evT={};this.inW=0;const A=AMB[id]||AMB[1];
   this.af1.type=A[0][0];this.af1.frequency.setTargetAtTime(A[0][1],t,0.5);this.af1.Q.value=A[0][2];
   this.af2.type=A[1][0];this.af2.frequency.setTargetAtTime(A[1][1],t,0.5);this.af2.Q.value=A[1][2];this.ambV=[A[0][3],A[1][3]];
   this.revOut.gain.setTargetAtTime(this.lite?0:(REV[id]||0.5),t,1.2)}
  let v1=this.ambV[0],v2=this.ambV[1];
  if(id===2){v1*=0.45+0.9*Math.abs(Math.sin(t*5.3)*Math.sin(t*2.1+1))}   // mormorio della folla
  else if(id===6){v1*=0.5+0.5*Math.sin(t*0.35)}                            // vento tra le sbarre
  else if(id===7){const sw=0.5-0.5*Math.cos(t*0.75);v1*=0.25+sw;v2*=0.4+0.8*sw} // onde
  else v1*=0.72+0.28*Math.sin(t*0.23+1)*Math.sin(t*0.11);                  // raffiche lente
  if(id!==7)v2*=0.8+0.2*Math.sin(t*0.09+2);
  const fade=end?Math.max(0,1-g.endT/6):1;
  const am=id===7?0.3:0;this.ag1.gain.setTargetAtTime(v1*fade*am,t,0.08);this.ag2.gain.setTargetAtTime(v2*fade*am,t,0.3);
  if(end){this.dg.gain.setTargetAtTime(0.01*fade,t,0.5);return}
  if(g.state!=='play')return;
  const S=this;
  // pochi suoni, naturali e lontani; il resto è silenzio
  if(id===2){S.every('whisper',t,4,10,()=>{const f=2600+Math.random()*1800;S.env(S.wb,0,'bandpass',f,0.05,0.28,1.6,0.55,f*0.8);setTimeout(()=>S.env(S.wb,0,'bandpass',f*0.9,0.035,0.22,1.6,0.55,f*0.7),260)});
   S.every('door',t,25,50,()=>{S.tone(95,55,0.1,0.5,'sine',0.7);S.env(S.bb,0,'lowpass',220,0.15,0.4,0,0.7)})}
  if(id===3){S.every('tick',t,0.98,1.02,()=>{S.tk=!S.tk;S.env(S.wb,0,'bandpass',S.tk?3200:2600,0.035,0.035,3,0.12);S.tone(S.tk?520:430,S.tk?480:400,0.012,0.05,'sine',0.15)});
   S.every('creak',t,20,45,()=>S.creak(260,170,0.35,1.2+Math.random()*0.8,0.45))}
  if(id===4)S.every('bell',t,18,32,()=>S.bell(196,0.03,5,2200));
  if(id===5)S.every('drip',t,1.2,4.5,()=>S.drip());
  if(id===6){S.every('creak',t,10,22,()=>S.creak(380+Math.random()*120,260,0.3,1.4,0.5));
   S.every('clink',t,7,16,()=>S.clink())}
  if(id===7)S.every('horn',t,26,50,()=>S.note(98,0.05,4,'sawtooth',0.5,92,380));
  if(id===8){S.every('bird',t,2.5,7,()=>{const b=2400+Math.random()*900;S.note(b,0.015,0.09,'sine',0.4,b*1.35);setTimeout(()=>S.note(b*1.1,0.012,0.08,'sine',0.4,b*1.4),120)});
   S.every('pad',t,7,9,()=>S.pad([[220,277.2,329.6],[196,246.9,293.7],[174.6,220,261.6]][Math.floor(Math.random()*3)],0.006,7))}
 }
};

/* ===== Campioni audio opzionali =====
   Metti i file in audio/ (mp3 o ogg). Per ogni suono: nome.mp3, e facoltativamente nome_1.mp3 ... nome_4.mp3 come varianti (ne parte una a caso).
   Se un file manca, resta il suono sintetizzato di prima. Cambi qui il volume (v) o l'intonazione casuale (j). */
const SAMPLES={
 step_stone:{v:0.07,j:0.08},step_wood:{v:0.07,j:0.08},step_metal:{v:0.06,j:0.08},step_wet:{v:0.07,j:0.1},step_grass:{v:0.06,j:0.08},
 jump:{v:0.055,j:0.06},land:{v:0.088,j:0.06},cloth:{v:0.05,j:0.1},thud:{v:0.121,j:0.06},
 splash:{v:0.088,j:0.1},wade:{v:0.061,j:0.1},swim:{v:0.061,j:0.08},plunge:{v:0.165,j:0.05},
 snap:{v:0.138,j:0.05},debris:{v:0.138,j:0.06},click:{v:0.083,j:0.03},chime:{v:0.066,j:0},
 boom:{v:0.275,j:0.04},crack:{v:0.165,j:0.05},collapse:{v:0.275,j:0.03},rumble:{v:0.193,j:0.03},
 creak:{v:0.11,j:0.1},drip:{v:0.066,j:0.12},clink:{v:0.055,j:0.1},clock:{v:0.044,j:0.02},
 rewind:{v:0.11,j:0},ping:{v:0.055,j:0},glass:{v:0.193,j:0.05},beat:{v:0.193,j:0},
 keys:{v:0.066,j:0.08}
};
/* Suoni: di default il sintetizzatore originale. I file in audio/ (registrazioni vere) si attivano mettendo USE_SAMPLES a true. */
const USE_SAMPLES=false;
{const buf={};let loading=false;
 const tryLoad=async(name)=>{try{const r=await fetch('audio/'+name+'.mp3');if(!r.ok)return false;const ab=await r.arrayBuffer();const d=await Snd.ctx.decodeAudioData(ab);(buf[name]=buf[name]||[]).push(d);return true}catch(e){return false}};
 Snd.loadSamples=async function(){if(!USE_SAMPLES||loading||!this.ctx||location.protocol==='file:')return;loading=true;
  const names=Object.keys(SAMPLES);let k=0;const worker=async()=>{while(k<names.length){const n=names[k++];if(!(await tryLoad(n)))continue;let ok=true;for(let i=1;i<=4&&ok;i++)ok=await tryLoad(n+'_'+i)}};
  await Promise.all([worker(),worker(),worker(),worker()])};
 Snd.sample=function(name,mul,rate){const b=buf[name];if(!b||!b.length||!this.ctx||!this.on)return false;const c=this.ctx,d=SAMPLES[name]||{v:0.6,j:0},s=c.createBufferSource();
  s.buffer=b[Math.floor(Math.random()*b.length)];s.playbackRate.value=(rate||1)*(1+(Math.random()*2-1)*d.j);
  const g=c.createGain();g.gain.value=d.v*(mul==null?1:mul);s.connect(g);g.connect(this.master);this.sendTo(g,0.1);s.start();return true};
 Snd.glass=Snd.glass||function(){this.crack()};Snd.keys=function(){if(!this.sample('keys'))this.clink()};
 const wrap=(m,key,mul)=>{const o=Snd[m];if(!o)return;Snd[m]=function(...a){if(this.sample(typeof key==='function'?key(this,a):key,mul?mul(a):1))return;return o.apply(this,a)}};
 for(const m of['glass','jump','cloth','thud','splash','wade','swim','plunge','snap','debris','click','chime','boom','crack','collapse','rumble','creak','drip','clink','clock','rewind','ping','glass','beat'])
  wrap(m,m,(m==='boom'||m==='cloth'||m==='thud'||m==='splash')?(a=>a[0]==null?1:Math.min(1.3,0.4+0.8*a[0])):null);
 {const o=Snd.land;Snd.land=function(...a){if(this.inW<=0.05&&this.sample('land'))return;return o.apply(this,a)}}
 {const o=Snd.step;Snd.step=function(...a){if(this.inW<=0.05&&this.sample('step_'+this.surf()))return;return o.apply(this,a)}}
 const oi=Snd.init;Snd.init=function(){oi.call(this);if(this.ctx)this.loadSamples()};
}
// carattere sonoro dei capitoli: [tipo filtro, frequenza, Q, volume] per il rumore chiaro e per quello profondo
const AMB={1:[['lowpass',650,0.7,0.022],['lowpass',120,0.7,0.07]],2:[['bandpass',520,1.4,0.05],['lowpass',150,0.7,0.03]],
 3:[['lowpass',300,0.7,0.006],['lowpass',70,4,0.05]],4:[['bandpass',2400,0.8,0.006],['lowpass',160,0.7,0.06]],
 5:[['bandpass',300,0.6,0.014],['lowpass',90,0.7,0.04]],6:[['bandpass',900,0.6,0.03],['lowpass',110,0.7,0.035]],
 7:[['lowpass',1300,0.5,0.05],['lowpass',380,0.5,0.1]],8:[['lowpass',520,0.5,0.012],['lowpass',100,0.7,0.015]]};


/* Capitolo III · Rimando: testi */
const T3={
 'Rimando':['Put Off','Remise','Aufschub'],
 'procrastinazione':['procrastination','procrastination','Aufschieben'],
 'hai smesso di rimandare. almeno questa volta.':['you stopped putting things off. at least this once.','tu as cessé de remettre à plus tard. cette fois au moins.','du hast aufgehört, es aufzuschieben. wenigstens dieses Mal.'],
 'il prossimo treno parte domani.':['the next train leaves tomorrow.','le prochain train part demain.','der nächste Zug fährt morgen.'],
 'premi la piastra. poi aspetta: il ponte arriva da solo.':['press the plate. then wait: the bridge comes on its own.','appuie sur la plaque. puis attends : le pont arrive tout seul.','tritt auf die Platte. dann warte: die Brücke kommt von allein.'],
 'ogni ponte dura poco.':['every bridge lasts only a while.','chaque pont ne dure pas longtemps.','jede Brücke hält nur kurz.'],
 'i gradini compaiono uno alla volta. sali.':['the steps appear one at a time. climb.','les marches apparaissent une à une. monte.','die Stufen erscheinen nacheinander. steig hinauf.'],
 'non svegliarli.':['don\'t wake them.','ne les réveille pas.','weck sie nicht auf.'],
 'qualcuno ti aspetta.':['someone is waiting for you.','quelqu\'un t\'attend.','jemand wartet auf dich.'],
 'PARTENZE':['DEPARTURES','DÉPARTS','ABFAHRT'],'DOMANI':['TOMORROW','DEMAIN','MORGEN'],'ORA':['NOW','MAINTENANT','JETZT'],
 'domani parte.':['it leaves tomorrow.','il part demain.','er fährt morgen.'],
 'lo dicevo anch\u2019io.':['i used to say that too.','je disais ça aussi.','das habe ich auch immer gesagt.'],
 'corri.':['run.','cours.','lauf.'],
 'sei tu. tra molti domani.':['it\'s you. many tomorrows from now.','c\'est toi. après bien des demains.','das bist du. viele Morgen später.'],
 'aspetta ancora il momento giusto.':['still waiting for the right moment.','il attend encore le bon moment.','wartet noch immer auf den richtigen Moment.']};
for(const k in T3){TR.en[k]=T3[k][0];TR.fr[k]=T3[k][1];TR.de[k]=T3[k][2]}

/* ===== Registro capitoli e meccaniche (punti di estensione) ===== */
const CHAPTERS=[],MECH={};
const registerChapter=d=>{CHAPTERS[d.id-1]=d};
const registerMechanic=(n,impl)=>{MECH[n]=impl};
const SLOTS=[
 ['Rumore','sovraccarico sensoriale'],['Sguardi','giudizio'],['Rimando','procrastinazione'],['Scadenza','urgenza'],
 ['Eco','ruminazione'],['Gabbia','evitamento'],['Marea','panico'],['Respiro','accettazione']];

/* ===== Livello a tile (builder a mini-DSL) ===== */
class Level{
 constructor(w,h){this.w=w;this.h=h;this.g=new Uint8Array(w*h)}
 solid(x,y,w,h,v=1){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&i<this.w&&j>=0&&j<this.h)this.g[j*this.w+i]=v;return this}
 clear(x,y,w,h){return this.solid(x,y,w,h,0)}
 floor(a,b,top=12){return this.solid(a,top,b-a,this.h-top)}
 ceil(a,b,bot){return this.solid(a,0,b-a,bot)}
 at(i,j){if(i<0||i>=this.w||j<0)return 1;if(j>=this.h)return 0;return this.g[j*this.w+i]}
}

// livello piu' profondo: sotto il pavimento c'e' roccia piena, poi si scava con clear(); L.wells = zone dove si puo' scendere
function deepen(o,H){const L0=o.L,L=new Level(L0.w,H);L.g.set(L0.g);for(let j=L0.h;j<H;j++)for(let i=0;i<L.w;i++)L.g[j*L.w+i]=L0.g[(L0.h-1)*L0.w+i];L.wells=[];o.L=L;return L}
const inWell=(L,x,m)=>!!(L.wells&&L.wells.some(w=>x>=w.x0*T-(m||0)&&x<=w.x1*T+(m||0)));
/* ===== Input: touch (pointer events), mouse, tastiera ===== */
const Input={
 keys:{},ptrs:new Map(),press:false,act:false,
 axis(){let a=0;if(this.keys.ArrowLeft||this.keys.KeyA)a-=1;if(this.keys.ArrowRight||this.keys.KeyD)a+=1;if(a)return a;
  for(const p of this.ptrs.values())if(p.role==='move')a=p.ax;return a},
 breath(){if(this.keys.ArrowDown||this.keys.KeyS||this.keys.ShiftLeft||this.keys.KeyB)return true;
  const n=performance.now();for(const p of this.ptrs.values())if(p.role==='move'&&p.ax===0&&n-p.lm>350)return true;return false},
 up(){const k=this.keys;if(k.ArrowUp||k.KeyW||k.Space)return true;for(const p of this.ptrs.values())if(p.role==='act')return true;return false},
 down(){const k=this.keys;if(k.ArrowDown||k.KeyS)return true;for(const p of this.ptrs.values())if(p.role==='move'&&p.ax===0)return true;return false},
 clear(){this.ptrs.clear();this.keys={};this.press=false;this.act=false}
};

/* ===== Stato di gioco ===== */
let G=null;
const TILE={x:0,y:0,w:T,h:T},DR={x:0,y:0,w:0,h:0};
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

function forSolids(e,cb){
 const L=G.L,x0=Math.floor(e.x/T),x1=Math.floor((e.x+e.w-0.001)/T),y0=Math.floor(e.y/T),y1=Math.floor((e.y+e.h-0.001)/T);
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(L.at(i,j)){TILE.x=i*T;TILE.y=j*T;cb(TILE)}
 for(const d of G.doors){const h=d.h*T*(1-d.open);if(h>0.5){DR.x=d.x*T;DR.y=d.y*T;DR.w=d.w*T;DR.h=h;if(ov(e,DR))cb(DR)}}
 for(const b of G.boxes)if(b!==e&&ov(e,b))cb(b);
 for(const l of G.lifts)if(ov(e,l))cb(l);
 for(const r of G.xs)if(r!==e&&ov(e,r))cb(r);
}
function moveX(e,dx,push){
 if(dx===0)return;e.x+=dx;
 forSolids(e,r=>{
  if(!ov(e,r))return;
  // in piedi sopra una cassa o un ascensore che si muove di un soffio: resta sopra, non farti espellere di lato
  if((r.isBox||r.ax!==undefined)&&e.vy>=0&&e.y+e.h-r.y>0&&e.y+e.h-r.y<=3.5){e.y=r.y-e.h;e.on=true;return}
  if(push&&r.isBox&&!r.fixed){const bx=r.x;moveX(r,dx,false);if(r.x!==bx)e.pushing=true;if(!ov(e,r))return}
  if(dx>0)e.x=r.x-e.w;else e.x=r.x+r.w;e.hitX=true;
 });
}
function moveY(e,dy){
 e.y+=dy;e.on=false;
 forSolids(e,r=>{if(!ov(e,r))return;if(dy>0){e.y=r.y-e.h;e.vy=0;e.on=true}else if(dy<0){e.y=r.y+r.h;e.vy=0}});
}
function solidAt(px,py){
 if(G.L.at(Math.floor(px/T),Math.floor(py/T)))return true;
 for(const d of G.doors){const h=d.h*T*(1-d.open);if(h>0.5&&px>=d.x*T&&px<=(d.x+d.w)*T&&py>=d.y*T&&py<=d.y*T+h)return true}
 for(const b of G.boxes)if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h)return true;
 for(const l of G.lifts)if(px>=l.x&&px<=l.x+l.w&&py>=l.y&&py<=l.y+l.h)return true;
 for(const r of G.xs)if(px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h)return true;
 return false;
}
function los(x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,n=Math.ceil(Math.hypot(dx,dy)/4);
 for(let i=1;i<n;i++)if(solidAt(x0+dx*i/n,y0+dy*i/n))return false;return true}
function castRay(x,y,a,max){const c=Math.cos(a),s=Math.sin(a);let d=0;while(d<max){d+=4;if(solidAt(x+c*d,y+s*d))return d-4}return max}

/* ===== Costruzione di un capitolo ===== */
function newGame(def,b){
 const g={def,L:b.L,ch:def.id,time:0,T:0,k:0,state:'play',stT:0,fade:1,iris:1,fadeW:0,pulse:0,hp:0,bph:0,bt:0,guided:false,
  still:0,shelter:0,light:0,noiseLvl:0,breathAmp:0,expo:0,shake:0,camX:0,camY:0,cpIdx:0,nearLever:null,cpSnap:null,fx:[],death:null,domT:-99,domName:'',an:{run:0,sw:0,swv:0,hd:0,hdv:0,br:0,push:0,land:0,air:0,lad:0},ba:0};
 g.P={mode:'normal',noGrab:0,ht:0,ct:0,top:0,hx0:0,hy0:0,hx1:0,hy1:0,x:0,y:0,w:12,h:23,vx:0,vy:0,on:false,face:1,walk:0,lx:0,coy:0,buf:0,snT:2,stumble:0,stepN:0,pushing:false,hitX:false};
 g.cps=b.cps.map(c=>({x:c.x,y:c.y,lit:false}));
 g.boxes=(b.boxes||[]).map(o=>({isBox:true,fixed:!!o.fix,x:o.x*T+0.5,y:(o.y+1)*T-23,ox:o.x*T+0.5,oy:(o.y+1)*T-23,w:23,h:23,vx:0,vy:0,on:false}));
 g.levers=(b.levers||[]).map(o=>({id:o.id,x:o.x*T+12,y:o.y*T,on:!!o.on,timer:o.timer||0,t:0}));
 g.keys=(b.keys||[]).map(o=>({x:o.x*T+12,y:o.y*T-16,g:o.g||'A',got:false,ph:hash(o.x)*6}));
 g.gbal=CHAPTERS[def.id]?{x:(b.exit.x-4)*T+12,y:b.exit.y*T,got:false}:null;
 g.plates=(b.plates||[]).map(o=>({id:o.id,x:o.x*T,y:o.y*T-4,w:o.w*T,h:4,on:false}));
 g.doors=(b.doors||[]).map(o=>({id:o.id,x:o.x,y:o.y,w:o.w,h:o.h,levers:o.levers||[],plates:o.plates||[],latch:!!o.latch,all:!!o.all,inv:!!o.inv,keys:o.keys||null,mon:!!o.mon,twin:!!o.twin,open:o.inv?1:0,latched:false,rew:false,want:false}));
 g.lifts=(b.lifts||[]).map(o=>{const l={id:o.id,isLift:true,ax:o.x*T,ay:o.y*T,bx:(o.tx!=null?o.tx:o.x)*T,by:(o.ty!=null?o.ty:o.y)*T,w:(o.w||2)*T,h:8,p:0,dir:1,wait:0,sp:o.speed||40,
  levers:o.levers||[],plates:o.plates||[],loop:!!o.loop,inv:!!o.inv,boat:!!o.boat};l.x=l.ax;l.y=l.ay;l.len=Math.max(1,Math.hypot(l.bx-l.ax,l.by-l.ay));return l});
 g.xs=[];g.xe=[];g.sayT=-99;g.sayMsg='';g.bal=makeBalloons(def.id);g.endT=0;g.endGlow=0;
 g.hints=(b.hints||[]).map(h=>({x:h.x,t:h.t,done:!!h.late}));
 // colori: ogni porta/ascensore ha un colore, le sue leve e piastre lo condividono
 const PAL=['#e8c98f','#86b7e0','#e0897a','#93cf8b','#c79be0','#e0d36e'];let ci=0;
 for(const o of [...g.doors,...g.lifts]){if(!o.levers.length&&!o.plates.length)continue;o.col=PAL[ci++%PAL.length];
  for(const id of o.levers){const l=g.levers.find(v=>v.id===id);if(l&&!l.col)l.col=o.col}
  for(const id of o.plates){const p=g.plates.find(v=>v.id===id);if(p&&!p.col)p.col=o.col}}
 g.lamps=(b.lamps||[]).map(o=>({x:o.x*T+12,y:o.y*T,cp:false}));
 g.cps.forEach((c,i)=>g.lamps.push({x:c.x*T+12,y:c.y*T,cp:true,i}));
 g.exit=b.exit;g.mech=[];g.boatDef=b.boat||null;g.boatDone=false;g.boatT=0;
 for(const n in (b.mech||{}))if(MECH[n])g.mech.push({impl:MECH[n],name:n,s:MECH[n].init(g,b.mech[n])});
 if(MECH.story)g.mech.push({impl:MECH.story,name:'story',s:MECH.story.init(g,{id:def.id})});
 if(CRIT[def.id]&&MECH.critter)g.mech.push({impl:MECH.critter,name:'critter',s:MECH.critter.init(g,CRIT[def.id])});
 g.par=makePar(def.theme.far,b.L.w*T);g.par.forEach(ly=>{if(ly.cv){if(def.id===8){const c=document.createElement('canvas');c.width=ly.cv.width;c.height=ly.cv.height;c.getContext('2d').drawImage(ly.cv,0,0);ly.cv0=c}ly.cv=limboLayer(ly.cv,ly.par)}});
 return g;
}
function snapshot(){return JSON.stringify({b:G.boxes.map(b=>[b.x,b.y]),d:G.doors.map(d=>[d.open,d.latched?1:0,d.rew?1:0]),l:G.levers.map(l=>l.on?1:0),f:G.lifts.map(l=>[l.p,l.dir]),k:G.keys.map(k=>k.got?1:0)})}
function restore(str){
 if(!str)return;let o;try{o=JSON.parse(str)}catch(e){return}
 o.b.forEach((v,i)=>{if(G.boxes[i]){G.boxes[i].x=v[0];G.boxes[i].y=v[1];G.boxes[i].vy=0}});
 o.d.forEach((v,i)=>{const d=G.doors[i];if(d){d.open=v[0];d.latched=!!v[1];d.rew=!!v[2]}});
 o.l.forEach((v,i)=>{if(G.levers[i]){G.levers[i].on=!!v;G.levers[i].t=0}});
 (o.k||[]).forEach((v,i)=>{if(G.keys[i])G.keys[i].got=!!v});
 (o.f||[]).forEach((v,i)=>{const l=G.lifts[i];if(l){l.p=v[0];l.dir=v[1];l.x=lerp(l.ax,l.bx,l.p);l.y=lerp(l.ay,l.by,l.p)}});
}
function say(t){if(G){G.sayMsg=L(t);G.sayT=G.time}}
// testo nel mondo: va a capo e resta dentro lo schermo
function worldText(g,txt,x,y,al){
 ctx.font='italic 500 12.5px "Cormorant Garamond",Georgia,serif';ctx.textAlign='center';if('letterSpacing' in ctx)ctx.letterSpacing='0.6px';
 const maxW=Math.min(180,W/sc-24),words=txt.split(' '),lines=[];let cur='';
 for(const w of words){const t2=cur?cur+' '+w:w;if(ctx.measureText(t2).width>maxW&&cur){lines.push(cur);cur=w}else cur=t2}if(cur)lines.push(cur);
 let mw=0;for(const l of lines)mw=Math.max(mw,ctx.measureText(l).width);
 const cx=clamp(x,g.camX+mw/2+10,g.camX+W/sc-mw/2-10),y0=y-(lines.length-1)*14;
 ctx.save();ctx.fillStyle=`rgba(212,219,220,${0.9*al})`;
 // niente contorno: solo un'ombra morbida e scura, come nebbia attorno alle lettere
 ctx.shadowColor=`rgba(0,0,0,${0.95*al})`;ctx.shadowBlur=9;lines.forEach((l,i)=>ctx.fillText(l,cx,y0+i*14));
 ctx.shadowBlur=3;lines.forEach((l,i)=>ctx.fillText(l,cx,y0+i*14));
 ctx.restore();if('letterSpacing' in ctx)ctx.letterSpacing='0px';ctx.textAlign='left';
}
function liftStep(g,l,dt){
 if(l.loop){if(l.wait>0)l.wait-=dt;else{l.p+=l.dir*l.sp*dt/l.len;if(l.p>=1){l.p=1;l.dir=-1;l.wait=0.9}else if(l.p<=0){l.p=0;l.dir=1;l.wait=0.9}}}
 else{let pw=l.levers.some(id=>g.levers.find(v=>v.id===id&&v.on))||l.plates.some(id=>g.plates.find(p=>p.id===id&&p.on));if(l.inv)pw=!pw;
  const st=l.sp*dt/l.len;l.p+=clamp((pw?1:0)-l.p,-st,st)}
 const nx=lerp(l.ax,l.bx,l.p),ny=lerp(l.ay,l.by,l.p),dx=nx-l.x,dy=ny-l.y;if(!dx&&!dy)return;
 const all=[g.P,...g.boxes],riders=all.filter(e=>!(e===g.P&&g.P.mode!=='normal')&&Math.abs(e.y+e.h-l.y)<2.5&&e.x+e.w>l.x+0.5&&e.x<l.x+l.w-0.5);
 l.x=nx;l.y=ny;
 for(const e of riders){e.y=l.y-e.h;if(dx){moveX(e,dx,false);e.hitX=false}}
 for(const e of all)if(!riders.includes(e)&&ov(e,l)){if(dy<0&&e.y+e.h<l.y+l.h+4){e.y=l.y-e.h;e.vy=Math.min(e.vy,0)}else if(dx)moveX(e,dx,false)}
}
function placeAt(i){const c=G.cps[i],P=G.P;for(const m of G.mech)if(m.name==='drop')for(const d of m.s.list){d.st='armed';d.tm=0}
 P.x=c.x*T+6;P.y=c.y*T-P.h-0.01;P.vx=P.vy=0;P.on=false;resetBalloons(G)}
/* ===== Palloncini neri =====
   Il bagaglio emotivo: paure, sensi di colpa, pensieri che lo seguono ovunque.
   Legati alla sua mano, si gonfiano e tremano quando l'ansia sale. Nel finale li lascia andare. */
// Un mazzo unico e rigido: i palloncini hanno posti fissi nel grappolo, il grappolo si muove tutto insieme,
// appeso a un solo filo che va dalla mano al nodo.
const SLOTS_B=[[0,-17],[-9,-21],[9,-22],[-3,-30],[7,-31],[-13,-31],[15,-32],[2,-39]];
const KNOT_L=24;
function newBalloon(i){return{i,x:0,y:0,vx:0,vy:0,r:6.4+((i*3)%3)*0.35,ph:i*1.7,free:false,tone:0,arr:1,sx:0,sy:0,len:46+(i%4)*7+Math.floor(i/4)*4}}
function makeBalloons(n){const a=[];for(let i=0;i<n;i++)a.push(newBalloon(i));return a}
function pickBalloon(g){const gb=g.gbal;if(!gb||gb.got)return;gb.got=true;const b=newBalloon(g.bal.length);b.arr=0;b.sx=gb.x+Math.sin(g.time*1.1)*4;b.sy=gb.y-40;g.bal.push(b);Snd.tone(150,110,0.12,1.4);say('un peso in più.')}
function resetBalloons(g){const P=g.P;g.knot={x:P.x+6,y:P.y+11-30,vx:0,vy:0,ang:0,va:0};g.bal.forEach((b,i)=>{b.free=false;b.tone=0;b.arr=1;b.x=P.x+6+(((i%2)?1:-1)*(3+i*1.4));b.y=P.y+11-b.len*0.85;b.vx=b.vy=0})}
function slotPos(g,b){const K=g.knot,sc2=1+0.15*g.k,o=SLOTS_B[b.i%8],c=Math.cos(K.ang),s2=Math.sin(K.ang),
  bob=Math.sin(g.time*1.6+b.ph)*0.6;return[K.x+(o[0]*c-o[1]*s2)*sc2,K.y+(o[0]*s2+o[1]*c)*sc2+bob]}
function balloonsStep(g,dt){
 const P=g.P,ax=P.x+6+P.face*1.5,ay=P.y+13;if(!g.knot)resetBalloons(g);
 const K=g.knot,held=g.bal.filter(b=>!b.free);
 // se il personaggio viene spostato di colpo (scene, scale, barca, checkpoint) i palloncini lo raggiungono subito
 if(g.blx!=null&&Math.hypot(P.x-g.blx,P.y-g.bly)>36&&g.state!=='ending'&&!g.bal.some(b=>b.free))resetBalloons(g);
 const pvx=g.blx!=null&&dt>0?clamp((P.x-g.blx)/dt,-260,260):0;g.blx=P.x;g.bly=P.y;
 // ogni palloncino ha il suo filo: sale per galleggiamento, il filo lo trattiene alla mano
 for(const b of held){
  if(b.arr<1){b.arr=Math.min(1,b.arr+dt/1.6);const e=sstep(0,1,b.arr);b.x=lerp(b.sx,ax+Math.sin(b.ph)*4,e);b.y=lerp(b.sy,ay-b.len*0.8,e);b.vx=b.vy=0;continue}
  b.vy+=-120*dt;b.vx+=(Math.sin(g.time*1.3+b.ph)*9-pvx*0.012+(pvx-b.vx)*1.8)*dt;
  if(g.k>0.6)b.vx+=(Math.random()-.5)*60*(g.k-0.6)*dt;
  const dr=1-2.6*dt;b.vx*=dr;b.vy*=dr;
  b.x+=b.vx*dt;b.y+=b.vy*dt;
 }
 // i palloncini non si compenetrano
 for(let a=0;a<held.length;a++)for(let c=a+1;c<held.length;c++){const p=held[a],q=held[c];if(p.arr<1||q.arr<1)continue;
  const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||0.01,m=(p.r+q.r)*1.12;
  if(d<m){const k=(m-d)/d*0.5;p.x-=dx*k;p.y-=dy*k;q.x+=dx*k;q.y+=dy*k}}
 for(const b of held){
  if(b.arr<1)continue;
  const dx=b.x-ax,dy=b.y-ay,d=Math.hypot(dx,dy)||1,hy=b.r*1.18;
  if(d+hy>b.len){const L2=b.len-hy,nx=dx/d,ny=dy/d;b.x=ax+nx*L2;b.y=ay+ny*L2;const vn=b.vx*nx+b.vy*ny;if(vn>0){b.vx-=vn*nx*1.1;b.vy-=vn*ny*1.1}}
  const top=b.y-hy,ti=Math.floor(b.x/T),tj=Math.floor(top/T);if(g.L.at(ti,tj)){b.y+=(tj+1)*T-top;b.vy=Math.max(0,b.vy)}
 }
 if(held.length){let cx=0,cy=0;for(const b of held){cx+=b.x;cy+=b.y}K.x=cx/held.length;K.y=cy/held.length}else{K.x=ax;K.y=ay-20}
 for(const b of g.bal){
  if(b.free){b.vy=Math.max(-34,b.vy-22*dt);b.vx+=Math.sin(g.time*1.3+b.ph)*10*dt;b.vx*=1-0.4*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.tone=Math.min(1,b.tone+dt*0.9)}
 }
}
function drawBalloon(x,y,r,tone,rim,hx,hy,t,ph){
 // filo
 if(hx!=null){ctx.strokeStyle=tone>0.5?`rgba(240,230,210,${0.5*(1-tone)+0.15})`:'rgba(10,10,10,0.75)';ctx.lineWidth=0.55;ctx.beginPath();ctx.moveTo(hx,hy);
  ctx.quadraticCurveTo((hx+x)/2+Math.sin(t*1.7+ph)*3,(hy+y)/2+4,x,y+r*1.18+1.5);ctx.stroke()}
 const c0=[10,9,9],c1=[255,241,214],c=c0.map((v,i)=>Math.round(lerp(v,c1[i],tone)));
 if(tone>0.3){ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(x,y,0,x,y,r*3);gl.addColorStop(0,`rgba(255,226,180,${0.3*tone})`);gl.addColorStop(1,'rgba(255,226,180,0)');ctx.fillStyle=gl;ctx.fillRect(x-r*3,y-r*3,r*6,r*6);ctx.restore()}
 ctx.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`;ctx.beginPath();ctx.ellipse(x,y,r,r*1.18,0,0,6.2832);ctx.fill();
 ctx.fillStyle=tone>0.5?'rgba(255,255,255,0.5)':'rgba(255,255,255,0.13)';ctx.beginPath();ctx.ellipse(x-r*0.38,y-r*0.45,r*0.22,r*0.36,-0.5,0,6.2832);ctx.fill();
 if(rim){ctx.strokeStyle=rim;ctx.lineWidth=0.5;ctx.beginPath();ctx.ellipse(x,y,r,r*1.18,0,-1.2,0.5);ctx.stroke()}
}
function drawBalloons(g){
 const P=g.P,D=g.death,ax=P.x+6+P.face*1.5,ay=P.y+13,K=g.knot;if(!K)return;
 let base=0;if(g.def.id===8){const lm=g.mech.find(m=>m.name==='lantern');if(lm)base=lm.s.a.filter(l=>l.lit).length/lm.s.a.length*0.28}
 const held=g.bal.filter(b=>!b.free),inHand=!(D&&D.hide),sc2=1+0.15*g.k;
 // palloncini liberi (finale)
 for(const b of g.bal)if(b.free)drawBalloon(b.x,b.y,b.r,b.tone,'rgba(210,222,228,0.2)',null,null,g.time,b.ph);
 if(!held.length)return;
 // un filo per palloncino, dalla mano
 ctx.strokeStyle='rgba(10,10,10,0.8)';ctx.lineWidth=0.55;ctx.beginPath();
 for(const b of held){const bx=b.x,by=b.y+b.r*1.18*sc2-0.5;
  if(inHand){const d=Math.hypot(bx-ax,by-ay),slack=Math.max(0,b.len-d);ctx.moveTo(ax,ay);ctx.quadraticCurveTo((ax+bx)/2+Math.sin(g.time*1.6+b.ph)*(0.6+slack*0.08),(ay+by)/2+slack*0.35,bx,by)}
  else{ctx.moveTo(bx,by);ctx.lineTo(bx+Math.sin(g.time+b.ph)*3,by+16)}}
 ctx.stroke();
 const order=[...held].sort((a,b)=>a.y-b.y);
 for(const b of order)drawBalloon(b.x,b.y,b.r*sc2,base,'rgba(210,222,228,0.22)',null,null,g.time,b.ph);
}
function startChapter(i,resume,bridge){
 const def=CHAPTERS[i];if(!def)return;Snd.init();Snd.music(false);Snd.chapMusic(def.id);Input.clear();
 G=newGame(def,def.build());G.initSnap=snapshot();G.cpSnap=G.initSnap;
 let ci=0;if(resume&&Store.d.cp[def.id]){ci=Math.min(Store.d.cp[def.id],G.cps.length-1);G.cpSnap=Store.d.snap[def.id]||G.initSnap;restore(G.cpSnap)}
 G.cpIdx=ci;for(let j=0;j<=ci;j++)G.cps[j].lit=true;
 placeAt(ci);G.hints.forEach(h=>{if(h.x*T<G.P.x)h.done=true});G.T=resume&&ci?25:0;camera(0,true);
 Store.d.last=i;Store.save();closeMenu();
 if(i===0&&ci===0){startCine(G,'risveglio')}else if(bridge&&ci===0){G.fadeW=1;startCine(G,'ingresso')}else{showCard(ROMAN[i],def.name);hideTut()}
}
// tutorial dei controlli: all'inizio del capitolo I, sparisce al primo comando o dopo qualche secondo
let tutT=0;
function showTut(){const el=$('tut');el.classList.toggle('isTouch',!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches));
 el.classList.remove('out');el.classList.add('on');clearTimeout(tutT);tutT=setTimeout(hideTut,7000)}
// piccolo tutorial del respiro: compare una sola volta nel capitolo I, appena la paura sale
let tbOn=false,tbT=0;
function tutBreathStep(g,dt){
 if(Store.d&&Store.d.tb)return;const el=$('tutb');
 if(g.ch!==1){if(tbOn){tbOn=false;el.classList.remove('on','out')}return}
 if(!tbOn){if(g.state==='play'&&g.T>14&&!$('tut').classList.contains('on')){tbOn=true;tbT=0;el.classList.toggle('isTouch',!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches));el.classList.remove('out');el.classList.add('on')}return}
 tbT+=dt;
 if(g.state!=='play'){tbOn=false;el.classList.remove('on','out');return}
 if(g.guided&&g.bt>2.5||tbT>16){tbOn=false;Store.d.tb=true;Store.save();el.classList.add('out');setTimeout(()=>el.classList.remove('on','out'),1000)}
}
function hideTut(){const el=$('tut');if(!el.classList.contains('on'))return;el.classList.add('out');clearTimeout(tutT);setTimeout(()=>el.classList.remove('on','out'),900)}
function showCard(n,t){const c=$('card');c.classList.remove('end');const h='<small>'+L('Capitolo')+' '+n+'</small>'+L(t);c.innerHTML=h;c.classList.add('on');const ref=c.innerHTML;setTimeout(()=>{if(c.innerHTML===ref)c.classList.remove('on')},3200)}

/* ===== Azioni ===== */
function toggleLever(l){l.on=!l.on;if(l.timer)l.t=l.on?l.timer:0;G.T=Math.max(0,G.T-5);G.pullT=0.95;G.pullK=0;G.pullL=l;G.P.face=l.x>=G.P.x+6?1:-1}
// frammenti raccolti di un gruppo (anche le lanterne che ne valgono uno)
function gotKeys(g,grp){let n=g.keys.filter(k=>k.g===grp&&k.got).length;for(const m of g.mech)if(m.name==='lantern')n+=m.s.a.filter(l=>l.lit&&l.key===grp).length;return n}
function doPress(){
 const P=G.P;if(G.state==='cine'){if(G.cineT>1.2)G.cineT=Math.max(G.cineT,CINE[G.cine].len-0.3);return}if(G.state==='exit'){if(G.stT>4&&G.stT<11){G.stT=11;G.iv=G.iv||{};G.iv.a=G.iv.b=G.iv.c=1;$('card').classList.remove('on')}return}if(G.state==='ending'){if(G.endT>2&&G.endT<22.5+(G.letD||0)){G.endT=22.5+(G.letD||0);G.skipped=true}return}if(G.state!=='play')return;
 if(P.mode==='hang'){P.mode='climb';P.ct=0;P.hx0=P.x;P.hy0=P.y;Snd.jump();return}
 if(P.mode==='climb')return;
 if(G.nearLever&&P.on&&Math.abs(P.vx)<20&&Input.axis()===0){toggleLever(G.nearLever);return}
 P.buf=0.12;
}
const DUR={panic:2.0,noise:1.8,gaze:1.9,fall:1.5,crush:1.7};
function deathType(){const g=G;if(g.time-g.domT<1.5){if(g.domName==='noise')return'noise';if(g.domName==='eyes')return'gaze'}return'panic'}
function collapse(type,opts){
 const g=G;if(g.state!=='play')return;type=type||deathType();
 g.state='collapse';g.stT=0;g.death=Object.assign({type,t:0,done:false,spin:0,hide:false},opts||{});g.P.mode='normal';g.guided=false;
 if(type==='fall')g.T=clamp(g.T+10,30,70);
 Snd.collapse();
}
function respawn(t){
 restore(G.cpSnap);placeAt(G.cpIdx);const P=G.P;P.mode='normal';P.buf=0;P.noGrab=0;
 // aiuto: dopo 2 cadute nello stesso tratto, i suggerimenti fino al prossimo checkpoint si ripetono
 G.deaths=(G.deaths||0)+1;G.segT=0;
 if(G.deaths>=2){const nx=G.cps[G.cpIdx+1]?G.cps[G.cpIdx+1].x*T:Infinity;for(const h of G.hints)if(h.x*T>P.x&&h.x*T<nx)h.done=false}
 G.T=t;G.state='play';G.still=0;G.fade=1;G.iris=1;G.death=null;G.fx.length=0;G.an.land=0;G.an.air=0;camera(0,true);
}
function tryGrab(ax,txo){
 const P=G.P,L=G.L;if(P.on||P.noGrab>0||P.vy<-170)return;
 const dir=ax>0?1:-1,tx=txo!=null?txo:(dir>0?Math.floor((P.x+P.w+0.6)/T):Math.floor((P.x-0.6)/T));
 for(let r=Math.floor((P.y-14)/T);r<=Math.floor((P.y+20)/T);r++){
  if(r<2)continue;
  if(L.at(tx,r)&&!L.at(tx,r-1)&&!L.at(tx,r-2)){
   const top=r*T;if(top<P.y-17||top>P.y+21)continue;
   P.mode='hang';P.face=dir;P.ht=0;P.top=top;P.vx=P.vy=0;P.lx=dir>0?tx*T:(tx+1)*T;
   P.x=dir>0?tx*T-P.w-0.1:(tx+1)*T+0.1;P.y=top+7;
   P.hx1=dir>0?tx*T+2:tx*T+T-P.w-2;P.hy1=top-P.h-0.01;Snd.land();return;
  }
 }
}
function playerStep(dt,nerv){
 const g=G,P=g.P;P.noGrab=Math.max(0,P.noGrab-dt);
 if(g.lock){P.buf=0;Input.press=false;Input.act=false}
 const ax=g.lock?0:Input.axis();
 if(P.mode==='normal'&&!g.lock&&P.noGrab<=0&&g.ladders){
  const cxp=P.x+6,fy=P.y+P.h,up=Input.up(),dn=Input.down();
  for(const l of g.ladders){const atTop=P.on&&Math.abs(fy-l.top*T)<3;if(Math.abs(cxp-l.cx)>(dn&&atTop?19:13))continue;
   if((up&&!atTop&&fy>l.top*T+3&&P.y<l.bot*T)||(dn&&atTop)||(dn&&!P.on&&P.vy>=0&&fy>l.top*T+3&&fy<l.bot*T-6)){P.mode='ladder';P.ld=l;P.lt=0;P.lph=0;P.on=false;P.vx=P.vy=0;P.buf=0;P.face=l.dir;break}}
 }
 if(P.mode==='normal'){
  g.guided=!g.lock&&Input.breath()&&P.on&&ax===0;
  if(g.guided)g.bt+=dt;else g.bt=0;
  P.snT-=dt;if(P.snT<0){P.snT=lerp(4,1.2,nerv)+Math.random()*2;if(nerv>0.25&&ax)P.stumble=0.16}
  P.stumble=Math.max(0,P.stumble-dt);
  const crawl=P.on&&(solidAt(P.x+2,P.y-3)||solidAt(P.x+P.w-2,P.y-3)||(ax!==0&&solidAt(P.x+6+ax*13,P.y-3)));P.cr=(P.cr||0)+((crawl?1:0)-(P.cr||0))*Math.min(1,dt*9);
  P.cdT=(P.cdT||0)-dt;if(P.cr>0.7&&P.on&&Math.abs(P.vx)>20&&P.cdT<=0){P.cdT=0.26;dust(P,1)}
  const tgt=ax*SPEED*(P.stumble>0?0.35:1)*(1+nerv*0.1*Math.sin(g.time*23))*(P.pushing?0.55*(0.2+0.8*sstep(0.2,2.0,g.pushDur||0)):1)*(1-0.22*P.cr);
  const acc=(ax?(P.on?1300:950):(P.on?1700:200))*(1-0.45*nerv);   // anche in aria si ripartisce senza ritardo
  P.vx+=clamp(tgt-P.vx,-acc*dt,acc*dt);
  if(ax)P.face=ax>0?1:-1;
  P.walk+=Math.abs(P.vx)*dt*0.11;
  const sn=Math.floor(P.walk/Math.PI);
  if(P.on&&sn!==P.stepN&&Math.abs(P.vx)>20){Snd.step();if(Math.abs(P.vx)>70)dust(P,1)}P.stepN=sn;
  if(P.on)P.coy=0.1;else P.coy-=dt;P.buf-=dt;
  if(P.cr>0.5)P.buf=0;
  if(P.buf>0&&P.coy>0){P.vy=-JUMP*(1-0.05*nerv*Math.random());P.buf=0;P.coy=0;P.on=false;Snd.jump()}
  P.vy=Math.min(P.vy+GRAV*dt,640);
  P.pushing=false;moveX(P,P.vx*dt,true);
  g.pushDur=P.pushing?(g.pushDur||0)+dt:Math.max(0,(g.pushDur||0)-dt*4);
  if(P.pushing){g.pushT=(g.pushT||0)+dt;const ef=1-sstep(0.2,2.0,g.pushDur||0);g.effT=(g.effT||0)-dt;if(ef>0.2&&g.effT<=0){g.effT=0.75+0.25*(1-ef);}if(ef>0.25&&Math.random()<dt*7){fxAdd('mote',P.x+6+P.face*-2,P.y+3,-P.face*(6+Math.random()*8),-6-Math.random()*8,0.7,1.2)}if(g.pushT>0.24){g.pushT=0;dust(P,1+(ef>0.4?1:0));Snd.drag(0.7+0.5*ef);g.jolt=Math.max(g.jolt||0,0.35)}}else g.pushT=0.2;
  const hit=P.hitX;if(P.hitX){P.vx=0;P.hitX=false}
  const was=P.on,vb=P.vy;moveY(P,P.vy*dt);
  if(P.on&&!was&&vb>260){g.an.land=clamp(vb/600,0.25,1);Snd.land();dust(P,3+(vb/150|0));if(vb>570)g.T+=6}
  if(!P.on&&hit&&ax!==0)tryGrab(ax);
  else if(!P.on&&P.mode==='normal'&&P.vy>-170){ // presa d'aiuto: girato verso un muro, anche senza tenere la direzione
   for(const d of[1.5,5,9]){const wx=P.face>0?Math.floor((P.x+P.w+d)/T):Math.floor((P.x-d)/T),wj=Math.floor((P.y+12)/T);
    if(G.L.at(wx,wj)||G.L.at(wx,wj-1)){tryGrab(P.face,wx);break}}}
 }else if(P.mode==='ladder'){
  g.guided=false;const ld=P.ld;P.vx=0;P.lt+=dt;
  P.x+=(ld.cx-6-P.x)*Math.min(1,dt*18);
  const up=Input.up(),dn=Input.down();
  if(ax!==0&&P.lt>0.12){
   if(P.y+P.h<=ld.top*T+30&&ax===ld.dir){P.y=ld.top*T-P.h;P.x=ld.dir>0?(ld.x+1)*T+2:ld.x*T-14;P.mode='normal';P.on=true;P.vy=0;P.vx=ax*SPEED*0.55;P.face=ax;P.coy=0.1;P.noGrab=0.4;dust(P,2)}   // in cima: un passo verso la piattaforma e sei sopra
   else{P.mode='normal';P.noGrab=0.35;P.vx=ax*SPEED*0.7;P.face=ax>0?1:-1;P.vy=-60;P.on=false}}
  else{
   P.vy=up?-58:dn?70:0;P.on=false;
   if(P.vy!==0){moveY(P,P.vy*dt);P.lph+=Math.abs(P.vy)*dt*0.13;if(Math.floor(P.lph/1.7)!==P.lst){P.lst=Math.floor(P.lph/1.7);Snd.step()}}
   if(P.vy<0&&P.y+P.h<=ld.top*T+1.5){P.y=ld.top*T-P.h;P.x=ld.dir>0?(ld.x+1)*T+2:ld.x*T-14;P.mode='normal';P.on=true;P.vy=0;P.vx=ld.dir*40;P.face=ld.dir;P.coy=0.1;P.noGrab=0.3;dust(P,2)}
   else if(P.vy>0&&P.on){P.mode='normal';P.noGrab=0.3;P.vy=0}
  }
 }else if(P.mode==='hang'){
  g.guided=false;P.vx=P.vy=0;P.ht+=dt;
  if((ax!==0&&Math.sign(ax)!==P.face)||Input.keys.ArrowDown||Input.keys.KeyS){P.mode='normal';P.noGrab=0.35;P.on=false;P.vx=-P.face*20}
 }else{
  g.guided=false;P.ct+=dt/0.62;const c=Math.min(1,P.ct);
  P.x=lerp(P.hx0,P.hx1,sstep(0.45,1,c));
  P.y=c<0.55?lerp(P.hy0,P.hy1-12,sstep(0,1,c/0.55)):lerp(P.hy1-12,P.hy1,sstep(0,1,(c-0.55)/0.45));
  if(c>=1){P.mode='normal';P.on=true;P.vx=P.vy=0;P.coy=0.1;P.noGrab=0.2;dust(P,3)}
 }
 const pc=P.x+6;
 if(P.y>(inWell(g.L,pc)?g.L.h*T+60:12*T+34)){collapse('fall');return}
 for(let i=g.cpIdx+1;i<g.cps.length;i++)if(pc>=g.cps[i].x*T&&P.on){
  g.cpIdx=i;g.cps[i].lit=true;g.deaths=0;g.segT=0;g.cpSnap=snapshot();g.T=Math.max(0,g.T-20);Snd.chime();
  Store.d.cp[g.ch]=i;Store.d.snap[g.ch]=g.cpSnap;Store.save();}
 if(pc>g.exit.x*T-14&&pc<g.exit.x*T+38&&Math.abs(P.y+P.h-g.exit.y*T)<30){if(!CHAPTERS[g.ch])startEnding();else{g.state='exit';g.stT=0;Snd.chime();completeChapter()}}
}
function collapseStep(dt){
 const g=G,P=g.P,D=g.death;D.t+=dt;g.stT+=dt;P.vx*=0.9;
 if(D.type==='fall'){const lim=12*T+66;if(P.y<lim)P.vy=Math.min(P.vy+GRAV*dt,360);else P.vy*=Math.pow(0.03,dt);P.y+=P.vy*dt;D.spin+=dt*5*P.face*(P.y<lim?1:0.3)}
 else{P.vy=Math.min(P.vy+GRAV*dt,640);moveY(P,P.vy*dt)}
 deathFx(g);
 const dur=DUR[D.type];g.fade=D.type==='fall'?clamp((D.t-0.45)/0.85,0,1):clamp((g.stT-(dur-1))/0.9,0,1);
 if(g.stT>=dur)respawn(D.type==='fall'?50:40);
}

function exitStep(g,dt){
 const P=g.P,a=g.stT;P.mode='normal';P.cr=0;g.guided=false;
 const tgt=SPEED*0.5*sstep(0.9,2.4,a)*(1-sstep(11.2,12,a)*0.6);
 P.vx+=clamp(tgt-P.vx,-500*dt,500*dt);P.face=1;
 P.walk+=Math.abs(P.vx)*dt*0.11;const sn=Math.floor(P.walk/Math.PI);
 if(P.on&&sn!==P.stepN&&Math.abs(P.vx)>20)Snd.step();P.stepN=sn;
 P.vy=Math.min(P.vy+GRAV*dt,640);P.pushing=false;moveX(P,P.vx*dt,true);if(P.hitX){P.vx=0;P.hitX=false}moveY(P,P.vy*dt);
 g.T=Math.max(0,g.T-dt*14);
}

/* ===== Simulazione ===== */
function step(dt){
 const g=G,P=g.P;g.time+=dt;if(g.state==='play')Store.d.play=(Store.d.play||0)+dt;
 if(Input.press){Input.press=false;doPress()}
 if(Input.act){Input.act=false;if(g.state==='play'&&P.mode==='normal'&&g.nearLever)toggleLever(g.nearLever)}
 for(const l of g.lifts)liftStep(g,l,dt);
 const nerv=sstep(0.35,1,g.k);
 let light=0,sh=0;const pc=P.x+6,py=P.y+12;
 for(const l of g.lamps){const d=Math.hypot(pc-l.x,py-(l.y-30));light=Math.max(light,sstep(0,1,1-d/110));sh=Math.max(sh,sstep(0,0.45,1-d/68))}
 g.light=light;g.shelter=sh;
 g.nearLever=null;
 if(P.mode==='normal')for(const l of g.levers)if(Math.abs(l.x-pc)<20&&Math.abs(l.y-(P.y+P.h))<30)g.nearLever=l;
 for(const l of g.levers){const ta=(l.on?1:-1),pa=l.a==null?ta:l.a;l.a=pa+(ta-pa)*Math.min(1,dt*(g.pullL===l&&g.pullT>0?(0.95-g.pullT<0.25?0.4:0.95-g.pullT<0.62?2.6:9):9))}
 if(g.pullT>0){g.pullT-=dt;const l=g.pullL;if(l&&g.state==='play'){const tx=l.x-9*P.face;P.x+=clamp(tx-P.x,-50*dt,50*dt);P.vx=0;if(g.pullT<0.33&&!g.pullK){g.pullK=1;Snd.click();g.jolt=Math.max(g.jolt||0,1.2);dust(P,2)}}if(g.pullT<=0)g.pullK=0}
 if(g.state==='play')playerStep(dt,nerv);
 else if(g.state==='collapse')collapseStep(dt);
 else if(g.state==='ending')endingStep(g,dt);
 else if(g.state==='cine')cineStep(g,dt);
 else if(g.state==='exit')exitStep(g,dt);
 else P.vx*=0.9;
 for(const b of g.boxes){b.vy=Math.min(b.vy+GRAV*dt,600);moveY(b,b.vy*dt);if(b.y>g.L.h*T+80){b.x=b.ox;b.y=b.oy;b.vy=0;Snd.land()}}
 const ents=[P,...g.boxes,...g.xe];
 {const cardOn=$('card').classList.contains('on');for(const h of g.hints)if(!h.done&&pc>h.x*T&&g.state==='play'&&!cardOn){h.done=true;say(h.t)}}
 // fermo troppo a lungo nello stesso tratto: ripete l'ultimo suggerimento incontrato
 if(g.state==='play'){g.segT=(g.segT||0)+dt;if(g.segT>75){g.segT=0;let lh=null;for(const h of g.hints)if(h.x*T<=pc&&(!lh||h.x>lh.x))lh=h;if(lh)say(lh.t)}}
 // la barca: il mare aperto non si attraversa a nuoto. Sali sulla barca e parte la traversata.
 {const bd=g.boatDef;if(bd&&!g.boatDone&&g.state==='play'){const l=g.lifts.find(q=>q.boat);
  if(g.cpIdx>=bd.cpi){g.boatDone=true;moveBoat(g)}
  else if(l&&P.on&&P.mode==='normal'&&Math.abs(P.y+P.h-l.y)<3&&pc>l.x+6&&pc<l.x+l.w-6){g.boatT+=dt;if(g.boatT>0.5){g.boatDone=true;startCine(g,'barca')}}else g.boatT=0}}
 if(g.state==='play'){
  for(const k of g.keys)if(!k.got&&Math.abs(pc-k.x)<18&&Math.abs(P.y+12-k.y)<19){k.got=true;Snd.chime();const tot=g.keys.filter(q=>q.g===k.g).length;say(gotKeys(g,k.g)+' / '+tot);
   for(let q=0;q<18;q++){const a=Math.random()*6.28;fxAdd('mote',k.x,k.y,Math.cos(a)*36,Math.sin(a)*36,1,1)}}
  const gb=g.gbal;if(gb&&!gb.got&&Math.abs(pc-gb.x)<14&&Math.abs(P.y+P.h-gb.y)<30)pickBalloon(g);
 }
 for(const l of g.levers)if(l.t>0){const was=Math.ceil(l.t);l.t-=dt;if(l.t<=0){l.t=0;l.on=false;Snd.click()}else if(Math.ceil(l.t)<was)Snd.clock(0.8)}
 for(const p of g.plates)p.on=ents.some(e=>ov(e,{x:p.x,y:p.y-2,w:p.w,h:p.h+4}));
 for(const d of g.doors){
  const st=[...d.levers.map(id=>!!g.levers.find(l=>l.id===id&&l.on)),...d.plates.map(id=>!!g.plates.find(p=>p.id===id&&p.on))];if(d.keys)st.push(gotKeys(g,d.keys.g)>=d.keys.n);if(d.mon){const m=g.mech.find(q=>q.name==='monster');st.push(!!(m&&m.s.dead))}if(d.twin){const m=g.mech.find(q=>q.name==='twin');st.push(!!(m&&m.s.gone))}
  let base=st.length?(d.all?st.every(Boolean):st.some(Boolean)):false;if(d.inv)base=!base;
  if(d.latch&&base)d.latched=true;
  const want=d.latched||base;
  if(want!==d.want){d.want=want;Snd.rumble()}
  if(want)d.open=Math.min(1,d.open+dt);
  else{const full={x:d.x*T,y:d.y*T,w:d.w*T,h:d.h*T};if(!ents.some(e=>ov(e,full)))d.open=Math.max(0,d.open-dt)}
  if(d.open>=0.99&&!d.rew){d.rew=true;g.T=Math.max(0,g.T-22);Snd.chime()}
 }
 let rate=0,expo=0,domR=0;g.noiseLvl=0;g.xs=[];g.xe=[];
 for(const m of g.mech){m.impl.update(g,dt,m.s);const c=m.impl.contrib(g,m.s);rate+=c.rate;expo=Math.max(expo,c.expo);if(c.rate>domR){domR=c.rate;g.domName=m.name}}
 if(domR>2)g.domT=g.time;
 if(g.state==='play'){
  if(Math.abs(P.vx)<12&&!g.guided&&expo>0.05)g.still+=dt;else g.still=Math.max(0,g.still-dt*2);
  rate+=7*sstep(0.8,2.6,g.still)*Math.min(1,expo*3);
  rate-=5.5*g.light;
  if(g.guided)rate-=expo<0.05?((g.bt%10)>4?20:11):2;
  else if(expo<0.05)rate-=0.9;
  g.T=clamp(g.T+rate*dt,0,100);
  if(g.T>=100)collapse();
 }
 g.expo=expo;g.k=g.T/100;
 if(g.state==='exit'){g.stT+=dt;if(g.gbal&&!g.gbal.got)pickBalloon(g);const a=g.stT;
  g.fadeW=0;g.fade=sstep(10.2,12.1,a);
  const iv=g.iv||(g.iv={});
  if(a>=1.4&&!iv.a){iv.a=1;interCard(INTER_A[g.ch]||'',2700)}
  if(a>=4.6&&!iv.b){iv.b=1;interCard(BRIDGE[g.ch]||'',3000)}
  if(a>=7.9&&!iv.c){iv.c=1;interCard("ancora un po'.",2100,true)}
  if(a>=12.2&&!iv.n){iv.n=1;$('card').classList.remove('on');nextChapter(g.ch)}}
 else if(g.state==='play')g.fade=Math.max(0,g.fade-dt*0.7);
 const bpm=lerp(56,150,Math.pow(g.k,1.1));g.hp+=bpm/60*dt;
 if(g.hp>=1){g.hp-=1;g.pulse=1;Snd.beat(g.k)}g.pulse=Math.max(0,g.pulse-dt*4);
 if(g.guided){g.bph=(g.bt%10)/10;const a=g.bph<0.4?Math.sin(g.bph/0.4*Math.PI/2):Math.cos((g.bph-0.4)/0.6*Math.PI/2);g.ba=a;g.breathAmp=a*0.085}
 else{g.bph=(g.bph+(0.28+0.9*g.k)*dt)%1;g.ba=0.5-0.5*Math.cos(g.bph*Math.PI*2);g.breathAmp=g.ba*(0.02+0.07*g.k)}
 if(g.def.id===8){const lm=g.mech.find(m=>m.name==='lantern');const fr=lm?lm.s.a.filter(l=>l.lit).length/lm.s.a.length:0;const tg=fr*0.82;g.colP=(g.colP||0)+clamp(tg-(g.colP||0),-dt*0.3,dt*0.3)}
 g.jolt=Math.max(0,(g.jolt||0)-dt*12);g.shake=g.noiseLvl*2.5+Math.max(0,g.k-0.6)*3+g.jolt;
 animStep(g,dt);fxStep(dt);balloonsStep(g,dt);tutBreathStep(g,dt);
}

/* ===== Cinematica finale =====
   In cima, all'alba: si ferma, respira, apre la mano. I palloncini salgono e diventano luce. */
function cine(html,stay,small){const c=$('card');c.classList.remove('letter');c.style.fontSize=small?'clamp(17px,4.2vw,30px)':'';c.style.lineHeight=small?'1.5':'';c.classList.add('end');c.innerHTML=html;c.classList.add('on');const ref=c.innerHTML;if(!stay)setTimeout(()=>{if(c.innerHTML===ref)c.classList.remove('on')},3400)}
const MEL=[523.25,587.33,659.25,783.99,659.25,880,783.99,1046.5];
function startEnding(){
 const g=G,id=g.ch;g.state='ending';g.endT=0;g.cards=0;Snd.chime();Snd.chapMusic(0);
 Store.d.done[id]=true;Store.d.cp[id]=0;Store.d.snap[id]=null;Store.save();
}
function endingStep(g,dt){
 const P=g.P;g.endT+=dt;const t=g.endT,tx=(g.exit.x+2.5)*T;
 const want=(t<4.5&&P.x<tx)?1:0;P.vx+=clamp(want*46-P.vx,-160*dt,160*dt);P.face=1;
 P.vy=Math.min(P.vy+GRAV*dt,640);moveX(P,P.vx*dt,false);P.hitX=false;moveY(P,P.vy*dt);
 g.T=Math.max(0,g.T-dt*22);
 g.guided=t>4.6&&t<9.4;if(g.guided)g.bt+=dt;else g.bt=0;
 if(t>9){const rel=Math.floor((t-9)/0.45);g.bal.forEach((b,i)=>{if(i<=rel&&!b.free){b.free=true;b.vy=-25;b.vx=(i-(g.bal.length-1)/2)*5;if(!g.skipped)Snd.note(MEL[i%MEL.length],0.05,2.6,'triangle',0.6);
  for(let k=0;k<8;k++)fxAdd('mote',b.x,b.y,(Math.random()-.5)*30,(Math.random()-.5)*30,1.2,0.9)}})}
 g.endGlow=sstep(1,15,t);
 g.chd=g.chd||0;const CH=[[13.2,[261.6,329.6,392]],[15.6,[220,261.6,329.6]],[18,[174.6,220,261.6,349.2]]];
 while(g.chd<CH.length&&t>=CH[g.chd][0]){if(!g.skipped)Snd.pad(CH[g.chd][1],0.012,4.5);g.chd++}
 if(t>=10.5&&!g.letter){g.letter=1;const ns=[];for(let i=1;i<=8;i++)if(Store.d.notes[i])ns.push(L(NOTES[i]));g.notesAll=ns.length===8;g.letD=Math.max(0,ns.length-3)*1.1;if(ns.length){cine('<span class="lh">'+L('caro te,')+'</span>'+ns.map(n=>'<span class="ln">'+n+'</span>').join('')+(ns.length===8?'<span class="lo">'+L('e la voce che ti diceva "ancora un po" era la tua.')+'</span>':''),true,true);$('card').classList.add('letter');$('card').style.fontSize='';$('card').style.lineHeight=''}else g.letter=2}
 const D=g.letD||0;
 if(t>=21+D&&g.letter===1){g.letter=2;$('card').classList.remove('on')}
 const C=[[23.8+D,'Respiro<span>'+L('creato da Jonathan De Boni')+'</span>']];
 while(g.cards<C.length&&t>=C[g.cards][0]){cine(C[g.cards][1],g.cards===C.length-1);Snd.chime();g.cards++}
 if(t>23+D)g.fadeW=clamp((t-23-D)/2.2,0,1);
 if(t>31.5+D&&!g.endDone){g.endDone=true;setTimeout(()=>{if(G&&G.endDone){G=null;const m=Math.round((Store.d.play||0)/60),n=Object.keys(Store.d.notes||{}).filter(k=>Store.d.notes[k]).length;openMenu(L('Tempo di gioco')+': '+(m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min')+'  ·  '+L('biglietti')+': '+n+'/8')}},50)}
}
/* ===== Scene animate =====
   Una scena prende il controllo per qualche secondo: decide la posa del bambino, la paura (T) e i suoni.
   Si salta toccando lo schermo o premendo un tasto. */
// quanto sono chiusi gli occhi del bambino durante il risveglio (0 aperti, 1 chiusi): palpebre che tremano, si aprono a fatica
function wakeEyes(t){
 if(t<2.4)return 1;if(t<2.55)return 0.55;if(t<2.75)return 1;
 if(t<3.2)return lerp(1,0.5,sstep(2.8,3.2,t));if(t<3.55)return lerp(0.5,1,sstep(3.2,3.55,t));
 if(t<4.1)return lerp(1,0.85,sstep(3.6,4.1,t));if(t<4.9)return 0.85;
 if(t<5.5)return lerp(0.85,0.25,sstep(4.9,5.5,t));if(t<5.75)return 0.25;
 if(t<5.9)return lerp(0.25,1,sstep(5.75,5.9,t));if(t<6.05)return 1;
 return lerp(1,0,sstep(6.05,6.3,t))}
const CINE={
 // Capitolo I: si sveglia, si guarda intorno, attacco di panico, poi respira e si calma.
 risveglio:{len:10.9,
  // fase lenta del risveglio (0..OFF), poi la sequenza originale (panico e respiro) spostata di OFF secondi
  step(g,t0,dt){
   const rt=t0;t0=t0<4.9?t0:t0<7.0?4.9:t0-2.1;   // tra 4.9 e 7.0 il tempo del vecchio risveglio si ferma: sbadiglio e stiracchiata
   const OFF=2,t=t0-OFF,cw=g.cw||(g.cw={});
   // palpebre dello spettatore: seguono gli occhi del bambino. Poi la scena si schiarisce piano
   const cl=wakeEyes(t0);g.lid=cl*0.68;
   g.fade=clamp(0.5*(1-sstep(0.4,7.4,t0))*(0.6+0.4*cl),0,1);
   g.haze=0.2*sstep(4.6,5.0,t0)*(1-sstep(5.0,7.6,t0));
   g.T=4;g.guided=false;g.bt=0;
   // suoni del corpo: respiro lento del sonno, stoffa che si muove, un sospiro, la mano sul viso
   const ev=(k,at,fn)=>{if(!cw[k]&&(k[0]==='y'&&k.length===3?rt:t0)>=at){cw[k]=1;fn()}};
   if(t0<3.1){const ph=(t0*0.27)%1;if(ph<0.5&&!cw.in||ph>=0.5&&cw.in){cw.in=ph<0.5;if(Snd.ctx&&Snd.on)Snd.gust(cw.in?240:300,cw.in?520:200,0.022,cw.in?1.3:1.8,0.6,0.1)}}
   ev('yw1',5.1,()=>{if(rt>=5.1)Snd.yawn(1)});ev('yw3',6.6,()=>Snd.cloth(0.8));
   ev('r1',2.7,()=>Snd.cloth(0.5));ev('r2',3.3,()=>Snd.cloth(0.7));ev('sigh',3.9,()=>Snd.gust(520,180,0.04,1.3,0.7,0.1));
   ev('rub',4.3,()=>{Snd.cloth(0.6);Snd.env(Snd.wb,0,'bandpass',1800,0.02,0.4,0.8,0.1,900)});
   ev('prop',5.6,()=>Snd.cloth(1));ev('sit',6.2,()=>{Snd.cloth(0.9);Snd.thud(0.5)});ev('up',6.9,()=>{Snd.cloth(1.1);Snd.thud(0.8)});
  },
  pose(g,t0){
   const rt=t0;t0=t0<4.9?t0:t0<7.0?4.9:t0-2.1;
   const OFF=2,t=t0-OFF,wk=wakeEyes(t0);
   // respiro: lentissimo nel sonno (petto che si alza davvero), più corto poi
   const slow=t0<4.4,bph=slow?Math.sin(t0*1.7):Math.sin(t0*2.6),amp=slow?0.06:0.035,br=bph;
   const CH=1+amp*br,HB=0.12*br*(slow?1:0.6);
   // sdraiato sulla schiena: busto disteso all'indietro, gambe lungo il suolo, braccia abbandonate
   const LIE={hipY:-4.6+HB*0.4,lean:-1.6,fx0:9.2,fy0:-0.6,fx1:9.8,fy1:0,hx0:-4,hy0:-1.2,hx1:-7.5,hy1:-0.8,headT:0.3,chest:CH,closed:1};
   const SLEEP2={...LIE,headT:0.36,hx0:-4.6,hy0:-0.8,fx1:9.9,hx1:-7.9};
   // si agita: testa che gira, ginocchio che si piega, la mano scivola verso il viso
   const STIR1={...LIE,headT:0.08,fx1:8.0,fy1:-0.9,hx0:-6.4,hy0:-3.0,hx1:-7.8,hy1:-1.2,lean:-1.58};
   const STIR2={...LIE,headT:0.52,fx0:8.6,fx1:7.2,fy1:-1.6,hx0:-4.8,hy0:-1.4,hx1:-7.0,hy1:-0.9,lean:-1.6,hipY:-4.8+HB*0.3};
   // si stropiccia gli occhi: mano sul viso
   const RUB={...LIE,headT:0.22,fx1:7.6,fy1:-1.2,hx0:-13.2+Math.sin(t0*9)*0.5,hy0:-8.8+Math.cos(t0*8)*0.4,hx1:-7.4,hy1:-1.0,closed:0.85};
   const LOOK={...LIE,headT:-0.16,fx1:8.4,fy1:-0.6,hx0:-5.2,hy0:-1.2,closed:0};
   const LOOK2={...LOOK,headT:0.14,hx0:-5.6};
   const ELBOW={hipY:-4.6,lean:-0.95,fx0:8,fy0:0,fx1:6.5,fy1:-0.5,hx0:-5.5,hy0:-1,hx1:-7,hy1:-1.2,headT:-0.05,chest:CH,closed:0};
   const SIT={hipY:-4.3,lean:0.2,fx0:6.8,fy0:0,fx1:7.6,fy1:0,hx0:-3.5,hy0:-0.6,hx1:-2.4,hy1:-0.6,headT:0.3,chest:CH,closed:0};
   const SLUMP={...SIT,lean:0.34,headT:0.46,hipY:-4.1};
   const CROUCH={hipY:-6.2,lean:0.6,fx0:-0.8,fy0:0,fx1:2.4,fy1:0,hx0:4.4,hy0:-6.5,hx1:3.2,hy1:-6.2,headT:0.05,chest:1,closed:0};
   const ST={...STAND,closed:0};
   const K=[[0,LIE],[2.2,SLEEP2],[3.0,STIR1],[3.7,STIR2],[4.3,RUB],[4.9,RUB],[5.4,LOOK],[5.9,LOOK2],[6.4,ELBOW],[6.9,SIT],[7.2,SLUMP],[7.6,CROUCH],[8.2,ST]];
   const ea=x=>x*x*(3-2*x);let o=LIE;
   if(t0>=8.2)o={...ST};else for(let i=0;i<K.length-1;i++){const[a,A]=K[i],[b,B]=K[i+1];if(t0>=a&&t0<b){o=lerpPose(A,B,ea((t0-a)/(b-a)));break}}
   o.closed=wk;
   // sbadiglio e stiracchiata sdraiato: braccia sopra la testa, schiena inarcata, occhi stretti, bocca spalancata
   {const sA=sstep(4.9,5.6,rt)*(1-sstep(6.5,7.0,rt));
    if(sA>0.001){const tr=Math.sin(rt*31)*0.28*sstep(5.4,5.8,rt)*(1-sstep(6.1,6.5,rt));
     const STR={...LIE,lean:-1.53,hipY:-5.1+HB*0.3,fx0:10.8,fy0:-0.4,fx1:11.4,fy1:0,hx0:-9.6+tr,hy0:-13.4+tr,hx1:-5.6,hy1:-12.6-tr,headT:-0.22,chest:1.1+0.04*Math.sin(rt*2)};
     o=lerpPose(o,STR,sA)}
    const yw=sstep(5.1,5.7,rt)*(1-sstep(6.2,6.7,rt));o.yawn=yw;o.closed=lerp(o.closed,1,yw*0.95)}
   // pennica: la testa cade piano e scatta su, gli occhi si richiudono
   {const nod=sstep(9.0,9.55,rt)*(1-sstep(9.65,9.8,rt));o.headT+=0.28*nod;o.closed=lerp(o.closed,0.85,nod)}
   // appena in piedi: oscilla ancora un po' e sbatte le palpebre piano
   if(rt>=10.1){const d=1-sstep(10.1,10.9,rt);o.lean+=0.05*Math.sin((rt-10.1)*3.4)*d;o.closed=Math.max(o.closed,0.55*d*(0.5+0.5*Math.sin((rt-10.1)*5)))}
   // piccoli movimenti involontari: tremolio al risveglio, assestamento quando si alza
   if(t0>=2.9&&t0<5)o.headT+=Math.sin(t0*3.1)*0.02;
   if(t0>=7.2&&t0<9){const w=Math.sin((t0-7.2)*5)*0.04*(1-sstep(8,9,t0));o.lean+=w;o.hipY+=Math.abs(w)*2}
   // in piedi: respira piano e si guarda intorno prima di partire
   let face;
   if(t0>=8.2){o.headT=0.04+0.14*Math.sin((t0-8.2)*4)*(1-sstep(8.3,8.6,t0));o.chest=1+0.03*Math.sin(t0*2.6)}
   return{o,face};
  },
  end(g){showCard(ROMAN[0],g.def.name);setTimeout(showTut,1400)}},
 // arrivo in un nuovo capitolo: la luce bianca dell'uscita si dirada e il bambino si guarda intorno
 ingresso:{len:3,
  step(g,t,dt){const c=g.ch,cw=g.cw||(g.cw={});g.fadeW=1-sstep(0,c===8?2.6:1.8,t);g.fade=0;g.T=Math.max(0,g.T-10*dt);
   const ev=(k,at,fn)=>{if(!cw[k]&&t>=at){cw[k]=1;fn()}};
   if(c===2){ev('a',0.5,()=>Snd.cloth(0.8));ev('b',1.4,()=>Snd.cloth(0.6))}
   if(c===3){ev('a',0.3,()=>Snd.thud(0.8));ev('b',1.4,()=>Snd.step())}
   if(c===4){for(let i=0;i<6;i++)ev('p'+i,0.2+i*0.42,()=>Snd.gust(i%2?420:520,i%2?220:300,0.03,0.35,0.7,0.1));ev('s',0.1,()=>Snd.step())}
   if(c===5){ev('a',0.3,()=>Snd.step());ev('b',0.75,()=>Snd.step());ev('c',1.1,()=>Snd.step())}
   if(c===6){ev('a',0.3,()=>Snd.cloth(0.7));ev('b',1.7,()=>Snd.cloth(1))}
   if(c===7){ev('a',0.1,()=>Snd.plunge(0.7));ev('b',0.8,()=>Snd.wade());ev('c',1.6,()=>Snd.wade());
    if(t<2.2&&Math.random()<dt*14)fxAdd('dust',g.P.x+6+(Math.random()-.5)*8,g.P.y+14,(Math.random()-.5)*10,10,0.6,1.1)}
   if(c===8){ev('a',0.8,()=>Snd.gust(300,520,0.03,1.6,0.6,0.1));ev('b',1.8,()=>Snd.chime())}
  },
  pose(g,t){const c=g.ch,br=Math.sin(t*2.4),o={...STAND,closed:0};let face;
   o.chest=1+0.05*br;o.headT=0.1-0.28*sstep(0.5,1.2,t)+0.2*sstep(1.4,2.2,t);o.hipY=-8.4+0.15*Math.abs(br);
   o.hx0=lerp(1.4,1,sstep(0,1,t));o.hy0=-9.8-1.2*(1-sstep(0,1.2,t));
   if(c===2){ // sguardi: spalle strette, occhi che cercano da ogni parte
    o.lean=0.1;o.hipY=-8.1;o.headT=0.18*Math.sin(t*3.2)+0.06;o.hx0=2.4;o.hy0=-12.2;o.hx1=1.6;o.hy1=-12;o.chest=1+0.03*br}
   else if(c===3){ // ritorno: guarda indietro da dove è venuto, poi si volta
    if(t<1.3)face=-1;o.headT=0.05+0.12*Math.sin(t*2);o.lean=lerp(-0.06,0.04,sstep(0.8,1.6,t))}
   else if(c===4){ // scadenza: arriva di corsa, mani sulle ginocchia, fiatone
    const up=sstep(1.9,2.7,t),pant=Math.sin(t*11);const B={hipY:-6.4+0.25*pant,lean:0.62,fx0:-1.6,fy0:0,fx1:2.6,fy1:0,hx0:3.4,hy0:-5.2,hx1:2.6,hy1:-5.4,headT:0.1,chest:1+0.1*pant,closed:0.15};
    return{o:lerpPose(B,{...o,chest:1},up)}}
   else if(c===5){ // eco: sente i propri passi tornare indietro
    o.headT=0.12*Math.sin(t*2.6)-0.06;o.hx1=lerp(0.4,1.8,sstep(0.7,1.2,t));o.hy1=lerp(-9.4,-17.6,sstep(0.7,1.2,t))*(1-sstep(2,2.6,t))+(-9.4)*sstep(2,2.6,t)}
   else if(c===6){ // gabbia: arriva accucciato, poi si alza piano
    const up=sstep(1.2,2.6,t);const B={hipY:-6.2,lean:0.6,fx0:-0.8,fy0:0,fx1:2.4,fy1:0,hx0:4.4,hy0:-6.5,hx1:3.2,hy1:-6.2,headT:0.2,chest:1+0.04*br,closed:0};
    return{o:lerpPose(B,{...o,chest:1},up)}}
   else if(c===7){ // marea: fradicio, trema e tossisce
    const tr=Math.sin(t*38)*0.12*(1-sstep(1.8,2.8,t));o.hipY+=tr;o.lean=0.1+tr*0.05;o.hx0=2;o.hy0=-11.5;o.hx1=1.2;o.hy1=-11.2;o.headT=0.15+Math.sin(t*14)*0.03*(t>1.1&&t<1.7?1:0)}
   else if(c===8){ // respiro: occhi chiusi verso la luce, un respiro profondo, poi li apre
    const o8=sstep(1.6,2.2,t);o.closed=1-o8;o.headT=lerp(-0.4,0.02,sstep(2,2.9,t));o.chest=1+0.1*Math.sin(Math.min(t,1.9)*1.6);o.lean=-0.03}
   return{o,face}},
  end(g){g.fadeW=0;showCard(ROMAN[g.ch-1],g.def.name)}},
 // Capitolo VII, a metà: la traversata in barca e l'ombra sotto l'acqua.
 barca:{len:15,draw(g,t){drawBoatScene(g,t,15)},
  step(g,t,dt){const f=sstep(5.8,6.5,t)*(1-sstep(10,11.5,t));g.T=lerp(8,62,f);g.guided=false;if(!g.cf1&&t>5.9){g.cf1=1;Snd.tone(60,38,0.3,2.4,'sawtooth');Snd.boom(0.4)}},
  pose(g,t){return{o:Object.assign({},STAND)}},
  post(g,t){const s=H/VH,vw=W/s,sh=sstep(5,6.5,t)*(1-sstep(10.5,12,t));if(sh<=0)return;const sx=lerp(vw+160,-260,sstep(5,12,t)),sy=246;
   ctx.setTransform(s,0,0,s,0,0);ctx.save();ctx.globalCompositeOperation='lighter';
   for(let i=0;i<7;i++){const ex=sx-60+i*9+(i%2)*4,ey=sy-6+(i%3)*5,f=sh*(0.5+0.5*Math.sin(t*4+i));const gl=ctx.createRadialGradient(ex,ey,0,ex,ey,8);gl.addColorStop(0,`rgba(255,40,25,${0.45*f})`);gl.addColorStop(1,'rgba(255,40,25,0)');ctx.fillStyle=gl;ctx.fillRect(ex-8,ey-8,16,16);
    ctx.fillStyle=`rgba(255,80,55,${0.9*f})`;ctx.beginPath();ctx.arc(ex,ey,1.1,0,6.2832);ctx.fill()}
   ctx.restore();ctx.setTransform(1,0,0,1,0,0)},
  end(g){g.T=Math.min(g.T,10);const d=g.boatDef;if(d){moveBoat(g);const P=g.P;P.x=d.land*T;P.y=d.ly*T-P.h-0.01;P.vx=P.vy=0;P.face=1;P.on=true;camera(0,true)}}},
 // Capitolo VII, fine: l'agonia del mostro schiacciato dall'ancora.
 mostro:{len:7,step(g,t,dt){g.T=Math.max(0,g.T-25*dt)},
  pose(g,t){const m=g.mech.find(q=>q.name==='monster').s,o=Object.assign({},STAND);o.headT=0.15;o.lean=-0.06;return{o,face:Math.sign(m.x-(g.P.x+6))||1}},end(g){}}
};
function moveBoat(g){const l=g.lifts.find(q=>q.boat),d=g.boatDef;if(!l||!d)return;l.ax=l.bx=l.x=d.to*T}
function drawBoatHull(l,g){const t=g.time,x=l.x,y=l.y+Math.sin(t*1.6)*0.7,w=l.w;
 // corda legata al palo del molo (finché non parti)
 if(!g.boatDone){const px=x-5;ctx.fillStyle='#050505';ctx.fillRect(px-1.5,y-14,3,30);ctx.strokeStyle='#060606';ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(px,y-8);ctx.quadraticCurveTo(px+4,y+2,x+3,y+1);ctx.stroke()}
 // lanterna a poppa: una piccola luce che attira lo sguardo
 {const lx=x+3,ly=y-16;ctx.fillStyle='#070707';ctx.fillRect(lx-0.7,ly,1.4,16);ctx.save();ctx.globalCompositeOperation='lighter';const f=0.85+0.15*Math.sin(t*7);
  const gl=ctx.createRadialGradient(lx,ly,0,lx,ly,34);gl.addColorStop(0,`rgba(255,222,165,${0.4*f})`);gl.addColorStop(1,'rgba(255,222,165,0)');ctx.fillStyle=gl;ctx.fillRect(lx-34,ly-34,68,68);ctx.restore();
  ctx.fillStyle='#070707';ctx.fillRect(lx-2.4,ly-5,4.8,5.5);ctx.fillStyle=`rgba(255,228,175,${0.9*f})`;ctx.fillRect(lx-1.4,ly-4,2.8,3.4)}
 ctx.fillStyle='#090807';ctx.beginPath();ctx.moveTo(x-6,y-6);ctx.lineTo(x-1,y-1);ctx.lineTo(x+w,y-1);ctx.lineTo(x+w+8,y-8);ctx.lineTo(x+w+5,y+1);ctx.lineTo(x-3,y+1);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(x-3,y);ctx.lineTo(x+w+5,y-1.5);ctx.quadraticCurveTo(x+w+1,y+9,x+w-9,y+11);ctx.lineTo(x+8,y+11);ctx.quadraticCurveTo(x+1,y+9,x-3,y);ctx.fill();
 ctx.strokeStyle='rgba(215,205,190,0.2)';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(x-2,y+1.5);ctx.lineTo(x+w+3,y);ctx.stroke();
 // remo appoggiato
 ctx.strokeStyle='#0b0908';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x+w*0.25,y-1);ctx.lineTo(x+w*0.95,y+12);ctx.stroke();
 ctx.fillStyle='#0b0908';ctx.beginPath();ctx.ellipse(x+w*0.98,y+13,2.2,4,0.6,0,6.2832);ctx.fill();
}
function focusX(g){const P=g.P;if(g.state==='cine'&&g.cine==='attesa'){const m=g.mech.find(q=>q.name==='stazione');if(m)return(P.x+6+m.s.xd)/2}if(g.state==='cine'&&g.cine==='mostro'){const m=g.mech.find(q=>q.name==='monster');if(m)return(P.x+6+m.s.x)/2}return P.x+6}
function startCine(g,name){g.state='cine';g.cine=name;g.cineT=0;g.cf1=g.cf2=0;g.cw={};g.lid=0;g.haze=0;g.fade=(name==='mostro'||name==='ingresso'||name==='attesa')?0:1;hideTut();if(name==='risveglio'){g.P.x=Math.max(20,g.P.x-34);resetBalloons(g);camera(0,true)}}
function cineStep(g,dt){const C=CINE[g.cine];g.cineT+=dt;C.step(g,g.cineT,dt);const P=g.P;P.vx=0;P.vy=Math.min(P.vy+GRAV*dt,640);moveY(P,P.vy*dt);
 if(g.cineT>=C.len){g.state='play';g.guided=false;g.bt=0;g.T=Math.min(g.T,4);g.fade=0;C.end(g)}}
// frasi di collegamento: l'ultima cosa che vedi di un capitolo apre il successivo
const BRIDGE={1:'il silenzio dura un attimo. poi senti che qualcuno ti guarda.',2:'ti nascondi. ma ogni porta ti riporta al punto di prima.',
 3:'l\'attesa finisce. ora il tempo corre, e non aspetta te.',4:'quando tutto si ferma, restano i pensieri. e rifanno i tuoi passi.',
 5:'per non ascoltarli, ti chiudi dentro. le sbarre sembrano sicure.',6:'le sbarre si aprono. fuori non c\'è più terra: solo acqua.',
 7:'riemergi. l\'aria è diversa. all\'orizzonte, una luce.'};
const INTER_A={1:'il rumore si è spento. ma il cuore no.',2:'nessuno ti guarda più. ne sei sicuro?',3:'hai smesso di rimandare. almeno questa volta.',4:'il tempo si è fermato. e tu con lui.',5:'la voce nella testa si è calmata. per ora.',6:'hai attraversato le sbarre. nessuno le aveva chiuse.',7:'l\'acqua si ritira. tu respiri ancora.'};
function interCard(txt,ms,sm){const c=$('card');c.classList.remove('end');c.classList.add('story');c.classList.toggle('low',!!(G&&G.ch===1));c.innerHTML='<b style="display:block;font-weight:500;font-size:'+(sm?'.3em':'.4em')+';line-height:1.4;letter-spacing:.05em;padding:0 10vw;'+(sm?'opacity:.7':'')+'">'+L(txt)+'</b>';c.classList.add('on');const ref=c.innerHTML;setTimeout(()=>{if(c.innerHTML===ref)c.classList.remove('on')},ms)}
function nextChapter(id){if(!G||G.ch!==id)return;const nx=CHAPTERS[id];if(nx&&nx.build)startChapter(id,false,true);else{G=null;openMenu()}}
function bridgeCard(txt){const c=$('card');c.classList.add('end');c.innerHTML='<b style="display:block;font-weight:500;font-size:.36em;line-height:1.35;letter-spacing:.03em;padding:0 9vw">'+L(txt)+'</b>';c.classList.add('on');const ref=c.innerHTML;setTimeout(()=>{if(c.innerHTML===ref)c.classList.remove('on')},2400)}
function completeChapter(){
 const id=G.ch;Store.d.done[id]=true;Store.d.unlocked=Math.max(Store.d.unlocked,id+1);Store.d.cp[id]=0;Store.d.snap[id]=null;Store.save();
}

/* ===== Ponte tra il mondo 1 e il 2: la città si svuota e delle figure ti aspettano, tutte girate verso di te ===== */
registerMechanic('watchers',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{x0:d.x0*T,gy:d.gy*T,n:11}},
 update(){},
 drawFront(ctx,g,s){
  if(g.state!=='exit')return;
  const a=g.stT,pc=g.P.x+6,t=g.time;
  for(let i=0;i<s.n;i++){
   const wx=s.x0+(5+i*2.5)*T+hash(i*3.1)*20,vis=sstep(1.5+i*0.45,3.2+i*0.45,a),fade=clamp((wx-pc)/46,0,1);
   const al=vis*fade;if(al<=0.01||wx<g.camX-30||wx>g.camX+W/sc+30)continue;
   const h=62+hash(i*5.3)*34,sw=Math.sin(t*0.8+i)*1.3,y=s.gy,hx=wx+sw;
   ctx.save();ctx.globalAlpha=al*0.97;ctx.fillStyle='#050606';
   ctx.beginPath();ctx.moveTo(hx-5,y-h*0.78);ctx.quadraticCurveTo(hx-8,y-h*0.35,wx-6,y);ctx.lineTo(wx+6,y);ctx.quadraticCurveTo(hx+8,y-h*0.35,hx+5,y-h*0.78);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.ellipse(hx,y-h*0.86,4.4,5.4,0,0,6.2832);ctx.fill();
   ctx.fillRect(hx-6.4,y-h*0.8,1.6,h*0.42);ctx.fillRect(hx+4.8,y-h*0.8,1.6,h*0.42);
   const look=clamp((pc-wx)/160,-1,1)*1.2,bl=((t*0.6+i*1.7)%4)<0.12?0.15:1;
   ctx.fillStyle=`rgba(232,230,214,${0.85*bl})`;for(const dx of[-1.9,1.9]){ctx.beginPath();ctx.ellipse(hx+dx+look,y-h*0.86,0.9,1.3*bl,0,0,6.2832);ctx.fill()}
   ctx.restore()}
 }
});

/* ===== Ponte tra il mondo 2 e il 3: gli sguardi nel buio si spengono uno a uno, e una casa accende le sue finestre ===== */
// Casa del capitolo 2->3: disegnata una volta su un canvas, con assi, crepe, tegole mancanti, rampicanti secchi e ragnatele
function houseAsset(){
 const R=2,CW=420,CH=300,cx=210,gy=280,w=128,h=112,rn=rng(7741);
 const cv=document.createElement('canvas');cv.width=CW*R;cv.height=CH*R;const c=cv.getContext('2d');c.scale(R,R);
 const wy=-h*0.7;
 // alberi secchi dietro la casa
 const tree=(bx,sd,sz)=>{c.strokeStyle='#040404';c.lineCap='round';
  const br=(x0,y0,len,ang,wd,dp)=>{if(dp>5||len<4)return;const x1=x0+Math.cos(ang)*len,y1=y0+Math.sin(ang)*len;c.lineWidth=wd;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+(rn()-.5)*6,(y0+y1)/2+(rn()-.5)*6,x1,y1);c.stroke();
   br(x1,y1,len*(0.68+rn()*0.14),ang-0.3-rn()*0.4,wd*0.66,dp+1);br(x1,y1,len*(0.6+rn()*0.14),ang+0.3+rn()*0.4,wd*0.62,dp+1)};
  br(bx,gy,58*sz,-Math.PI/2+sd*0.06,6*sz,0)};
 tree(cx-112,-1,1);tree(cx+118,1,1.15);
 c.save();c.translate(cx,gy);
 // pareti: assi verticali, ognuna con la sua tinta, fessure e venature
 const px=-w/2;let xx=0;const planks=[];
 while(xx<w){const pw=6+rn()*3.5;planks.push([xx,Math.min(pw,w-xx)]);xx+=pw}
 for(const [x0,pw] of planks){const v=7+rn()*13|0;c.fillStyle=`rgb(${v},${v},${v+1})`;const top=-h+(rn()<0.12?rn()*10:0),bot=(rn()<0.1)?-rn()*14:0;c.fillRect(px+x0,top,pw-0.6,-top+bot);
  c.fillStyle='rgba(0,0,0,0.7)';c.fillRect(px+x0+pw-0.6,top,0.6,-top+bot);
  c.strokeStyle=`rgba(190,196,198,${0.03+rn()*0.05})`;c.lineWidth=0.4;for(let k=0;k<3;k++){const gx=px+x0+rn()*pw;c.beginPath();c.moveTo(gx,top+rn()*20);c.lineTo(gx+(rn()-.5)*1.4,top+30+rn()*70);c.stroke()}
  // chiodi
  c.fillStyle='rgba(120,124,126,0.22)';for(const ny of[-h+10,-h*0.5,-12])c.fillRect(px+x0+pw/2,ny,0.9,0.9)}
 // controluce: il bordo sinistro prende un filo di luce fredda
 const rl=c.createLinearGradient(px,0,px+14,0);rl.addColorStop(0,'rgba(190,200,204,0.26)');rl.addColorStop(1,'rgba(190,200,204,0)');c.fillStyle=rl;c.fillRect(px,-h,14,h);
 const sh=c.createLinearGradient(0,-h,0,0);sh.addColorStop(0,'rgba(0,0,0,0.55)');sh.addColorStop(0.5,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,0.35)');c.fillStyle=sh;c.fillRect(px,-h,w,h);
 // assi strappate: buchi neri a bordo irregolare
 for(let k=0;k<5;k++){const bx=px+8+rn()*(w-30),by=-h+14+rn()*(h-40),bw=4+rn()*5,bh=12+rn()*22;c.fillStyle='#010101';c.beginPath();c.moveTo(bx,by);for(let j=1;j<=6;j++)c.lineTo(bx+(j%2?-1.4:bw+1.2)*(0.6+rn()*0.6),by+bh*j/6);c.lineTo(bx+bw,by+bh);c.lineTo(bx+bw,by);c.closePath();c.fill()}
 // crepe
 c.strokeStyle='rgba(0,0,0,0.95)';c.lineWidth=1.1;for(let k=0;k<3;k++){let y=-h+rn()*20,x0=px+14+rn()*(w-28);c.beginPath();c.moveTo(x0,y);for(let j=0;j<7;j++){x0+=(rn()-.5)*9;y+=10+rn()*10;c.lineTo(x0,y)}c.stroke()}
 // tetto: colmo che cede, file di tegole con buchi, bordo sfrangiato
 const rb=-h-50;
 const roof=()=>{c.beginPath();c.moveTo(px-12,-h+1);c.lineTo(-18,rb+8);c.quadraticCurveTo(-4,rb+20,6,rb-2);c.lineTo(px+w+14,-h+1);c.closePath()};
 c.fillStyle='#050505';roof();c.fill();
 c.save();roof();c.clip();
 for(let row=0;row<9;row++){const y=-h-row*6.2;for(let col=-12;col<w+14;col+=7){if(rn()<0.1)continue;const v=6+rn()*10|0;c.fillStyle=`rgb(${v},${v},${v+1})`;c.fillRect(px+col+(row%2)*3.5,y-5.4,6.4,5.2);c.fillStyle='rgba(0,0,0,0.8)';c.fillRect(px+col+(row%2)*3.5,y-0.4,6.4,0.6)}}
 c.fillStyle='#010101';for(let k=0;k<4;k++)c.fillRect(px+10+rn()*(w-20),-h-6-rn()*34,8+rn()*7,5+rn()*7);
 c.restore();
 c.strokeStyle='rgba(190,200,204,0.2)';c.lineWidth=0.9;c.beginPath();c.moveTo(px-12,-h+1);c.lineTo(-18,rb+8);c.stroke();
 // camino storto
 c.save();c.translate(px+w*0.74,-h-30);c.rotate(0.14);c.fillStyle='#070707';c.fillRect(0,-22,11,30);c.fillStyle='#030303';c.fillRect(-2,-25,15,4);c.fillStyle='#000';c.beginPath();c.moveTo(0,-25);c.lineTo(3,-31);c.lineTo(6,-26);c.lineTo(9,-30);c.lineTo(11,-25);c.fill();c.restore();
 // finestra sinistra: inchiodata con assi storte
 const lw=-34;c.fillStyle='#020202';c.fillRect(lw-11,wy,22,30);
 c.fillStyle='rgba(190,198,200,0.1)';c.fillRect(lw-11,wy,22,1);
 for(const [ax,ay,an,ln] of[[lw,wy+7,0.32,28],[lw,wy+19,-0.22,28],[lw,wy+13,0.05,30]]){c.save();c.translate(ax,ay);c.rotate(an);c.fillStyle='#0b0b0b';c.fillRect(-ln/2,-2.4,ln,4.8);c.fillStyle='rgba(190,198,200,0.1)';c.fillRect(-ln/2,-2.4,ln,0.7);c.fillStyle='rgba(0,0,0,.8)';c.fillRect(-ln/2,2,ln,0.6);c.restore()}
 // finestra destra: cornice con schegge di vetro
 const rw=34;c.fillStyle='#050505';c.fillRect(rw-13,wy-3,26,3);c.fillRect(rw-13,wy+28,26,3);c.fillRect(rw-13,wy-3,3,34);c.fillRect(rw+10,wy-3,3,34);
 c.fillStyle='rgba(205,212,208,0.55)';for(const [sx,sy,ex,ey] of[[rw-10,wy,rw-5,wy+8],[rw-10,wy+28,rw-6,wy+19],[rw+10,wy,rw+6,wy+6],[rw+10,wy+28,rw+4,wy+21],[rw+10,wy+14,rw+5,wy+17]]){c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(sx+(ex>sx?-1:1)*2.5,ey+3);c.closePath();c.fill()}
 // imposta penzolante
 c.save();c.translate(rw+13,wy);c.rotate(0.5);c.fillStyle='#090909';c.fillRect(0,0,6,30);c.strokeStyle='rgba(190,198,200,0.14)';c.lineWidth=0.5;for(let k=0;k<5;k++){c.beginPath();c.moveTo(0.6,k*6+3);c.lineTo(5.6,k*6+3);c.stroke()}c.restore();
 // porta: cornice e soglia
 const dw=26,dh=50;c.fillStyle='#010101';c.fillRect(-dw/2-3,-dh-3,dw+6,dh+3);
 c.fillStyle='#0a0a0a';c.fillRect(-dw/2-3,-dh-3,dw+6,2);
 // veranda sfondata e scalini che cedono
 c.fillStyle='#050505';c.beginPath();c.moveTo(-34,0);c.lineTo(-30,-7);c.lineTo(-6,-7);c.lineTo(-2,-3);c.lineTo(2,-6);c.lineTo(32,-6);c.lineTo(36,0);c.closePath();c.fill();
 c.fillStyle='#000';c.fillRect(-18,-7,4,7);c.fillRect(8,-6,3,6);
 c.strokeStyle='#050505';c.lineWidth=2.2;for(const rx of[-34,-24,18,34]){c.beginPath();c.moveTo(rx,-6);c.lineTo(rx+(rx<0?-0.5:1),-30-(rx===18?10:0));c.stroke()}
 c.lineWidth=2;c.beginPath();c.moveTo(-34,-28);c.lineTo(-24,-30);c.moveTo(18,-34);c.lineTo(36,-26);c.stroke();
 // rampicanti secchi sulla parete e sul tetto
 c.strokeStyle='rgba(2,2,2,0.95)';c.lineCap='round';
 const vine=(x0,y0,len,ang,wd,dp)=>{if(dp>4||len<3)return;const x1=x0+Math.cos(ang)*len,y1=y0+Math.sin(ang)*len;c.lineWidth=wd;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+(rn()-.5)*8,(y0+y1)/2+(rn()-.5)*8,x1,y1);c.stroke();vine(x1,y1,len*0.8,ang+(rn()-.5)*0.9,wd*0.7,dp+1);if(rn()<0.6)vine(x1,y1,len*0.6,ang+(rn()<.5?-1:1)*(0.6+rn()*0.6),wd*0.6,dp+1)};
 vine(px+4,0,26,-1.35,2.2,0);vine(px+w-8,0,22,-1.7,2,0);vine(px+w*0.35,-h*0.4,18,-0.6,1.6,1);
 // ragnatele negli angoli
 c.strokeStyle='rgba(200,206,208,0.17)';c.lineWidth=0.4;for(const [ax,ay,sd] of[[px+1,-h+2,1],[px+w-1,-h+2,-1]]){for(let k=0;k<5;k++){c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+sd*(8+k*4),ay+(14+k*6));c.stroke()}for(let r=1;r<4;r++){c.beginPath();c.moveTo(ax+sd*(r*8),ay+r*2);c.quadraticCurveTo(ax+sd*(r*8+3),ay+r*8,ax+sd*2,ay+r*12);c.stroke()}}
 c.restore();
 // grana: puntini chiari e scuri su tutto, per togliere l'effetto vettoriale
 const id=c.getImageData(0,0,cv.width,cv.height),d=id.data;let sd2=991;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<30)continue;sd2=(sd2*1664525+1013904223)>>>0;const n=((sd2>>>16)&255)-128;const k=n*0.07;d[i]=Math.max(0,Math.min(255,d[i]+k));d[i+1]=Math.max(0,Math.min(255,d[i+1]+k));d[i+2]=Math.max(0,Math.min(255,d[i+2]+k))}
 c.putImageData(id,0,0);
 return{cv,R,cx,gy,wx:34,wy:h*0.7,dx:0,dw,dh}
}

registerMechanic('house',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{dx:d.x*T,gy:d.gy*T,eyes:Array.from({length:18},(_,i)=>({x:(d.x-24+i*1.35)*T+hash(i*2.7)*20,y:d.gy-(24+hash(i*4.1)*112),ph:hash(i*9.3)*6}))}},
 update(g,dt,s){if(g.state==='exit'){const pc=g.P.x+6;g.hideP=clamp((pc-s.dx)/12,0,1)}else g.hideP=0},
 drawBack(ctx,g,s){
  const x=s.dx,gy=s.gy;if(x<g.camX-230||x>g.camX+W/sc+230)return;
  if(!s.asset)s.asset=houseAsset();
  const t=g.time,a=g.state==='exit'?g.stT:0,warm=sstep(4.5,8,a),open=sstep(7,9.8,a),fl=0.74+0.26*Math.sin(t*23)*Math.sin(t*7.3)*Math.sin(t*3.1+1);
  if(a>7&&!s.cr){s.cr=1;Snd.creak(70,130,0.1,2.2)}
  const A=s.asset,R=A.R,ox=x-A.cx,oy=gy-A.gy;
  ctx.save();
  ctx.translate(x,gy);ctx.rotate(0.016);ctx.translate(-x,-gy);
  ctx.drawImage(A.cv,ox,oy,A.cv.width/R,A.cv.height/R);
  // dentro le finestre: luce malata e una figura che guarda fuori
  const wy=gy-A.wy,wr=x+A.wx;
  ctx.save();ctx.beginPath();ctx.rect(wr-10,wy,20,28);ctx.clip();
  const lit=0.02+0.3*warm*fl;ctx.fillStyle=`rgb(${10+120*lit|0},${12+126*lit|0},${14+118*lit|0})`;ctx.fillRect(wr-10,wy,20,28);
  const fg=sstep(5,7.5,a);
  if(fg>0.02){
   const sw=Math.sin(t*0.6)*1.2,fx=wr+sw,fy=wy+12,al=fg;
   // un volto troppo lungo, a metà nell'ombra: occhi come orbite, bocca aperta in un'o stretta
   const fgd=ctx.createLinearGradient(fx,fy-10,fx,fy+12);fgd.addColorStop(0,`rgba(150,154,146,${0.55*al})`);fgd.addColorStop(0.6,`rgba(92,95,90,${0.8*al})`);fgd.addColorStop(1,`rgba(20,20,20,${0.95*al})`);
   ctx.fillStyle=fgd;ctx.beginPath();ctx.ellipse(fx,fy,3.5,9.6,0.04,0,6.2832);ctx.fill();
   ctx.fillStyle=`rgba(0,0,0,${0.95*al})`;ctx.beginPath();ctx.ellipse(fx-1.5,fy-3,1.25,2.2,0.1,0,6.2832);ctx.ellipse(fx+1.6,fy-2.8,1.25,2.2,-0.1,0,6.2832);ctx.fill();
   ctx.beginPath();ctx.ellipse(fx,fy+4.2,0.9,1.9+0.5*Math.sin(t*0.9),0,0,6.2832);ctx.fill();
   ctx.fillStyle=`rgba(220,224,216,${0.5*al})`;ctx.fillRect(fx-1.8,fy-2.9,0.5,0.5);ctx.fillRect(fx+1.3,fy-2.7,0.5,0.5)}
  const vg=ctx.createRadialGradient(wr,wy+14,2,wr,wy+14,16);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.75)');ctx.fillStyle=vg;ctx.fillRect(wr-10,wy,20,28);
  ctx.restore();
  // vetri rotti sopra la luce: la cornice è nell'asset, qui solo i riflessi
  ctx.strokeStyle=`rgba(210,214,206,${0.16+0.2*warm})`;ctx.lineWidth=0.5;ctx.beginPath();ctx.moveTo(wr-8,wy+2);ctx.lineTo(wr-1,wy+12);ctx.lineTo(wr-6,wy+26);ctx.moveTo(wr+3,wy+1);ctx.lineTo(wr+2,wy+10);ctx.stroke();
  // porta
  const dx0=x+A.dx,dw=A.dw,dh=A.dh;
  if(open>0.01){
   ctx.save();ctx.beginPath();ctx.rect(dx0-dw/2,gy-dh,dw,dh);ctx.clip();
   const ig=ctx.createLinearGradient(0,gy-dh,0,gy);ig.addColorStop(0,`rgba(8,9,9,${open})`);ig.addColorStop(1,`rgba(${150+30*fl|0},${158+30*fl|0},${154+30*fl|0},${0.55*open})`);ctx.fillStyle=ig;ctx.fillRect(dx0-dw/2,gy-dh,dw,dh);
   // qualcuno in piedi nel corridoio
   const sp=sstep(8.6,10,a);if(sp>0.02){ctx.fillStyle=`rgba(2,2,2,${0.96*sp})`;const hx=dx0+Math.sin(t*0.5)*1.4;ctx.beginPath();ctx.ellipse(hx,gy-dh+11,3.1,4.2,0.12,0,6.2832);ctx.fill();ctx.fillRect(hx-2.2,gy-dh+14,4.4,dh-14);ctx.beginPath();ctx.moveTo(hx-2.2,gy-dh+17);ctx.lineTo(hx-7,gy-dh+36);ctx.lineTo(hx-5.8,gy-dh+37);ctx.lineTo(hx-1.4,gy-dh+19);ctx.fill()}
   ctx.restore();
   // anta aperta, in ombra
   ctx.fillStyle='#020202';ctx.beginPath();ctx.moveTo(dx0-dw/2,gy-dh);ctx.lineTo(dx0-dw/2+dw*0.32*open,gy-dh+2);ctx.lineTo(dx0-dw/2+dw*0.32*open,gy-1);ctx.lineTo(dx0-dw/2,gy);ctx.closePath();ctx.fill();
   const gg=ctx.createRadialGradient(dx0,gy-18,0,dx0,gy-18,140);gg.addColorStop(0,`rgba(196,206,198,${0.26*open*fl})`);gg.addColorStop(1,'rgba(196,206,198,0)');ctx.fillStyle=gg;ctx.fillRect(dx0-150,gy-170,300,170);
   ctx.fillStyle=`rgba(196,206,198,${0.2*open})`;ctx.beginPath();ctx.moveTo(dx0-dw/2+2,gy);ctx.lineTo(dx0-150,gy);ctx.lineTo(dx0-dw/2+2,gy-3);ctx.closePath();ctx.fill()}
  ctx.restore();
  // nebbia bassa che striscia dalla casa
  for(let i=0;i<5;i++){const fx=x-150+i*75+Math.sin(t*0.3+i)*22,fy=gy-3-(i%2)*5;const fgr=ctx.createRadialGradient(fx,fy,0,fx,fy,70);fgr.addColorStop(0,'rgba(190,196,196,0.12)');fgr.addColorStop(1,'rgba(190,196,196,0)');ctx.fillStyle=fgr;ctx.fillRect(fx-70,fy-24,140,48)}
 },
 drawFront(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,pc=g.P.x+6,t=g.time,fade=1-sstep(5.5,9,a);
  if(fade<=0.01)return;
  for(let i=0;i<s.eyes.length;i++){
   const e=s.eyes[i],vis=sstep(0.6+i*0.2,1.6+i*0.2,a)*fade,near=clamp((e.x-pc)/50,0,1);const al=vis*near;
   if(al<=0.02||e.x<g.camX-20||e.x>g.camX+W/sc+20)continue;
   const bl=((t*0.7+e.ph)%4)<0.14?0.1:1,lk=clamp((pc-e.x)/140,-1,1)*1.2;
   ctx.fillStyle=`rgba(236,232,216,${0.85*al})`;for(const dx of[-4.5,4.5]){ctx.beginPath();ctx.ellipse(e.x+dx,e.y,2.6,2.2*bl,0,0,6.2832);ctx.fill()}
   ctx.fillStyle=`rgba(0,0,0,${al})`;for(const dx of[-4.5,4.5]){ctx.beginPath();ctx.arc(e.x+dx+lk,e.y,1.1,0,6.2832);ctx.fill()}}
 }
});

/* ===== Meccanica: rumore (pulsi sonori telegrafati) ===== */
registerMechanic('noise',{
 init(g,defs){return defs.map(o=>({x:o.x*T+12,y:o.y*T,r:o.r*T,period:o.period,duty:o.duty,phase:o.phase,amp:o.amp,loud:false,lvl:0,warn:0,rings:[],rt:0}))},
 update(g,dt,list){
  const P=g.P;
  for(const n of list){
   const ph=((g.time+n.phase)%n.period)/n.period,loud=ph<n.duty;
   n.warn=ph>0.86?(ph-0.86)/0.14:0;
   if(loud&&!n.loud){const d=Math.hypot(P.x-n.x,(P.y-n.y)*0.3);Snd.boom(clamp(1.1-d/(n.r*3),0,1)*n.amp);n.rt=0}
   n.loud=loud;n.lvl+=((loud?1:0)-n.lvl)*Math.min(1,dt*14);
   if(loud){n.rt-=dt;if(n.rt<=0){n.rt=0.3;n.rings.push(g.time)}}
   while(n.rings.length&&g.time-n.rings[0]>1.6)n.rings.shift();
  }
 },
 contrib(g,list){
  let rate=0,expo=0;const P=g.P;
  for(const n of list){
   const d=Math.hypot(P.x+6-n.x,(P.y+12-n.y)*0.3),f=clamp(1-d/n.r,0,1),lv=f*n.lvl*n.amp*(1-0.85*g.shelter);
   rate+=26*lv;expo=Math.max(expo,lv);g.noiseLvl=Math.max(g.noiseLvl,lv);
  }
  return{rate,expo};
 },
 drawBack(ctx,g,list){
  const t=g.time;
  for(const n of list){
   if(n.x<g.camX-60||n.x>g.camX+W/sc+60)continue;
   const lv=n.lvl,wr=n.warn,act=Math.max(lv,wr*0.8),j=wr>0||lv>0.3?(Math.random()-.5)*(wr*1.2+lv*2):0,top=72-n.y;
   ctx.save();ctx.translate(n.x+j,n.y);
   // staffa e cavi dal soffitto
   ctx.fillStyle='#050606';ctx.strokeStyle='#050606';
   ctx.fillRect(-10,top-2,20,4);
   ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-6,top);ctx.lineTo(-5,-15);ctx.moveTo(6,top);ctx.lineTo(5,-15);ctx.stroke();
   // corpo con le barrette del livello
   ctx.fillRect(-8,-16,16,11);
   ctx.strokeStyle='rgba(215,225,230,0.22)';ctx.lineWidth=0.7;ctx.strokeRect(-7.6,-15.6,15.2,10.2);
   for(let i=0;i<3;i++){const hh=1.2+5*act*Math.abs(Math.sin(t*(17+i*6)+i*2));ctx.fillStyle=`rgba(232,238,241,${0.3+0.55*act})`;ctx.fillRect(-4.5+i*3.6,-6.4-hh,2,hh)}
   // tromba: vibra quando suona
   ctx.save();ctx.scale(1+0.07*lv*Math.sin(t*75),1);
   ctx.fillStyle='#050606';ctx.beginPath();ctx.moveTo(-6,-5);ctx.lineTo(6,-5);ctx.lineTo(18,12);ctx.lineTo(-18,12);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(215,225,230,0.2)';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(-6,-5);ctx.lineTo(-18,12);ctx.moveTo(6,-5);ctx.lineTo(18,12);ctx.stroke();
   ctx.strokeStyle='rgba(215,225,230,0.14)';ctx.lineWidth=0.6;for(const k of[0.38,0.72]){ctx.beginPath();ctx.moveTo(-6-12*k,-5+17*k);ctx.lineTo(6+12*k,-5+17*k);ctx.stroke()}
   ctx.fillStyle='#0e1111';ctx.beginPath();ctx.ellipse(0,12,18,3.6,0,0,6.2832);ctx.fill();
   ctx.fillStyle=`rgba(236,241,244,${Math.min(1,0.1+lv*0.9+wr*0.7)})`;ctx.beginPath();ctx.ellipse(0,12.4,13.5*(1+0.05*lv*Math.sin(t*90)),2.5*(0.6+0.8*lv),0,0,6.2832);ctx.fill();
   ctx.restore();
   // alone di pressione sotto la bocca
   if(lv>0.05&&!lowFx){const rr=26+14*lv,gr=ctx.createRadialGradient(0,16,2,0,16,rr);gr.addColorStop(0,`rgba(240,245,248,${0.3*lv})`);gr.addColorStop(1,'rgba(240,245,248,0)');ctx.fillStyle=gr;ctx.fillRect(-rr,16-rr,2*rr,2*rr)}
   ctx.restore();
  }
 },
 drawFront(ctx,g,list){
  const t=g.time;
  for(const n of list){
   if(n.x<g.camX-n.r-20||n.x>g.camX+W/sc+n.r+20)continue;
   for(const t0 of n.rings){const a=(t-t0)/1.5,r=a*n.r;if(r<6||a>1)continue;const al=(1-a)*n.amp;
    soundRing(ctx,n.x,n.y+14,r,t,t0,al,1);
    if(!lowFx)soundRing(ctx,n.x,n.y+14,r*0.88,t,t0+0.7,al*0.55,0.6)}
   if(n.warn>0)soundRing(ctx,n.x,n.y+14,34-22*n.warn,t,0,0.55*n.warn,0.7);
  }
 }
});
// anello d'onda: un po' più largo verso il basso (dove punta la tromba) e con un lieve tremolio.
// Un contorno scuro sotto quello chiaro lo rende leggibile anche sulla nebbia chiara.
function soundRing(c,x,y,r,t,sd,al,w){
 const N=r<40?28:44;c.lineJoin='round';
 for(let pass=0;pass<2;pass++){
  c.strokeStyle=pass?`rgba(236,241,244,${0.5*al})`:`rgba(18,22,24,${0.22*al})`;c.lineWidth=(pass?1.5:3.2)*w*(0.5+0.5*al);c.beginPath();
  for(let k=0;k<=N;k++){const a=k/N*6.2832,rr=r*(1+0.1*Math.sin(a)+0.03*Math.sin(a*5+t*6+sd*4)),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*0.97;if(k)c.lineTo(px,py);else c.moveTo(px,py)}
  c.stroke();
 }
}

/* ===== Meccanica: sguardi (occhi con fasci e raycast reale) ===== */
registerMechanic('eyes',{
 init(g,defs){return defs.map(o=>Object.assign({px:o.x*T,py:o.y*T,sw:0,sp:1,ph:0,fov:0.15,range:12,alert:0,poly:[],off:false,covered:false,ang:o.dir,stalk:true},o,{range:(o.range||12)*T}))},
 update(g,dt,list){
  const P=g.P,pts=[[P.x+6,P.y+4],[P.x+6,P.y+12],[P.x+6,P.y+20]];
  for(const e of list){
   const lv=e.lever?g.levers.find(l=>l.id===e.lever):null;e.off=!!(lv&&lv.on)||!!e.calm;
   e.covered=solidAt(e.px,e.py);
   let seen=false,prox=0;
   const near=Math.abs(e.px-P.x)<=e.range+360;   // lontano dallo schermo e dal bambino: nessun calcolo
   if(!near||e.off||e.covered){e.poly=[];e.rc=0}
   if(near&&!e.off&&!e.covered){
    e.ang=e.dir+e.sw*Math.sin(g.time*e.sp+e.ph);
    e.rc=(e.rc||0)-dt;   // il cono si ricalcola a 30 Hz: la simulazione gira a 120 Hz e i raggi sono la parte più cara
    if(e.rc<=0||!e.poly.length){e.rc=1/30;e.poly=[];const N=14,angs=[];for(let i=0;i<=N;i++)angs.push(e.ang-e.fov+2*e.fov*i/N);
     // le casse proiettano un'ombra netta: raggi extra verso i loro angoli, così il fascio non le attraversa
     for(const b of g.boxes){if(Math.abs(b.x+b.w/2-e.px)>e.range+30)continue;
      for(const c of[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]]){let da=Math.atan2(c[1]-e.py,c[0]-e.px)-e.ang;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<e.fov){angs.push(e.ang+da-0.0035);angs.push(e.ang+da+0.0035)}}}
     angs.sort((p,q)=>p-q);for(const a of angs){const d=castRay(e.px,e.py,a,e.range);e.poly.push([e.px+Math.cos(a)*d,e.py+Math.sin(a)*d])}}
    for(const p of pts){const dx=p[0]-e.px,dy=p[1]-e.py,d=Math.hypot(dx,dy);if(d>e.range)continue;
     let da=Math.atan2(dy,dx)-e.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
     if(Math.abs(da)<=e.fov&&los(e.px,e.py,p[0],p[1])){seen=true;prox=Math.max(prox,1-d/e.range)}}
   }
   e.alert=clamp(e.alert+(seen?(e.up||4.5):-0.9)*dt,0,1);if(seen&&!e.hit){e.hit=true;if(e.alert<0.9)g.T+=3}if(!seen)e.hit=false;e.prox=lerp(0.6,1.4,prox);
  }
 },
 contrib(g,list){
  let rate=0,expo=0;
  for(const e of list){const v=e.alert*(1-0.85*g.shelter);rate+=46*(e.gain||1)*v*e.prox;expo=Math.max(expo,v)}
  return{rate,expo};
 },
 drawBack(ctx,g,list){
  const P=g.P,t=g.time,vw=W/sc;
  for(const e of list){
   if(e.px<g.camX-e.range-60||e.px>g.camX+vw+e.range+60)continue;
   const A=e.alert,open=e.off?0.12:0.72+0.28*A;
   if(e.poly.length){
    const n=e.poly.length-1;
    ctx.save();ctx.globalCompositeOperation='lighter';
    // cono largo e morbido
    let gr=ctx.createRadialGradient(e.px,e.py,0,e.px,e.py,e.range);
    gr.addColorStop(0,`rgba(255,${240-70*A|0},${210-70*A|0},${0.2+0.3*A})`);gr.addColorStop(1,'rgba(255,240,210,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(e.px,e.py);for(const p of e.poly)ctx.lineTo(p[0],p[1]);ctx.closePath();ctx.fill();
    // nucleo stretto e più luminoso, come il centro di un fascio
    const a0=Math.floor(n*0.3),a1=Math.ceil(n*0.7);
    gr=ctx.createRadialGradient(e.px,e.py,0,e.px,e.py,e.range);
    gr.addColorStop(0,`rgba(255,${235-90*A|0},${200-90*A|0},${0.18+0.3*A})`);gr.addColorStop(1,'rgba(255,235,200,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(e.px,e.py);for(let i=a0;i<=a1;i++)ctx.lineTo(e.poly[i][0],e.poly[i][1]);ctx.closePath();ctx.fill();
    // bordi del fascio
    ctx.strokeStyle=`rgba(255,235,205,${0.06+0.12*A})`;ctx.lineWidth=0.8;ctx.beginPath();
    ctx.moveTo(e.px,e.py);ctx.lineTo(e.poly[0][0],e.poly[0][1]);ctx.moveTo(e.px,e.py);ctx.lineTo(e.poly[n][0],e.poly[n][1]);ctx.stroke();
    // macchia di luce dove il fascio tocca il pavimento o il muro
    const m=e.poly[n>>1],dm=Math.hypot(m[0]-e.px,m[1]-e.py);
    if(dm<e.range-6){const vert=Math.abs(m[1]-e.py)>Math.abs(m[0]-e.px);
     ctx.save();ctx.translate(m[0],m[1]);ctx.scale(vert?1:0.22,vert?0.2:1);
     const sg=ctx.createRadialGradient(0,0,0,0,0,28);sg.addColorStop(0,`rgba(255,${235-80*A|0},${205-80*A|0},${0.3+0.3*A})`);sg.addColorStop(1,'rgba(255,235,205,0)');
     ctx.fillStyle=sg;ctx.fillRect(-28,-28,56,56);ctx.restore()}
    // pulviscolo sospeso nel fascio
    if(!lowFx)for(let k=0;k<7;k++){const f=(hash(k+e.px)+t*0.03*(1+k%3))%1,q=e.poly[Math.min(n,Math.round(hash(k*3+e.px*0.1)*n))],dd=0.12+f*0.8;
     ctx.fillStyle=`rgba(255,240,215,${0.5*(1-f)*(0.5+0.5*Math.sin(t*1.7+k))})`;ctx.fillRect(e.px+(q[0]-e.px)*dd-0.6,e.py+(q[1]-e.py)*dd-0.6,1.3,1.3)}
    ctx.restore();
   }
   // attacco: dal soffitto scendono tre filamenti che reggono l'occhio; quello nel muro ha un'orbita scavata
   if(e.stalk){
    if(e.cy==null){let y=e.py-8;while(y>0&&!solidAt(e.px,y))y-=3;e.cy=Math.max(0,y)}
    ctx.strokeStyle='#050606';ctx.lineCap='round';
    for(let k=-1;k<=1;k++){ctx.lineWidth=k?1.5:2.3;ctx.beginPath();ctx.moveTo(e.px+k*3,e.py-7);
     ctx.quadraticCurveTo(e.px+k*6+Math.sin(t*0.9+k+e.px)*1.2,(e.py+e.cy)/2,e.px+k*5,e.cy+1);ctx.stroke()}
    ctx.fillStyle='#050606';ctx.beginPath();ctx.ellipse(e.px,e.cy+1,9,3.2,0,0,6.2832);ctx.fill();
   }else{
    ctx.fillStyle='#030404';ctx.beginPath();ctx.ellipse(e.px,e.py,16,12.5,0,0,6.2832);ctx.fill();
    ctx.strokeStyle='rgba(220,226,228,0.13)';ctx.lineWidth=0.8;ctx.stroke();
   }
   if(e.covered)continue;
   const gl=ctx.createRadialGradient(e.px,e.py,2,e.px,e.py,30);gl.addColorStop(0,`rgba(255,190,160,${0.5*A})`);gl.addColorStop(1,'rgba(255,190,160,0)');
   ctx.fillStyle=gl;ctx.fillRect(e.px-30,e.py-30,60,60);
   // occhio: palpebre scure, bulbo, vene che si arrossano, iride che segue il bambino, pupilla a fessura, riflesso umido
   const R=13,oh=9*open+0.8;
   ctx.fillStyle='#050606';ctx.beginPath();ctx.ellipse(e.px,e.py,R+1.6,oh+2.3,0,0,6.2832);ctx.fill();
   if(!e.off){
    let dx=P.x+6-e.px,dy=P.y+12-e.py;const d=Math.hypot(dx,dy)||1;dx=dx/d*3.6;dy=dy/d*2.6;
    ctx.fillStyle=`rgba(236,236,224,${0.82+0.18*A})`;ctx.beginPath();ctx.ellipse(e.px,e.py,R-1.2,oh,0,0,6.2832);ctx.fill();
    if(A>0.12){ctx.strokeStyle=`rgba(190,62,52,${0.55*A})`;ctx.lineWidth=0.6;ctx.beginPath();
     for(let k=0;k<6;k++){const sd=k<3?-1:1,y0=(k%3-1)*oh*0.55;ctx.moveTo(e.px+sd*(R-1.6),e.py+y0);ctx.lineTo(e.px+sd*(R-6.5-hash(k+e.px)*2.5),e.py+y0*0.45)}ctx.stroke()}
    const ix=e.px+dx,iy=e.py+dy,ih=Math.min(5.2,oh-0.6);
    ctx.fillStyle='#22282a';ctx.beginPath();ctx.ellipse(ix,iy,5.6,ih,0,0,6.2832);ctx.fill();
    ctx.strokeStyle='rgba(170,150,118,0.55)';ctx.lineWidth=0.8;ctx.beginPath();ctx.ellipse(ix,iy,5.6,ih,0,0,6.2832);ctx.stroke();
    ctx.fillStyle='#050606';ctx.beginPath();ctx.ellipse(ix,iy,1.2+A*2.2,Math.min(4.4,oh-1.2),0,0,6.2832);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.85)';ctx.beginPath();ctx.ellipse(ix-1.7,iy-1.9,1.1,0.9,0,0,6.2832);ctx.fill();
    ctx.fillStyle='rgba(5,6,6,0.38)';ctx.beginPath();ctx.ellipse(e.px,e.py-oh*0.12,R-1.2,oh*0.88,0,Math.PI,0);ctx.fill();   // ombra della palpebra alta
   }else{ctx.strokeStyle='rgba(220,226,228,0.2)';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(e.px-R+2,e.py);ctx.lineTo(e.px+R-2,e.py);ctx.stroke()}
  }
 }
});

/* ===== Meccanica: loop (procrastinazione) =====
   Zone che si ripetono: se arrivi alla fine senza aver fatto "il compito" (leva, piastra o respiro)
   torni all'inizio. Ogni giro lascia un fantasma di te che rifà la stessa strada.
   Esche luminose (telefoni) ti trascinano verso di loro. */
registerMechanic('loop',{
 init(g,d){
  return{zones:d.zones.map(z=>Object.assign({loops:0,done:false,ok:false,solved:false,rec:[],ghosts:[],gt:0,lr:0,msg:'',msgT:-99,blink:0,prev:0,sa:1},z)),
   lures:(d.lures||[]).map(o=>({x:o.x*T+12,y:o.y*T,r:(o.r||5)*T,ph:hash(o.x)*3,ping:0})),dead:false};
 },
 update(g,dt,s){
  const P=g.P,pc=P.x+6,cpx=g.cps[g.cpIdx].x*T;
  if(g.state==='collapse')s.dead=true;
  if(s.dead&&g.state==='play'){s.dead=false;for(const z of s.zones){z.rec=[];z.ok=false;z.acc=0;z.prev=pc}}
  for(const z of s.zones){
   const x0=z.x0*T,x1=z.x1*T;z.blink=Math.max(0,z.blink-dt*2.2);
   if(x1<=cpx)z.done=true;
   if(z.done){z.sa=Math.max(0,z.sa-dt);z.prev=pc;continue}
   let ok=true;
   if(z.lever){const l=g.levers.find(l=>l.id===z.lever);ok=ok&&!!(l&&l.on)}
   if(z.need)for(const id in z.need){const l=g.levers.find(l=>l.id===id);ok=ok&&!!l&&(l.on?1:0)===z.need[id]}
   if(z.plate){const p=g.plates.find(p=>p.id===z.plate);ok=ok&&!!(p&&p.on)}
   if(z.plates)ok=ok&&z.plates.every(id=>{const p=g.plates.find(p=>p.id===id);return!!(p&&p.on)});
   if(z.keys)ok=ok&&gotKeys(g,z.keys.g)>=z.keys.n;
   if(z.breath){
    // basta stare fermi sotto la luce (respirare guidato e' piu' veloce): barra di progresso sopra la testa
    const lx=(z.lamp!=null?z.lamp*T+12:(x0+x1)/2),near=Math.abs(pc-lx)<4.5*T;z.acc=z.acc||0;
    if(!z.ok){
     if(near&&g.state==='play'&&P.on){if(g.guided)z.acc+=dt*1.6;else if(Math.abs(P.vx)<14)z.acc+=dt;else z.acc=Math.max(0,z.acc-dt*0.8)}
     else z.acc=Math.max(0,z.acc-dt*1.5);
     if(z.acc>=z.breath){z.ok=true;Snd.chime();z.msg='ora puoi andare.';z.msgT=g.time}}
    ok=ok&&z.ok}
   if(ok&&!z.solved&&!z.breath)Snd.chime();
   z.solved=ok;z.sa+=((ok?0:1)-z.sa)*Math.min(1,dt*3);
   const inside=pc>x0&&pc<x1;
   if(inside&&g.state==='play'&&g.lastPose&&g.time-z.lr>=1/30){z.lr=g.time;z.rec.push([P.x,P.y,P.face,g.lastPose]);if(z.rec.length>1500)z.rec.shift()}
   if(g.state==='play'&&z.prev<x1&&pc>=x1&&z.prev>x0-T){
    if(ok){z.done=true}
    else if(P.mode==='normal'){
     const dx=x1-x0;P.x-=dx;g.camX-=dx;for(const p of g.fx)p.x-=dx;for(const b of g.bal)b.x-=dx;if(g.knot)g.knot.x-=dx;
     z.loops++;z.blink=1;g.T=Math.min(99,g.T+5+2*z.loops);Snd.rewind();
     if(z.rec.length>20)z.ghosts.push(z.rec);if(z.ghosts.length>3)z.ghosts.shift();z.rec=[];z.gt=g.time;
     z.msg=z.loops>=2&&z.hint?z.hint:(['di nuovo qui.','ancora.','sempre lo stesso posto.'][Math.min(2,z.loops-1)]);z.msgT=g.time+0.4;
    }
   }
   z.prev=P.x+6;
  }
  for(const l of s.lures){
   l.ping=Math.max(0,l.ping-dt*0.8);
   if(((g.time+l.ph)%3.4)<dt){l.ping=1;if(Math.abs(pc-l.x)<l.r*2.5)Snd.ping()}
   if(g.state==='play'&&P.mode==='normal'&&P.on){const d=l.x-pc,ad=Math.abs(d);
    if(ad<l.r*0.8&&!l.said&&g.time-(s.lastSay||-99)>14){l.said=1;s.lastSay=g.time;say(['una notifica. non è urgente.','solo un attimo. poi lo fai.','guarda, qualcosa di più facile.'][Math.floor(hash(l.x)*3)])}
    if(ad<l.r&&ad>2){moveX(P,Math.sign(d)*52*Math.sin(Math.PI*ad/l.r)*dt,false);P.hitX=false}}
  }
 },
 contrib(g,s){
  let rate=0,expo=0;const pc=g.P.x+6;
  for(const z of s.zones){if(z.done||z.solved)continue;
   if(pc>z.x0*T&&pc<z.x1*T){if(z.breath)rate+=0.4;else{rate+=0.7+1.4*z.loops;expo=Math.max(expo,0.2+0.08*z.loops)}}}
  for(const l of s.lures){const d=Math.abs(pc-l.x);if(d<l.r)rate-=1.2*(1-d/l.r)}
  return{rate,expo};
 },
 drawBack(ctx,g,s){
  const t=g.time;
  // il "bordo" del loop: una cucitura tremolante dove il corridoio ricomincia
  for(const z of s.zones){if(z.sa<0.02)continue;const x1=z.x1*T;
   ctx.save();ctx.globalAlpha=z.sa;
   const sg=ctx.createLinearGradient(x1-26,0,x1+4,0);sg.addColorStop(0,'rgba(210,214,216,0)');sg.addColorStop(1,'rgba(210,214,216,0.16)');ctx.fillStyle=sg;ctx.fillRect(x1-26,3*T,30,9*T);
   ctx.strokeStyle='rgba(225,228,230,0.35)';ctx.lineWidth=0.8;ctx.beginPath();
   for(let y=3*T;y<=12*T;y+=4){const xx=x1+Math.sin(y*0.09+t*3)*1.6+Math.sin(y*0.31-t*5)*0.8;if(y===3*T)ctx.moveTo(xx,y);else ctx.lineTo(xx,y)}ctx.stroke();ctx.restore()}
  // quadro con l'indizio (zone con una combinazione di leve)
  for(const z of s.zones){if(!z.need)continue;const ks=Object.keys(z.need),fx=(z.x0+3)*T,fy=6*T,w=ks.length*12+10;
   ctx.fillStyle='#2a251f';ctx.fillRect(fx-3,fy-3,w+6,24);ctx.fillStyle='#7c7262';ctx.fillRect(fx,fy,w,18);
   ks.forEach((id,i)=>{ctx.beginPath();ctx.arc(fx+11+i*12,fy+9,3.6,0,6.2832);if(z.need[id]){ctx.fillStyle='#f3dfb4';ctx.fill()}else{ctx.strokeStyle='#2a251f';ctx.lineWidth=1.2;ctx.stroke()}})}
  // fantasmi dei giri precedenti
  for(const z of s.zones){if(z.done||!z.ghosts.length)continue;const idx=Math.floor((t-z.gt)*30);
   z.ghosts.forEach((rec,gi)=>{const over=idx-rec.length+1,e=rec[Math.min(Math.max(0,idx),rec.length-1)];if(!e)return;
    const fade=over>0?Math.max(0,1-over/30):1;if(fade<=0)return;
    ctx.save();ctx.globalAlpha=(0.12+0.05*gi)*fade;ctx.translate(e[0]+6,e[1]+23);ctx.scale(e[2],1);
    drawRig(e[3],'#b9bfc1','#9da3a5','rgba(255,255,255,0.25)',{sw:0,hd:0},{t,k:0});ctx.restore()})}
  // esche: telefoni accesi
  for(const l of s.lures){const p=0.6+0.4*Math.sin(t*2+l.ph);
   ctx.save();ctx.globalCompositeOperation='lighter';
   const gl=ctx.createRadialGradient(l.x,l.y-8,0,l.x,l.y-8,74);gl.addColorStop(0,`rgba(140,190,255,${0.2*p+0.22*l.ping})`);gl.addColorStop(1,'rgba(140,190,255,0)');
   ctx.fillStyle=gl;ctx.fillRect(l.x-74,l.y-82,148,148);ctx.restore();
   ctx.save();ctx.translate(l.x,l.y);ctx.rotate(-0.28);ctx.fillStyle='#050606';ctx.fillRect(-3.6,-11.5,7.2,11.5);
   ctx.fillStyle=`rgba(205,228,255,${0.75+0.25*l.ping})`;ctx.fillRect(-2.7,-10.6,5.4,9.4);
   ctx.fillStyle='rgba(60,90,130,0.6)';ctx.fillRect(-2,-9,4,1);ctx.fillRect(-2,-7.4,3,1);ctx.restore();
   if(l.ping>0){ctx.strokeStyle=`rgba(190,220,255,${0.45*l.ping})`;ctx.lineWidth=1;ctx.beginPath();ctx.arc(l.x,l.y-6,8+(1-l.ping)*26,0,6.2832);ctx.stroke()}}
 },
 drawFront(ctx,g,s){
  for(const z of s.zones){
   if(z.blink>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,z.blink*1.5)})`;ctx.fillRect(g.camX-60,g.camY-60,W/sc+120,H/sc+120)}
   const a=g.time-z.msgT;
   if(a>0&&a<4.5)worldText(g,L(z.msg),g.P.x+6,g.P.y-16,Math.min(1,a*2)*Math.min(1,(4.5-a)));
   if(z.breath&&!z.ok&&!z.done&&g.state==='play'){
    const lx=(z.lamp!=null?z.lamp*T+12:(z.x0+z.x1)*T/2),pc=g.P.x+6,d=Math.abs(pc-lx);
    if(d<8*T&&!(a>0&&a<4.5))worldText(g,L('fermati sotto la luce. respira.'),pc,g.P.y-62,Math.min(1,(8*T-d)/(2*T)));
    if(z.acc>0.05){const fr=Math.min(1,z.acc/z.breath),cx=pc,cy=g.P.y-46;ctx.save();
     ctx.strokeStyle='rgba(232,201,143,0.25)';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(cx,cy,9,0,6.2832);ctx.stroke();
     ctx.strokeStyle='rgba(245,225,175,0.95)';ctx.beginPath();ctx.arc(cx,cy,9,-Math.PI/2,-Math.PI/2+6.2832*fr);ctx.stroke();ctx.restore()}}
  }
 }
});

/* ===== Meccanica: scadenza (un muro di buio e lancette che insegue) ===== */

function deadPress(ctx,g,s,hx,fl){
 const u=s.sm,yb=deadPressY(g,u),w=122,h=100,cx=hx-8,sh=u<0.7?Math.sin(u*70)*1.3*sstep(0,0.3,u):0;
 const top=g.camY-40;
 ctx.save();ctx.translate(sh,0);
 // catene
 ctx.strokeStyle='#0c0907';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-34,top);ctx.lineTo(cx-34,yb-h);ctx.moveTo(cx+34,top);ctx.lineTo(cx+34,yb-h);ctx.stroke();
 ctx.strokeStyle='rgba(215,150,105,0.4)';ctx.lineWidth=1.6;ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(cx-34,top);ctx.lineTo(cx-34,yb-h);ctx.moveTo(cx+34,top);ctx.lineTo(cx+34,yb-h);ctx.stroke();ctx.setLineDash([]);
 // blocco di ferro
 const gr=ctx.createLinearGradient(cx-w/2,0,cx+w/2,0);gr.addColorStop(0,'#1a1411');gr.addColorStop(0.5,'#0d0a08');gr.addColorStop(1,'#050403');
 ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(cx-w/2,yb);ctx.lineTo(cx-w/2+8,yb-h);ctx.lineTo(cx+w/2-8,yb-h);ctx.lineTo(cx+w/2,yb);ctx.closePath();ctx.fill();
 ctx.strokeStyle='rgba(215,150,105,0.4)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(cx-w/2,yb);ctx.lineTo(cx-w/2+8,yb-h);ctx.lineTo(cx+w/2-8,yb-h);ctx.stroke();
 // strisce di pericolo sul bordo inferiore, rivetti
 ctx.save();ctx.beginPath();ctx.rect(cx-w/2,yb-16,w,16);ctx.clip();ctx.fillStyle='rgba(190,130,70,0.5)';for(let i=-2;i<9;i++){ctx.beginPath();ctx.moveTo(cx-w/2+i*18,yb);ctx.lineTo(cx-w/2+i*18+9,yb);ctx.lineTo(cx-w/2+i*18+25,yb-16);ctx.lineTo(cx-w/2+i*18+16,yb-16);ctx.closePath();ctx.fill()}ctx.restore();
 ctx.fillStyle='rgba(215,150,105,0.45)';for(const rx of[-48,-16,16,48])for(const ry of[-h+14,-30]){ctx.beginPath();ctx.arc(cx+rx,yb+ry,2.3,0,6.2832);ctx.fill()}
 // ingranaggio inciso al centro
 ctx.strokeStyle='rgba(215,150,105,0.3)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,yb-h*0.52,17,0,6.2832);ctx.stroke();for(let k=0;k<10;k++){const a=k*0.628;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*17,yb-h*0.52+Math.sin(a)*17);ctx.lineTo(cx+Math.cos(a)*23,yb-h*0.52+Math.sin(a)*23);ctx.stroke()}
 ctx.restore()}
function deadWreck(ctx,g,s,hx,fl,R){
 const t=g.time,u=s.sm-1.0,BODY='#0a0706',RIM='rgba(235,170,120,0.55)';
 // luce calda che resta sul relitto: dopo il crollo la scena si illumina
 {const k=sstep(0,0.8,u),fl2=0.8+0.2*Math.sin(t*3);ctx.save();ctx.globalCompositeOperation='lighter';
  const gr=ctx.createRadialGradient(hx,fl-26,10,hx,fl-26,250);gr.addColorStop(0,`rgba(255,185,120,${0.62*k*fl2})`);gr.addColorStop(0.5,`rgba(230,130,80,${0.28*k})`);gr.addColorStop(1,'rgba(220,120,70,0)');ctx.fillStyle=gr;ctx.fillRect(hx-260,fl-290,520,300);
  const fg=ctx.createRadialGradient(hx,fl,4,hx,fl,200);fg.addColorStop(0,`rgba(255,210,150,${0.34*k})`);fg.addColorStop(1,'rgba(255,200,140,0)');ctx.save();ctx.translate(hx,fl);ctx.scale(1,0.18);ctx.translate(-hx,-fl);ctx.fillStyle=fg;ctx.fillRect(hx-210,fl-210,420,420);ctx.restore();ctx.restore()}
 ctx.lineCap='round';ctx.lineJoin='round';
 // arti spezzati che sbucano da sotto la pressa
 const lim=(pts,w)=>{ctx.strokeStyle=BODY;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.stroke();ctx.strokeStyle=RIM;ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(pts[0],pts[1]-w*0.4);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]-w*0.4);ctx.stroke()};
 lim([hx+40,fl-6,hx+84,fl-14,hx+116,fl-3],9);lim([hx-40,fl-6,hx-92,fl-16,hx-120,fl-4],10);lim([hx+30,fl-4,hx+62,fl-3,hx+88,fl-2],8);lim([hx-30,fl-3,hx-70,fl-2,hx-98,fl-3],8);
 for(const [fx,fy,d] of[[hx+116,fl-3,1],[hx-120,fl-4,-1]])for(let j=0;j<4;j++){ctx.strokeStyle=BODY;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(fx,fy);ctx.quadraticCurveTo(fx+d*8,fy-2+j*1.5-3,fx+d*(14+j),fy+j*1.5-3+(j%2)*3);ctx.stroke()}
 // le due metà del quadrante, a terra
 const half=(px,py,rot,r)=>{ctx.save();ctx.translate(px,py);ctx.rotate(rot);ctx.beginPath();ctx.arc(0,0,r,3.14159,6.2832);ctx.closePath();const bg=ctx.createRadialGradient(0,0,4,0,0,r);bg.addColorStop(0,'#241a14');bg.addColorStop(1,'#080504');ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle=RIM;ctx.lineWidth=1.4;ctx.stroke();
  ctx.strokeStyle='rgba(226,190,150,0.4)';ctx.lineWidth=1.6;for(let i=0;i<7;i++){const a=3.14159+i*0.5236;ctx.beginPath();ctx.moveTo(Math.cos(a)*(r-6),Math.sin(a)*(r-6));ctx.lineTo(Math.cos(a)*(r-16),Math.sin(a)*(r-16));ctx.stroke()}
  ctx.fillStyle='#050303';for(let i=0;i<9;i++){const a=3.14159+(i+0.5)*0.349;ctx.beginPath();ctx.moveTo(Math.cos(a-0.07)*r,Math.sin(a-0.07)*r);ctx.lineTo(Math.cos(a)*(r+10),Math.sin(a)*(r+10));ctx.lineTo(Math.cos(a+0.07)*r,Math.sin(a+0.07)*r);ctx.fill()}
  ctx.restore()};
 half(hx-88,fl-2,0.38,R*0.78);half(hx+98,fl-1,-0.3,R*0.62);
 // lancette e ingranaggi sparsi
 ctx.strokeStyle='#050303';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx+130,fl-3);ctx.lineTo(hx+172,fl-6);ctx.moveTo(hx-128,fl-3);ctx.lineTo(hx-160,fl-1);ctx.stroke();
 for(const [gx,gy,gr] of[[hx+150,fl-9,9],[hx-146,fl-12,12],[hx+190,fl-6,6]]){ctx.strokeStyle='rgba(215,150,105,0.35)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(gx,gy,gr,0,6.2832);ctx.stroke();for(let k=0;k<7;k++){const a=k*0.897;ctx.beginPath();ctx.moveTo(gx+Math.cos(a)*gr,gy+Math.sin(a)*gr);ctx.lineTo(gx+Math.cos(a)*(gr+3),gy+Math.sin(a)*(gr+3));ctx.stroke()}}
 // ultimi occhi di brace che si spengono
 if(u<2.6){const a=Math.max(0,1-u/2.6)*(Math.random()<0.7?1:0.3);ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(hx-66,fl-18,0,hx-66,fl-18,18);gl.addColorStop(0,`rgba(255,110,60,${0.6*a})`);gl.addColorStop(1,'rgba(255,110,60,0)');ctx.fillStyle=gl;ctx.fillRect(hx-86,fl-38,40,40);ctx.restore()}
 // scintille residue
 if(u<2.2&&Math.random()<0.25){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,180,90,0.9)';ctx.lineWidth=1.2;const sx=hx+(Math.random()-.5)*190,sy=fl-6-Math.random()*20;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+(Math.random()-.5)*14,sy-Math.random()*12);ctx.stroke();ctx.restore()}
}
// altezza (in basso) della pressa che schiaccia l'orologio, in funzione del tempo u dalla leva
function deadPressY(g,u){const fl=12*T,hy=g.camY+H/sc*0.34,y0=hy-106;
 if(u<0.7)return hy-94-12*sstep(0,0.7,u);
 if(u<1.0){const q=(u-0.7)/0.3;return y0+(fl-y0)*q*q}
 return fl-8*Math.exp(-(u-1)*8)*Math.abs(Math.sin((u-1)*13))}
registerMechanic('deadline',{
  init(g,d){return{wx:-999,v:d.speed||74,sp:d.speeds||null,gaps:d.gaps||null,stop:d.stop*T,act:false,dead:false,cp:-1,tk:0,f:0,
   brk:0,pw:1,run:1,ph:0,tc:0,killed:false,kt:0,sm:-1,hit:false,hx:0}},
  update(g,dt,s){
   const P=g.P,cpx=g.cps[g.cpIdx].x*T,hy0=g.camY+H/sc*0.34;
   if(g.state==='collapse'){s.dead=true;s.f=Math.max(0,s.f-dt);if(s.killed)s.kt+=dt;return}
   const gp=(s.gaps?s.gaps[Math.min(g.cpIdx,s.gaps.length-1)]:8)*T;
   if(s.cp<0||(s.dead&&g.state==='play')){s.dead=false;s.act=false;s.wx=cpx-gp;s.cp=g.cpIdx;s.brk=0;s.pw=1;s.run=1;s.killed=false;s.kt=0;s.sm=-1;s.hit=false;g.focus=null}
   if(s.cp!==g.cpIdx){s.cp=g.cpIdx;if(!s.act)s.wx=Math.min(s.wx,cpx-gp);else if(s.sm<0){s.brk=6;Snd.creak(70,34,0.12,1.7)}}
   if(g.state!=='play'){s.f=Math.max(0,s.f-dt);return}
   // la leva in fondo: cala la pressa e spacca l'orologio
   const lv=g.levers.find(l=>l.id==='lend');
   if(s.sm<0&&s.act&&lv&&lv.on){s.sm=0;s.brk=0;s.hx=s.wx-108;Snd.creak(60,36,0.14,1.4)}
   if(s.sm>=0){
    s.sm+=dt;s.f=0;s.pw=1;
    g.focus=s.sm<3.5?{x:s.hx,k:sstep(0.15,0.65,s.sm)*(1-sstep(2.6,3.4,s.sm))}:null;
    const hx=s.hx;
    if(!s.hit&&deadPressY(g,s.sm)>=hy0-20){s.hit=true;s.sm=Math.max(s.sm,1.0);g.jolt=Math.max(g.jolt||0,10);Snd.boom(1);Snd.crack();Snd.glass&&Snd.glass();
     for(let i=0;i<46;i++)fxAdd('frag',hx+(Math.random()-.5)*150,hy0+(Math.random()-.5)*130,(Math.random()-.5)*340,-80-Math.random()*220,1.1+Math.random()*0.9,1.5+Math.random()*3.5);
     for(let i=0;i<14;i++)fxAdd('dust',hx+(Math.random()-.5)*130,12*T-4,(Math.random()-.5)*160,-Math.random()*60,1.1,3)}
    if(s.hit&&s.sm>1.0&&Math.random()<dt*5)fxAdd('smoke',hx+(Math.random()-.5)*70,12*T-20,(Math.random()-.5)*8,-12-Math.random()*8,1.8,3+Math.random()*2);
    return}
   if(s.brk>0){
    s.brk-=dt;const el=6-s.brk;
    s.run=el<1.5?1-sstep(0,1.5,el):el>4.8?sstep(4.8,6,el):0;
    s.pw=el<1.5?1-sstep(0,1.5,el):el<4.5?0:sstep(4.5,6,el);
    s.ph+=dt*(5+4*s.f)*s.run;s.tc+=dt*(2+6*s.f)*s.run;s.f=Math.max(0,s.f-dt*0.8);
    if(s.wx>cpx-gp)s.wx=Math.max(cpx-gp,s.wx-50*dt);
    if(el<4.5&&Math.random()<dt*9)fxAdd('smoke',s.wx-108+(Math.random()-.5)*60,hy0-50,(Math.random()-.5)*10,-14-Math.random()*10,1.6,2+Math.random()*2);
    if(s.brk<=0){s.brk=0;s.pw=1;s.run=1;Snd.clock(0.6)}
    return}
   s.pw=1;s.run=1;
   if(P.x>=s.stop){s.act=false;s.wx-=40*dt;s.f=Math.max(0,s.f-dt);return}
   if(!s.act&&P.x+6>cpx+3*T)s.act=true;
   if(!s.act){s.f=0;return}
   const gap=P.x-s.wx,v=(s.sp?s.sp[Math.min(g.cpIdx,s.sp.length-1)]:s.v*(1+0.07*g.cpIdx))*(gap>13*T?1.6:1)*(P.x>205*T?0.7:1);
   s.wx+=v*dt;
   s.f=clamp(1-(P.x-s.wx)/(8*T),0,1);
   s.ph+=dt*(5+4*s.f);s.tc+=dt*(2+6*s.f);
   s.tk-=dt;if(s.tk<=0){s.tk=lerp(0.85,0.15,s.f);Snd.clock(0.35+0.65*s.f)}
   if(Math.random()<dt*14)fxAdd('smoke',s.wx-2+Math.random()*6,g.camY+40+Math.random()*220,-6-Math.random()*8,(Math.random()-.5)*6,1.2,2+Math.random()*2);
   if(s.wx>P.x+3){g.domName='deadline';s.killed=true;s.kt=0;collapse('panic')}
  },
  contrib(g,s){if(!s.act||s.brk>0||s.sm>=0)return{rate:0,expo:0};return{rate:1+24*s.f*s.f,expo:0.15+0.85*s.f}},
  drawFront(ctx,g,s){
   // una figura semi umana: corpo curvo e allungato, testa-orologio con occhi di brace e fauci, braccia lunghe che artigliano verso di te
   const mo=s.morph==null?1:s.morph,base=ctx.globalAlpha;
   const t=g.time,x=s.sm>=0?s.hx+108:s.wx,top=g.camY-30,bot=g.camY+H/sc+30,left=g.camX-60,f=s.f,R=80,fl=12*T,P=g.P,pw=s.pw,kk=s.killed?sstep(0,0.35,s.kt):0,dd=1-pw;
   const hx=x-108+kk*12,hy0=g.camY+H/sc*0.34,hy=hy0+dd*26;
   if(hx+R+90<left)return;
   if(!s.noFog&&!s.hit){const rg=ctx.createLinearGradient(x-6,0,x+80,0);rg.addColorStop(0,`rgba(150,34,22,${0.28+0.22*f})`);rg.addColorStop(1,'rgba(150,34,22,0)');ctx.fillStyle=rg;ctx.fillRect(x-6,top,86,bot-top);
   const fog=ctx.createLinearGradient(left,0,x-120,0);fog.addColorStop(0,'rgba(4,3,2,0.97)');fog.addColorStop(1,'rgba(4,3,2,0.55)');ctx.fillStyle=fog;ctx.fillRect(left,top,Math.max(0,x-120-left),bot-top);}
   ctx.lineCap='round';ctx.lineJoin='round';
   if(s.hit){deadWreck(ctx,g,s,s.hx,fl,R);deadPress(ctx,g,s,s.hx,fl);return}
   const BODY='#0a0706',RIM='rgba(215,150,105,0.32)';
   const ik=(ax,ay,tx,ty,l1,l2,dir)=>{let dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy),mx=l1+l2-0.5;if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}tx=ax+dx;ty=ay+dy;const a=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return{ex:ax+Math.cos(a+dir*c)*l1,ey:ay+Math.sin(a+dir*c)*l1,tx,ty}};
   const limb=(p,ax,ay,w0,w1)=>{ctx.strokeStyle=BODY;ctx.lineWidth=w0;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(p.ex,p.ey);ctx.stroke();ctx.lineWidth=w1;ctx.beginPath();ctx.moveTo(p.ex,p.ey);ctx.lineTo(p.tx,p.ty);ctx.stroke();
    ctx.strokeStyle=RIM;ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(ax+1,ay-w0*0.4);ctx.lineTo(p.ex+1,p.ey-w0*0.4);ctx.lineTo(p.tx,p.ty-w1*0.4);ctx.stroke()};
   const ph=s.ph;
   // gambe: corsa a grandi falcate
   const hipx=hx-36,hipy=fl-104+dd*30;
   ctx.globalAlpha=base*sstep(0.1,0.45,mo);
   for(let k=0;k<2;k++){const q=ph+k*Math.PI,fx=hipx+Math.sin(q)*46+10,fy=fl-Math.max(0,Math.cos(q))*26;const p=ik(hipx+(k?-4:4),hipy,fx,fy,56,56,1);limb(p,hipx+(k?-4:4),hipy,15,11);
    ctx.strokeStyle=BODY;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(p.tx,p.ty);ctx.lineTo(p.tx+16,p.ty+1);ctx.stroke()}
   // busto curvo, spalle alte e schiena ingobbita, collo sottile
   const shx=hx-16,shy=hy+R*0.78+12;
   ctx.globalAlpha=base*sstep(0.3,0.6,mo);
   ctx.fillStyle=BODY;ctx.beginPath();ctx.moveTo(shx+14,shy-6);ctx.bezierCurveTo(shx+34,shy+36,hipx+30,hipy-30,hipx+14,hipy+6);ctx.lineTo(hipx-22,hipy+8);ctx.bezierCurveTo(hipx-46,hipy-40,shx-58,shy+6,shx-34,shy-30);ctx.bezierCurveTo(shx-20,shy-44,shx+2,shy-30,shx+14,shy-6);ctx.closePath();ctx.fill();
   ctx.strokeStyle=RIM;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(shx+14,shy-6);ctx.bezierCurveTo(shx+34,shy+36,hipx+30,hipy-30,hipx+14,hipy+6);ctx.stroke();
   // costole che sporgono dal busto
   ctx.strokeStyle='rgba(215,150,105,0.14)';ctx.lineWidth=0.8;for(let i=0;i<4;i++){const ry=shy+8+i*11;ctx.beginPath();ctx.moveTo(shx+12-i*2,ry);ctx.quadraticCurveTo(shx-2-i*2,ry+5,shx-14-i,ry+2);ctx.stroke()}
   ctx.strokeStyle=BODY;ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(shx-6,shy-10);ctx.lineTo(hx-8,hy+R*0.7);ctx.stroke();
   // braccia: lunghe, scattano verso di te a turno, mani con artigli
   ctx.globalAlpha=base*sstep(0.55,0.9,mo);
   for(let k=0;k<2;k++){const q=ph*0.5+k*Math.PI,ax=shx+(k?-8:6),ay=shy+(k?4:-2);let tx=x-16-dd*46,ty=shy+22+Math.sin(q)*48+(k?14:0);ty+=(fl-8-ty)*dd;
    if(kk>0){tx+=(P.x+5+k*3-tx)*kk;ty+=(P.y+10+k*4-ty)*kk}
    const p=ik(ax,ay,tx,ty,76,78,1);limb(p,ax,ay,11,7);
    const aa=Math.atan2(p.ty-p.ey,p.tx-p.ex);
    ctx.fillStyle=BODY;ctx.beginPath();ctx.ellipse(p.tx,p.ty,6,4.5,aa,0,6.2832);ctx.fill();
    for(let j=-2;j<=1;j++){const fa=aa+(j+0.5)*0.26*(1-0.65*kk)+Math.sin(t*9+j+k)*0.05*f,l=17-Math.abs(j+0.5)*3;ctx.strokeStyle=BODY;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(p.tx,p.ty);ctx.quadraticCurveTo(p.tx+Math.cos(fa)*l*0.6,p.ty+Math.sin(fa)*l*0.6-2,p.tx+Math.cos(fa+0.5)*l,p.ty+Math.sin(fa+0.5)*l);ctx.stroke();
     ctx.strokeStyle=RIM;ctx.lineWidth=0.6;ctx.stroke()}}
   // testa-orologio, leggermente piegata in avanti
   ctx.globalAlpha=base;const jit=pw>0&&pw<1?(Math.random()-.5)*5:0;ctx.save();ctx.translate(hx+jit,hy+jit*0.5);ctx.rotate(0.12+0.03*Math.sin(t*3)*pw+dd*0.32+kk*0.3);
   const N=26,rot=ph*0.045;ctx.fillStyle='#0b0807';
   for(let i=0;i<N;i++){const a0=rot+i/N*6.2832,a1=a0+0.11;ctx.beginPath();ctx.moveTo(Math.cos(a0-0.11)*(R-4),Math.sin(a0-0.11)*(R-4));ctx.lineTo(Math.cos(a0)*(R+11),Math.sin(a0)*(R+11));ctx.lineTo(Math.cos(a1)*(R-4),Math.sin(a1)*(R-4));ctx.closePath();ctx.fill()}
   const bg=ctx.createRadialGradient(R*0.25,0,R*0.1,0,0,R);bg.addColorStop(0,'#2a1e17');bg.addColorStop(0.75,'#110b09');bg.addColorStop(1,'#050303');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(0,0,R,0,6.2832);ctx.fill();
   ctx.strokeStyle='rgba(215,150,105,0.4)';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,R-5,-1.2,1.2);ctx.stroke();
   for(let i=0;i<60;i++){const a=i/60*6.2832-1.5708,big=i%5===0,r0=R-10,r1=R-(big?24:17);ctx.strokeStyle=big?'rgba(226,190,150,0.55)':'rgba(190,150,120,0.25)';ctx.lineWidth=big?2.2:0.8;ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.stroke()}
   ctx.strokeStyle='rgba(210,210,200,0.2)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(R*0.2,-R*0.55);ctx.lineTo(R*0.42,-R*0.2);ctx.lineTo(R*0.3,R*0.05);ctx.lineTo(R*0.55,R*0.35);ctx.stroke();
   // lancette sul volto: scattano a ogni tic
   const tick=Math.floor(s.tc),am=-1.5708+tick*0.52,ah=-1.5708+tick*0.043;
   const hand=(a,len,w0)=>{ctx.save();ctx.rotate(a);ctx.fillStyle='#030202';ctx.beginPath();ctx.moveTo(-10,-w0);ctx.lineTo(len*0.82,-w0*0.45);ctx.lineTo(len,0);ctx.lineTo(len*0.82,w0*0.45);ctx.lineTo(-10,w0);ctx.closePath();ctx.fill();ctx.restore()};
   hand(ah,R*0.45,4.5);hand(am,R*0.72,3.2);
   ctx.fillStyle='#0a0605';ctx.beginPath();ctx.arc(0,0,5.5,0,6.2832);ctx.fill();
   // fauci
   let ch=pw*(0.5+0.5*Math.sin(ph*0.9))+dd*0.85;if(s.killed)ch=s.kt<0.35?1:Math.max(0,1-(s.kt-0.35)/0.12);const tl=13+12*ch+8*f+(s.killed?16*ch:0);
   ctx.fillStyle='#070504';
   for(let i=-5;i<=5;i++){const a=i*0.1,base=R-2,w=0.05,L=R+tl*(1-Math.abs(i)*0.1);ctx.beginPath();ctx.moveTo(Math.cos(a-w)*base,Math.sin(a-w)*base);ctx.lineTo(Math.cos(a)*L,Math.sin(a)*L);ctx.lineTo(Math.cos(a+w)*base,Math.sin(a+w)*base);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(215,150,105,0.25)';ctx.lineWidth=0.7;ctx.stroke()}
   // occhi di brace
   const epw=pw>0&&pw<1?(Math.random()<0.5?pw:0.05):pw,eg=(0.55+0.45*f+0.12*Math.sin(t*9))*epw;
   for(const ea of[-0.5,0.5]){const ex=Math.cos(ea)*R*0.62,ey=Math.sin(ea)*R*0.62;
    ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(ex,ey,0,ex,ey,30);gl.addColorStop(0,`rgba(255,110,60,${0.55*eg})`);gl.addColorStop(1,'rgba(255,110,60,0)');ctx.fillStyle=gl;ctx.fillRect(ex-30,ey-30,60,60);ctx.restore();
    ctx.fillStyle='#030201';ctx.beginPath();ctx.ellipse(ex,ey,9,5,ea*0.6,0,6.2832);ctx.fill();
    ctx.fillStyle=`rgba(255,${150+60*f|0},80,${0.95*eg})`;ctx.beginPath();ctx.ellipse(ex+1,ey,5.8,2,ea*0.6,0,6.2832);ctx.fill()}
   ctx.restore();
   // scintille dei circuiti che si bruciano
   if(dd>0&&pw>0||pw>0&&pw<1){ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineWidth=1.1;const n=pw>0?3:0;
    for(let i=0;i<n;i++){const a=Math.random()*6.28,r0=Math.random()*R*0.8,sx=hx+Math.cos(a)*r0,sy=hy+Math.sin(a)*r0,la=Math.random()*6.28,ll=5+Math.random()*12;ctx.strokeStyle=Math.random()<0.4?'rgba(255,240,200,0.9)':'rgba(255,140,60,0.85)';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+Math.cos(la)*ll,sy+Math.sin(la)*ll);ctx.stroke()}
    ctx.restore()}
   if(s.brk>0&&pw===0&&Math.random()<0.05){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(255,170,80,0.9)';ctx.lineWidth=1.2;const a=Math.random()*6.28,sx=hx+Math.cos(a)*R*0.5,sy=hy+Math.sin(a)*R*0.5;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+(Math.random()-.5)*16,sy+(Math.random()-.5)*16);ctx.stroke();ctx.restore()}
   if(s.sm>=0)deadPress(ctx,g,s,hx,fl);
  }
});

/* ===== Meccanica: pavimento che crolla ===== */
registerMechanic('crumble',{
 init(g,d){const a=d.map(o=>({i:o.x,j:o.y,t:-1,down:false,dt:0}));for(const c of a)g.L.g[c.j*g.L.w+c.i]=1;return{a,dead:false}},
 update(g,dt,s){
  const P=g.P,L=g.L,set=(c,v)=>{L.g[c.j*L.w+c.i]=v};
  if(g.state==='collapse')s.dead=true;
  if(s.dead&&g.state==='play'){s.dead=false;for(const c of s.a){c.t=-1;c.down=false;set(c,1)}}
  if(P.on&&g.state==='play'){const fj=Math.floor((P.y+P.h+1)/T);
   for(const qx of[P.x+1,P.x+P.w-1]){const fi=Math.floor(qx/T);for(const c of s.a)if(c.i===fi&&c.j===fj&&c.t<0&&!c.down){c.t=0;Snd.snap()}}}
  for(const c of s.a){
   if(c.t>=0&&!c.down){c.t+=dt;if(Math.random()<dt*20)fxAdd('dust',c.i*T+Math.random()*T,c.j*T+T,(Math.random()-.5)*10,12,0.5,1);
    if(c.t>=0.5){c.down=true;c.dt=0;set(c,0);for(let k=0;k<12;k++)fxAdd('frag',c.i*T+Math.random()*T,c.j*T+Math.random()*T,(Math.random()-.5)*70,-Math.random()*50,1.3,2+Math.random()*3.5);Snd.debris()}}
   else if(c.down){c.dt+=dt;if(c.dt>3.5&&!ov(P,{x:c.i*T,y:c.j*T,w:T,h:T})){c.down=false;c.t=-1;set(c,1)}}
  }
 },
 contrib(){return{rate:0,expo:0}},
 drawFront(ctx,g,s){
  for(const c of s.a){if(c.down)continue;const x=c.i*T,y=c.j*T,sh=c.t>=0?(Math.random()-.5)*1.6:0;
   ctx.strokeStyle=c.t>=0?'rgba(235,190,165,0.7)':'rgba(220,200,190,0.28)';ctx.lineWidth=0.8;ctx.beginPath();
   ctx.moveTo(x+4+sh,y+1);ctx.lineTo(x+9+sh,y+8);ctx.lineTo(x+7+sh,y+15);ctx.moveTo(x+16+sh,y+2);ctx.lineTo(x+13+sh,y+10);ctx.lineTo(x+19+sh,y+19);ctx.moveTo(x+9+sh,y+8);ctx.lineTo(x+13+sh,y+10);ctx.stroke();
   ctx.fillStyle=c.t>=0?'rgba(235,190,165,0.35)':'rgba(220,200,190,0.16)';ctx.fillRect(x,y,T,1.2)}
 }
});

/* ===== Meccanica: sguardo nel buio (capitolo III) =====
   Ogni tanto, nello sfondo, due occhi enormi si aprono nel buio delle stanze e ti seguono, poi si richiudono.
   Non ti inseguono: ti ricordano che il giro si ripete. */
registerMechanic('passer',{
 init(g,d){return{state:'wait',t:0,next:7+Math.random()*6,x:0,y:0,open:0,dur:9,px:0,py:0,blink:0,nb:3}},
 update(g,dt,s){
  if(g.state!=='play')return;
  const P=g.P;
  if(s.state==='wait'){s.t+=dt;if(s.t>=s.next){s.state='watch';s.t=0;s.dur=8+Math.random()*4;const vw=W/sc;s.x0=g.camX+vw*(0.25+Math.random()*0.5);s.cam0=g.camX;s.x=s.x0;s.y=12*T-(150+Math.random()*30);s.open=0;s.px=0;s.py=0;s.nb=2+Math.random()*2;Snd.creak(55,85,0.1,1.4)}return}
  s.t+=dt;s.x=s.x0+(g.camX-s.cam0)*0.92;s.open=sstep(0,1.8,s.t)*(1-sstep(s.dur-1.8,s.dur,s.t));
  s.nb-=dt;if(s.nb<0&&s.open>0.9){s.blink=1;s.nb=2.5+Math.random()*3}s.blink=Math.max(0,s.blink-dt*4.5);
  const tx=clamp((P.x+6-s.x)/110,-1,1),ty=clamp((P.y+10-s.y)/110,-0.3,1);s.px+=(tx-s.px)*Math.min(1,dt*2.2);s.py+=(ty-s.py)*Math.min(1,dt*2.2);
  if(s.t>=s.dur){s.state='wait';s.t=0;s.next=14+Math.random()*14}
 },
 contrib(g,s){return{rate:s.state==='watch'&&s.open>0.8?1.6:0,expo:0}},
 // nello sfondo, dietro le stanze: una testa enorme che non si vede, solo i due occhi che si aprono e ti seguono
 drawBack(c,g,s){if(s.state!=='watch'||s.open<0.01)return;const o=s.open,bl=1-0.92*Math.sin(Math.min(1,s.blink)*Math.PI/2);
  c.save();
  const hg=c.createRadialGradient(s.x,s.y+10,10,s.x,s.y+10,120);hg.addColorStop(0,`rgba(4,4,4,${0.55*o})`);hg.addColorStop(1,'rgba(4,4,4,0)');c.fillStyle=hg;c.fillRect(s.x-130,s.y-120,260,260);
  for(const e of[-1,1]){const cx=s.x+e*32,eh=13*o*bl+0.8;
   c.save();c.globalAlpha=0.9*Math.min(1,o*1.5);c.beginPath();c.ellipse(cx,s.y,23,eh,e*0.08,0,6.2832);c.clip();
   c.fillStyle='#d9d2bf';c.fillRect(cx-25,s.y-16,50,32);
   c.strokeStyle='rgba(140,50,42,0.35)';c.lineWidth=0.7;c.beginPath();for(let k=0;k<6;k++){const a=k*1.05+e;c.moveTo(cx+Math.cos(a)*22,s.y+Math.sin(a)*10);c.quadraticCurveTo(cx+Math.cos(a)*13,s.y+Math.sin(a)*5,cx+Math.cos(a)*8,s.y+Math.sin(a)*3)}c.stroke();
   const ix=cx+s.px*9*(e<0?1:1),iy=s.y+s.py*4;c.fillStyle='#5b4a30';c.beginPath();c.arc(ix,iy,10,0,6.2832);c.fill();
   c.fillStyle='#050404';c.beginPath();c.ellipse(ix,iy,2.6,9,0,0,6.2832);c.fill();c.fillStyle='rgba(255,255,255,0.6)';c.beginPath();c.arc(ix+3.5,iy-4,1.6,0,6.2832);c.fill();
   c.restore();
   c.strokeStyle=`rgba(3,3,3,${0.9*Math.min(1,o*1.5)})`;c.lineWidth=3.2;c.beginPath();c.ellipse(cx,s.y,23,eh,e*0.08,0,6.2832);c.stroke()}
  c.restore()},
 drawPost(c,g,s){if(s.state!=='watch'||s.open<0.05)return;c.save();c.globalCompositeOperation='lighter';
  for(const e of[-1,1]){const cx=s.x+e*32,gr=c.createRadialGradient(cx,s.y,4,cx,s.y,52);gr.addColorStop(0,`rgba(255,226,170,${0.2*s.open})`);gr.addColorStop(1,'rgba(255,200,140,0)');c.fillStyle=gr;c.fillRect(cx-52,s.y-52,104,104)}
  c.restore()}
});

/* ===== Meccanica: eco (ruminazione) =====
   I pensieri rifanno i tuoi passi con qualche secondo di ritardo. Premono le piastre come te,
   ma se ti raggiungono (perché ti fermi o torni indietro) l'ansia sale. Respirare li dissolve. */
const STAND={hipY:-8.4,lean:0.06,fx0:-1.3,fy0:0,fx1:1.5,fy1:0,hx0:1,hy0:-9.8,hx1:-0.4,hy1:-9.8,headT:0.08,chest:1};
// stato registrato dell'eco in un dato istante (per le scie)
function echoAt(s,tt){const b=s.buf;if(!b.length||b[0][0]>tt)return null;let lo=0,hi=b.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(b[m][0]<=tt)lo=m;else hi=m-1}return b[lo]}
registerMechanic('echo',{
 init(g,d){return{zones:d.zones||[{x0:0,x1:9999,delays:d.delays||[3]}],buf:[],ents:[],dead:false,touch:0,fade:0}},
 update(g,dt,s){
  const P=g.P,pc=P.x+6;
  if(g.state==='collapse')s.dead=true;
  if(g.state!=='play'){s.ents=[];return}
  if(s.dead){s.dead=false;s.buf.length=0}
  let dl=[];for(const z of s.zones)if(pc>=z.x0*T&&pc<z.x1*T)dl=z.delays;
  if(!dl.length){s.buf.length=0;s.ents=[];s.touch=0;return}
  if(g.guided&&g.bt>1.2&&s.buf.length){s.buf.length=0;s.fade=1;Snd.chime()}
  s.fade=Math.max(0,s.fade-dt);
  s.buf.push([g.time,P.x,P.y,P.face,g.lastPose||null]);
  const mx=Math.max(...dl);while(s.buf.length>2&&g.time-s.buf[1][0]>mx+0.4)s.buf.shift();
  s.ents=[];
  for(const dly of dl){const tt=g.time-dly;if(!s.buf.length||s.buf[0][0]>tt)continue;
   let lo=0,hi=s.buf.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(s.buf[m][0]<=tt)lo=m;else hi=m-1}
   const e=s.buf[lo];s.ents.push({x:e[1]+1,y:e[2]+2,w:10,h:21,f:e[3],o:e[4],d:dly})}
  for(const e of s.ents)g.xe.push(e);
  s.touch=0;for(const e of s.ents)if(ov(P,e))s.touch=1;
 },
 contrib(g,s){return s.touch?{rate:24,expo:0.6}:{rate:0,expo:0}},
 drawBack(ctx,g,s){
  const t=g.time;
  for(const e of s.ents){
   const old=e.d>4,cx=e.x+5,cy=e.y+11,ph=(t*0.8+e.d*0.37)%1;
   // foschia viola scura: l'eco si legge anche sullo sfondo chiaro (una luce additiva su un fondo chiaro non si vede)
   const hz=ctx.createRadialGradient(cx,cy,0,cx,cy,28);hz.addColorStop(0,`rgba(58,44,112,${old?0.24:0.34})`);hz.addColorStop(1,'rgba(58,44,112,0)');
   ctx.fillStyle=hz;ctx.fillRect(cx-28,cy-28,56,56);
   // onde che si allargano dall'eco, come un sonar
   ctx.save();ctx.lineWidth=1;
   for(let k=0;k<2;k++){const p=(ph+k*0.5)%1;ctx.strokeStyle=`rgba(112,92,208,${(1-p)*(old?0.32:0.5)})`;ctx.beginPath();ctx.ellipse(cx,cy,8+p*28,6+p*20,0,0,6.2832);ctx.stroke()}
   ctx.restore();
   if(!lowFx){
    // scia: due ombre del momento appena prima
    for(let k=1;k<=2;k++){const q=echoAt(s,t-e.d-0.13*k);if(!q)break;ctx.fillStyle=`rgba(50,40,100,${0.22/k})`;ctx.beginPath();ctx.ellipse(q[1]+6,q[2]+13,5.2,11,0,0,6.2832);ctx.fill()}
    // riflesso cromatico, leggermente sfalsato
    ctx.save();ctx.globalAlpha=old?0.14:0.24;ctx.translate(e.x+5-1.7*e.f,e.y+21);ctx.scale(e.f,1);
    drawRig(e.o||STAND,'#2d5f6e','#234955','rgba(150,230,250,0.5)',{sw:0,hd:0},{t:t,k:0.2});ctx.restore();
   }
   ctx.save();ctx.globalAlpha=old?0.58:0.88;ctx.translate(e.x+5,e.y+21);ctx.scale(e.f,1);
   drawRig(e.o||STAND,'#17132f','#100d24','rgba(205,195,255,0.85)',{sw:0,hd:0},{t:t,k:0.2});ctx.restore();
  }
  if(s.touch){ctx.strokeStyle='rgba(170,150,255,0.6)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(g.P.x+6,g.P.y+12,16+Math.sin(t*20)*2,0,6.2832);ctx.stroke()}
 }
});

/* ===== Ponti tra i mondi 3→4 e 4→5 =====
   3→4: uscendo di casa le pareti si riempiono di orologi che ticchettano sempre più forte, e in fondo si apre il volto che ti inseguirà.
   4→5: l'orologio è rotto, gli orologi si fermano uno a uno, il silenzio. E alle tue spalle i tuoi passi tornano a farsi sentire: gli echi. */
function wallClock(ctx,x,y,r,t,spd,stopAt,cr,teeth){
 ctx.save();ctx.translate(x,y);
 if(teeth){const N=22,rot=t*0.15;ctx.fillStyle='#0b0807';for(let i=0;i<N;i++){const a0=rot+i/N*6.2832;ctx.beginPath();ctx.moveTo(Math.cos(a0-0.12)*(r-3),Math.sin(a0-0.12)*(r-3));ctx.lineTo(Math.cos(a0)*(r+r*0.14),Math.sin(a0)*(r+r*0.14));ctx.lineTo(Math.cos(a0+0.12)*(r-3),Math.sin(a0+0.12)*(r-3));ctx.closePath();ctx.fill()}}
 ctx.fillStyle='#0b0807';ctx.beginPath();ctx.arc(0,0,r+2.5,0,6.2832);ctx.fill();
 const bg=ctx.createRadialGradient(r*0.2,0,1,0,0,r);bg.addColorStop(0,'#2b1f18');bg.addColorStop(1,'#0e0908');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(0,0,r,0,6.2832);ctx.fill();
 ctx.strokeStyle='rgba(215,150,105,0.4)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r,0,6.2832);ctx.stroke();
 for(let i=0;i<12;i++){const a=i/12*6.2832;ctx.strokeStyle='rgba(226,190,150,0.5)';ctx.lineWidth=i%3===0?Math.max(1,r*0.07):0.8;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.8,Math.sin(a)*r*0.8);ctx.lineTo(Math.cos(a)*r*0.93,Math.sin(a)*r*0.93);ctx.stroke()}
 const tm=stopAt>0?Math.min(t,stopAt):t,tick=Math.floor(tm*spd);
 ctx.strokeStyle='#030202';ctx.lineCap='round';
 ctx.lineWidth=Math.max(1.2,r*0.07);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(-1.5708+tick*0.0436)*r*0.5,Math.sin(-1.5708+tick*0.0436)*r*0.5);ctx.stroke();
 ctx.lineWidth=Math.max(0.9,r*0.045);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(-1.5708+tick*0.5236)*r*0.78,Math.sin(-1.5708+tick*0.5236)*r*0.78);ctx.stroke();
 if(cr>0){ctx.strokeStyle='rgba(225,225,215,0.35)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(r*0.1,-r*0.9*cr);ctx.lineTo(r*0.3,-r*0.3*cr);ctx.lineTo(-r*0.05,r*0.1*cr);ctx.lineTo(r*0.35,r*0.6*cr);ctx.moveTo(r*0.3,-r*0.3*cr);ctx.lineTo(-r*0.5*cr,-r*0.15*cr);ctx.stroke()}
 ctx.restore()}
function hallClocks(g,x0,gy,n,seed){const hh=Math.min(130,gy-72-60);return Array.from({length:n},(_,i)=>({x:x0+(2.5+i*(26/n))*T+hash(i*3.3+seed)*18,y:gy-40-hash(i*5.1+seed)*hh,r:10+hash(i*7.7+seed)*10,sp:1+hash(i*2.2+seed)*2}))}
registerMechanic('ticktide',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){const x0=d.x0*T,gy=d.gy*T;return{x0,gy,tk:0,cl:hallClocks(g,x0,gy,14,1),fig:{wx:0,f:0.2,pw:1,ph:0,tc:0,killed:false,kt:0,sm:-1,hit:false,brk:0,noFog:true,morph:0}}},
 update(g,dt,s){if(g.state!=='exit'){s.tk=0;return}const a=g.stT;s.fig.ph+=dt*(3+5*s.fig.f);s.fig.tc+=dt*(2+4*s.fig.f);s.tk-=dt;if(a>1&&s.tk<=0){s.tk=lerp(0.9,0.14,sstep(1,9.5,a));Snd.clock(0.25+0.6*sstep(1,9.5,a))}},
 drawBack(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,t=g.time,vw=W/sc;
  // il volto in fondo alla sala prende corpo: braccia, busto, gambe, e inizia a muoversi verso di te
  const hv=sstep(4,7,a),fg=s.fig;
  if(hv>0.01){fg.wx=s.x0+27*T-34*Math.max(0,a-7.5);fg.morph=sstep(5.5,10.5,a);fg.f=0.15+0.5*fg.morph;ctx.save();ctx.globalAlpha=hv;MECH.deadline.drawFront(ctx,g,fg);ctx.restore()}
  for(let i=0;i<s.cl.length;i++){const c=s.cl[i],vis=sstep(1.2+i*0.3,2.3+i*0.3,a);if(vis<=0.01||c.x<g.camX-40||c.x>g.camX+vw+40)continue;
   ctx.save();ctx.globalAlpha=vis;wallClock(ctx,c.x,c.y,c.r*(0.75+0.25*vis),t,c.sp*(1+a*0.45),0,0);ctx.restore()}
 },
 drawFront(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,vw=W/sc,al=sstep(2,9,a)*0.5;if(al<0.01)return;
  const gr=ctx.createLinearGradient(g.camX+vw*0.35,0,g.camX+vw,0);gr.addColorStop(0,'rgba(150,34,22,0)');gr.addColorStop(1,`rgba(150,34,22,${al})`);ctx.fillStyle=gr;ctx.fillRect(g.camX,g.camY-4,vw,H/sc+8)}
});
registerMechanic('stilltime',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){const x0=d.x0*T,gy=d.gy*T,cl=hallClocks(g,x0,gy,14,5);cl.forEach((c,i)=>{c.stop=0.6+i*0.4+hash(i*9.1)*0.3;c.done=false});return{x0,gy,cl,buf:[],t0:-1}},
 update(g,dt,s){
  const P=g.P;if(g.state==='play'||g.state==='exit'){s.buf.push([g.time,P.x,P.y,P.face,g.lastPose||null]);while(s.buf.length>2&&g.time-s.buf[1][0]>7)s.buf.shift()}
  if(g.state!=='exit'){s.t0=-1;for(const c of s.cl)c.done=false;return}
  if(s.t0<0)s.t0=g.time;const a=g.stT;
  for(const c of s.cl)if(!c.done&&a>=c.stop){c.done=true;Snd.click();if(c.x>g.camX-40&&c.x<g.camX+W/sc+40)for(let k=0;k<4;k++)fxAdd('smoke',c.x+(Math.random()-.5)*8,c.y+(Math.random()-.5)*8,(Math.random()-.5)*8,-8-Math.random()*6,1.4,2)}
 },
 drawBack(ctx,g,s){
  const vw=W/sc,t=g.time,ex=g.state==='exit',a=ex?g.stT:0;
  for(const c of s.cl){if(c.x<g.camX-40||c.x>g.camX+vw+40)continue;
   const stop=ex?s.t0+c.stop:0,cr=ex&&c.done?Math.min(1,(a-c.stop)*1.5):0;wallClock(ctx,c.x,c.y,c.r,t,c.sp,stop,cr)}
  if(!ex)return;
  // gli echi: i tuoi passi tornano, con qualche secondo di ritardo
  const vis=sstep(3,5.5,a);if(vis<=0.01)return;
  for(const d of[2.4,4.8]){const e=echoAt(s,t-d);if(!e)continue;const cx=e[1]+6,cy=e[2]+13,al=vis*(d>4?0.55:0.85),ph=(t*0.8+d*0.37)%1;
   const hz=ctx.createRadialGradient(cx,cy,0,cx,cy,28);hz.addColorStop(0,`rgba(58,44,112,${0.34*vis})`);hz.addColorStop(1,'rgba(58,44,112,0)');ctx.fillStyle=hz;ctx.fillRect(cx-28,cy-28,56,56);
   ctx.save();ctx.lineWidth=1;for(let k=0;k<2;k++){const p=(ph+k*0.5)%1;ctx.strokeStyle=`rgba(112,92,208,${(1-p)*0.45*vis})`;ctx.beginPath();ctx.ellipse(cx,cy,8+p*28,6+p*20,0,0,6.2832);ctx.stroke()}ctx.restore();
   ctx.save();ctx.globalAlpha=al;ctx.translate(e[1]+5,e[2]+21);ctx.scale(e[3],1);drawRig(e[4]||STAND,'#17132f','#100d24','rgba(205,195,255,0.85)',{sw:0,hd:0},{t:t,k:0.2});ctx.restore()}
 }
});

/* ===== Il Gemello (capitolo V) =====
   Una versione gigante e curva di te, fatta della materia degli echi. Rifà i tuoi passi con molti secondi di ritardo
   (salti compresi) e se ti raggiunge ti schiaccia. Correre non serve: segue sempre. L'unica cosa che lo scioglie è fermarsi e respirare. */
registerMechanic('twin',{
 init(g,d){return{x0:d.x0*T,x1:d.x1*T,D:d.delay||6.5,nd:d.need||3.5,buf:[],dis:0,gone:false,dead:false,e:null,rise:0,near:0,fx:0,dying:0,fz:null,nd0:d.need||2.2,fk:0,own:false}},
 update(g,dt,s){
  const P=g.P,pc=P.x+6;
  if(g.state==='collapse'){s.dead=true;s.near=0;return}
  if(s.dead&&g.state==='play'){s.dead=false;s.buf.length=0;s.dis=0;s.e=null;s.rise=0;s.gone=false;s.dying=0;s.fz=null;s.fk=0;s.own=false;g.focus=null}
  s.near=0;
  if(g.state!=='play'||s.gone)return;
  if(pc<s.x0||pc>s.x1){if(pc<s.x0){s.buf.length=0;s.e=null;s.rise=0;s.dis=0}return}
  s.buf.push([g.time,P.x,P.y,P.face,g.lastPose||null]);
  while(s.buf.length>2&&g.time-s.buf[1][0]>s.D+1)s.buf.shift();
  const tt=g.time-s.D;s.e=s.buf.length&&s.buf[0][0]<=tt?echoAt(s,tt):null;
  if(!s.e){s.rise=0;return}
  if(s.dying>0){ // si scioglie sotto i tuoi occhi: la camera lo inquadra finché non resta solo polvere viola
   s.e=s.fz;s.dying+=dt;const ex=s.e[1],ey=s.e[2];
   if(Math.random()<dt*45)fxAdd('mote',ex+5+(Math.random()-.5)*36,ey+21-Math.random()*75,(Math.random()-.5)*30,-18-Math.random()*40,1.5,1.3);
   g.focus={x:ex+5,k:sstep(0,0.4,s.dying)*(1-sstep(1.7,2.3,s.dying))};
   if(s.dying>=2.3){s.gone=true;g.focus=null}
   return}
  if(s.rise<=0){Snd.creak(48,30,0.12,1.6);g.jolt=Math.max(g.jolt||0,2)}
  s.rise=Math.min(1,s.rise+dt/1.4);
  const tsc=3.6*(1-0.25*s.dis/s.nd),ex=s.e[1],ey=s.e[2],seenD=Math.min(16*T,0.8*W/sc),seen=Math.abs(ex-P.x)<seenD;
  s.nd=clamp(0.65*seenD/SPEED,1.2,s.nd0);
  // si scioglie solo se lo hai davanti agli occhi: respira finché è vicino
  if(g.guided&&seen)s.dis=Math.min(s.nd,s.dis+dt);else s.dis=Math.max(0,s.dis-dt*0.5);
  s.near=clamp(1-Math.abs(ex-P.x)/(14*T),0,1);
  {const w=Math.abs(ex-P.x)<seenD*1.35;s.fk=clamp(s.fk+(w?dt*2:-dt*2),0,1);if(s.fk>0){g.focus={x:(P.x+6+ex+5)/2,k:s.fk};s.own=true}else if(s.own){g.focus=null;s.own=false}}
  if(s.dis>=s.nd){s.dying=0.001;s.fz=s.e;Snd.chime();g.jolt=Math.max(g.jolt||0,3);return}
  // schiaccia chi tocca
  const hb={x:ex+5-tsc*5,y:ey+21-tsc*21+14,w:tsc*10,h:tsc*21-14};
  if(s.rise>0.8&&ov(P,hb)){g.domName='twin';collapse('crush')}
 },
 contrib(g,s){if(!s.e||s.gone||g.state!=='play')return{rate:0,expo:0};return{rate:9*s.near*s.near,expo:0.35*s.near}},
 drawFront(ctx,g,s){
  const P=g.P,t=g.time;
  if(s.e&&!s.gone){
   const e=s.e,k=s.rise,dy=s.dying>0?sstep(0,2.1,s.dying):0,pr=s.dying>0?1:s.dis/s.nd,tsc=3.6*(1-0.25*pr)*(1-0.35*dy),x=e[1]+5,y=e[2]+21,cy=y-tsc*11;
   if(x>g.camX-200&&x<g.camX+W/sc+200){
    const base=e[4]||STAND,pose=Object.assign({},base,{lean:(base.lean||0)+0.32,headT:0.75,hx0:2.6,hy0:-16.5,hx1:1,hy1:-15.5});
    // foschia viola attorno alla figura
    const hz=ctx.createRadialGradient(x,cy,10,x,cy,tsc*30);hz.addColorStop(0,`rgba(58,44,112,${0.38*k*(1-pr)})`);hz.addColorStop(1,'rgba(58,44,112,0)');ctx.fillStyle=hz;ctx.fillRect(x-tsc*30,cy-tsc*30,tsc*60,tsc*60);
    // le sue stesse ombre appena prima
    for(let i=2;i>=1;i--){const q=echoAt(s,t-s.D-0.2*i);if(!q)continue;ctx.save();ctx.globalAlpha=0.16*k*(1-pr)/i;ctx.translate(q[1]+5,q[2]+21);ctx.scale(q[3]*tsc,tsc);drawRig(pose,'#17132f','#100d24','rgba(190,180,255,0.4)',{sw:0,hd:0},{t:t,k:0.2,gaze:true});ctx.restore()}
    ctx.save();ctx.globalAlpha=k*(1-0.55*Math.min(1,s.dis/s.nd))*(1-dy)*(pr>0.05?0.85+0.15*Math.sin(t*40):1);ctx.translate(x+(pr>0.05?(Math.random()-.5)*2*pr:0),y+(1-k)*60);ctx.scale(e[3]*tsc,tsc);
    drawRig(pose,'#120e26','#0b091a','rgba(190,180,255,0.7)',{sw:0,hd:0},{t:t,k:0.2,gaze:true});ctx.restore();
    // onde sorde che partono da lui
    ctx.save();ctx.lineWidth=1.2;const ph=(t*0.5)%1;for(let j=0;j<3;j++){const p=(ph+j/3)%1;ctx.strokeStyle=`rgba(112,92,208,${(1-p)*0.4*k*(1-pr)})`;ctx.beginPath();ctx.ellipse(x,cy,tsc*(8+p*20),tsc*(10+p*22),0,0,6.2832);ctx.stroke()}ctx.restore()}
  }
  // il respiro che lo scioglie: un anello intorno a te
  if(s.dis>0.02&&!s.gone&&!s.dying){const pr=s.dis/s.nd;ctx.save();ctx.strokeStyle=`rgba(205,195,255,${0.3+0.5*pr})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(P.x+6,P.y+12,19,-1.5708,-1.5708+6.2832*pr);ctx.stroke();ctx.restore()}
 }
});
/* ===== Ponte 5→6: le sbarre. Fuori dal rumore ti chiudi dentro, e sembra sicuro ===== */
registerMechanic('cagein',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{x0:d.x0*T,gy:d.gy*T,n:20,pl:[]}},
 update(g,dt,s){if(g.state!=='exit'){s.pl.length=0;return}const a=g.stT;for(let i=0;i<s.n;i++)if(!s.pl[i]&&a>=1.9+i*0.38){s.pl[i]=1;Snd.click()}},
 drawFront(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,vw=W/sc,top=3*T;
  const w=sstep(1,6,a)*0.16;if(w>0.005){ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(g.camX+vw*0.6,g.camY+H/sc*0.55,10,g.camX+vw*0.6,g.camY+H/sc*0.55,vw*0.6);gr.addColorStop(0,`rgba(230,170,95,${w})`);gr.addColorStop(1,'rgba(230,170,95,0)');ctx.fillStyle=gr;ctx.fillRect(g.camX,g.camY,vw,H/sc);ctx.restore()}
  let last=0;
  for(let i=0;i<s.n;i++){const bx=s.x0+(3+i*1.35)*T,p=sstep(1.2+i*0.38,1.9+i*0.38,a);if(p<=0.001)continue;last=Math.max(last,bx);if(bx<g.camX-10||bx>g.camX+vw+10)continue;
   const y1=top+(s.gy-top)*p;ctx.fillStyle='#0a0d0c';ctx.fillRect(bx-1.7,top-2,3.4,y1-top+2);ctx.fillStyle='rgba(190,205,195,0.3)';ctx.fillRect(bx-1.7,top-2,0.9,y1-top+2);
   if(p>0.99){ctx.fillStyle='#0a0d0c';ctx.beginPath();ctx.moveTo(bx-2.6,y1);ctx.lineTo(bx+2.6,y1);ctx.lineTo(bx,y1+4);ctx.fill()}}
  if(last>0){const x0=s.x0+3*T,x1=last+2;ctx.fillStyle='#0a0d0c';ctx.fillRect(x0,top+10,x1-x0,3);ctx.fillRect(x0,s.gy-5,x1-x0,3);ctx.fillStyle='rgba(190,205,195,0.25)';ctx.fillRect(x0,top+10,x1-x0,0.8)}
 }
});

registerMechanic('floodin',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{x0:d.x0*T,gy:d.gy*T,n:20,pl:[],wv:0}},
 update(g,dt,s){if(g.state!=='exit'){s.pl.length=0;return}const a=g.stT;for(let i=0;i<s.n;i++)if(!s.pl[i]&&a>=0.6+i*0.16){s.pl[i]=1;if(i%3===0)Snd.click()}if(!s.wv&&a>2.4){s.wv=1;Snd.boom(0.3)}},
 drawFront(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,vw=W/sc,vh=H/sc,t=g.time,gy=s.gy,top=3*T;
  // le sbarre si sollevano e spariscono
  for(let i=0;i<s.n;i++){const bx=s.x0+(3+i*1.35)*T,p=sstep(0.6+i*0.16,1.5+i*0.16,a);if(p>=0.999||bx<g.camX-10||bx>g.camX+vw+10)continue;
   const y0=top-(gy-top)*p,y1=gy-(gy-top)*p;ctx.globalAlpha=1-p*0.6;ctx.fillStyle='#0a0d0c';ctx.fillRect(bx-1.7,y0-2,3.4,y1-y0+2);ctx.fillStyle='rgba(190,205,195,0.3)';ctx.fillRect(bx-1.7,y0-2,0.9,y1-y0+2);ctx.globalAlpha=1}
  // orizzonte: una linea di mare lontana che si accende
  const hz=sstep(2.5,7,a);if(hz>0.005){const hy=gy-62;ctx.save();const gr=ctx.createLinearGradient(0,hy-30,0,hy+40);gr.addColorStop(0,'rgba(120,150,170,0)');gr.addColorStop(0.45,`rgba(150,180,195,${0.26*hz})`);gr.addColorStop(0.5,`rgba(210,225,230,${0.5*hz})`);gr.addColorStop(0.56,`rgba(40,70,85,${0.4*hz})`);gr.addColorStop(1,'rgba(10,25,35,0)');ctx.fillStyle=gr;ctx.fillRect(g.camX,hy-30,vw,70);ctx.restore()}
  // l'acqua sale sul pavimento
  const lv=sstep(1.8,9,a)*20;if(lv>0.3){const wy=gy-lv;ctx.save();ctx.beginPath();ctx.moveTo(g.camX-4,gy+90);for(let x=g.camX-4;x<=g.camX+vw+4;x+=6)ctx.lineTo(x,wy+Math.sin(x*0.05+t*1.6)*1.6+Math.sin(x*0.13-t*2.3)*0.8);ctx.lineTo(g.camX+vw+4,gy+90);ctx.closePath();
   const gr=ctx.createLinearGradient(0,wy,0,gy+40);gr.addColorStop(0,'rgba(60,95,110,0.62)');gr.addColorStop(1,'rgba(6,16,22,0.9)');ctx.fillStyle=gr;ctx.fill();
   ctx.strokeStyle='rgba(205,225,230,0.5)';ctx.lineWidth=0.9;ctx.beginPath();for(let x=g.camX-4;x<=g.camX+vw+4;x+=6){const y=wy+Math.sin(x*0.05+t*1.6)*1.6+Math.sin(x*0.13-t*2.3)*0.8;x<=g.camX?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();ctx.restore()}
 }
});

/* ===== Filo narrativo: biglietti e zone di calma =====
   Un biglietto per capitolo (da raccogliere, resta salvato) e una zona di quiete vicino all'ultimo checkpoint.
   A fine gioco i biglietti raccolti si compongono in una lettera. */
const NOTES={
 1:'quando tutto è troppo forte, non devi coprire il rumore. basta non restare solo.',
 2:'nessuno ti guarda quanto pensi. quasi sempre sei tu.',
 3:'cominciare è la parte più piccola, anche se sembra la più grande.',
 4:'il tempo che manca non è un giudice. è solo tempo.',
 5:'i pensieri che ripeti non diventano più veri.',
 6:'le sbarre le hai costruite per proteggerti. puoi anche aprirle.',
 7:'l\'onda sale, poi scende. sempre.',
 8:'respira. sei ancora qui.'};
const NOTES_TR={
 en:['when everything is too loud, you don\'t have to cover the noise. just don\'t stay alone.','no one watches you as much as you think. most of the time it is you.','starting is the smallest part, even if it feels like the biggest.','the time that is left is not a judge. it is just time.','thoughts you repeat do not become truer.','you built the bars to protect yourself. you can open them too.','the wave rises, then falls. always.','breathe. you are still here.'],
 fr:['quand tout est trop fort, tu n\'as pas à couvrir le bruit. il suffit de ne pas rester seul.','personne ne te regarde autant que tu le crois. le plus souvent, c\'est toi.','commencer est la plus petite partie, même si elle semble la plus grande.','le temps qui reste n\'est pas un juge. c\'est juste du temps.','les pensées que tu répètes ne deviennent pas plus vraies.','tu as bâti les barreaux pour te protéger. tu peux aussi les ouvrir.','la vague monte, puis redescend. toujours.','respire. tu es encore là.'],
 de:['wenn alles zu laut ist, musst du den Lärm nicht übertönen. bleib nur nicht allein.','niemand beobachtet dich so sehr, wie du denkst. meistens bist du es selbst.','anfangen ist der kleinste Teil, auch wenn er der größte scheint.','die Zeit, die bleibt, ist kein Richter. sie ist nur Zeit.','Gedanken, die du wiederholst, werden nicht wahrer.','du hast die Gitter gebaut, um dich zu schützen. du kannst sie auch öffnen.','die Welle steigt, dann fällt sie. immer.','atme. du bist noch hier.']};
for(const lg of['en','fr','de'])for(let i=0;i<8;i++)TR[lg][NOTES[i+1]]=NOTES_TR[lg][i];
Object.assign(TR.en,{'respira accanto all\'albero.':'breathe beside the tree.','un biglietto':'a note','caro te,':'dear you,'});
Object.assign(TR.fr,{'respira accanto all\'albero.':'respire près de l\'arbre.','un biglietto':'un mot','caro te,':'cher toi,'});
Object.assign(TR.de,{'respira accanto all\'albero.':'atme neben dem Baum.','un biglietto':'ein Zettel','caro te,':'lieber du,'});
Object.assign(TR.en,{"da fare": "to do", "aprire la finestra": "open the window", "mettere via la scatola": "put the box away", "accendere la luce di sopra": "turn on the light upstairs", "fermarsi un momento": "stop for a moment", "raddrizzare i quadri": "straighten the pictures", "fare i bagagli": "pack the bags", "finire le tre lettere": "finish the three letters", "la finestra è chiusa da giorni. la leva è accanto a te.": "the window has been shut for days. the lever is right beside you.", "la scatola va portata su, sulla piastra.": "the box has to go up, onto the plate.", "la leva è lassù. aggrappati al bordo.": "the lever is up there. grab the ledge.", "hai rimandato troppe cose. falle, una alla volta.": "you've put off too much. do it, one thing at a time.", "una notifica. non è urgente.": "a notification. it isn't urgent.", "solo un attimo. poi lo fai.": "just a moment. then you do it.", "guarda, qualcosa di più facile.": "look, something easier."});Object.assign(TR.fr,{"da fare": "à faire", "aprire la finestra": "ouvrir la fenêtre", "mettere via la scatola": "ranger la boîte", "accendere la luce di sopra": "allumer la lumière à l'étage", "fermarsi un momento": "s'arrêter un instant", "raddrizzare i quadri": "redresser les tableaux", "fare i bagagli": "faire les valises", "finire le tre lettere": "finir les trois lettres", "hai rimandato troppe cose. falle, una alla volta.": "tu as trop remis à plus tard. fais-les, une à la fois.", "una notifica. non è urgente.": "une notification. ce n'est pas urgent."});Object.assign(TR.de,{"da fare": "zu erledigen", "aprire la finestra": "das Fenster öffnen", "mettere via la scatola": "die Kiste wegräumen", "accendere la luce di sopra": "oben das Licht anmachen", "fermarsi un momento": "einen Moment innehalten", "raddrizzare i quadri": "die Bilder geraderücken", "fare i bagagli": "die Koffer packen", "finire le tre lettere": "die drei Briefe beenden", "hai rimandato troppe cose. falle, una alla volta.": "du hast zu viel aufgeschoben. eins nach dem anderen.", "una notifica. non è urgente.": "eine Nachricht. nicht dringend."});
registerMechanic('story',{
 init(g,d){return{fl:-1,id:d.id,nx:null,ny:0,got:!!Store.d.notes[d.id],cz:null,cin:false,ph:Math.random()*6,glow:0,calm:0}},
 contrib(){return{rate:0,expo:0}},
 update(g,dt,s){
  const cps=g.cps,n=cps.length;if(!n)return;
  if(s.nx===null){
   const mi=Math.max(1,Math.floor((n-1)/2)),c=cps[mi];let x=Math.round(c.x+2.5);
   while(x>c.x-4&&(g.L.at(x,c.y-1)||g.L.at(x,c.y-2)))x--;
   s.nx=x*T+T/2;s.ny=c.y*T;
   const chm=g.mech.find(m=>m.name==='chase'),lim=chm?chm.s.x0/T-6:1e9;let li=s.id===2?cps.reduce((b,c,i)=>c.x<=268?i:b,0):n-1;while(li>0&&cps[li].x>=lim)li--;const lc=cps[li];s.cz=[(lc.x-3)*T,(lc.x+5)*T,lc.y*T];
  }
  if(g.state!=='play')return;
  const P=g.P,pc=P.x+6;
  if(!s.got&&Math.abs(pc-s.nx)<13&&Math.abs(P.y+12-(s.ny-10))<26){
   s.got=true;Store.d.notes[s.id]=true;Store.save();Snd.chime();
   say(L('un biglietto')+': '+L(NOTES[s.id]));
   for(let i=0;i<6;i++)fxAdd('mote',s.nx,s.ny-12,(Math.random()-.5)*26,-6-Math.random()*18,1.2,1.1);
   s.fl=0;s.fx0=s.nx;s.fy0=s.ny-13;
  }
  if(s.fl>=0){s.fl+=dt;if(s.fl>2.1){s.fl=-1;const q=g.P;for(let i=0;i<12;i++)fxAdd('mote',q.x+6+q.face*16,q.y+2,(Math.random()-.5)*36,-8-Math.random()*26,1.5,1.2)}}
  const inz=pc>s.cz[0]&&pc<s.cz[1]&&P.on;
  s.calm+=((inz?1:0)-s.calm)*Math.min(1,dt*2);
  if(inz){g.T=Math.max(0,g.T-dt*9)}
  else if(pc<s.cz[0]-40)s.cin=false;
 },

 drawTop(ctx,g,s){
  if(!(s.fl>=0))return;
  const P=g.P,f=s.fl,tx=P.x+6+P.face*16,ty=P.y+2,ease=k=>k*k*(3-2*k);
  let x,y,sc=1,al=1,open=0;
  if(f<0.5){const k=ease(f/0.5);x=s.fx0+(tx-s.fx0)*k;y=s.fy0+(ty-s.fy0)*k-Math.sin(k*3.14)*14;sc=1+0.7*k}
  else if(f<1.7){x=tx;y=ty+Math.sin(f*3)*1.5;sc=1.7+0.5*ease(Math.min(1,(f-0.5)/0.3));open=ease(Math.min(1,(f-0.5)/0.4))}
  else{const k=(f-1.7)/0.4;x=tx;y=ty-k*10;sc=2.2+k*0.6;al=Math.max(0,1-k);open=1}
  ctx.save();ctx.globalAlpha=al;
  const hz=ctx.createRadialGradient(x,y,0,x,y,34);hz.addColorStop(0,'rgba(255,228,165,0.6)');hz.addColorStop(1,'rgba(255,228,165,0)');ctx.fillStyle=hz;ctx.fillRect(x-34,y-34,68,68);
  ctx.translate(x,y);ctx.rotate(f<0.5?-0.18+f*1.2:Math.sin(f*2)*0.03);ctx.scale(sc*(0.55+0.45*(f<0.5?1:open)),sc);
  ctx.fillStyle='#f4ecd8';ctx.strokeStyle='rgba(70,56,44,0.75)';ctx.lineWidth=0.6;ctx.beginPath();ctx.rect(-5,-6.5,10,13);ctx.fill();ctx.stroke();
  ctx.strokeStyle=`rgba(70,56,44,${0.55*open})`;for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(-3.4,-4+k*2.8);ctx.lineTo(k===3?0:3.4,-4+k*2.8);ctx.stroke()}
  ctx.restore();
 },
 drawBack(ctx,g,s){
  if(s.nx===null)return;
  const t=g.time;
  if(s.cz&&s.calm>0.02){
   const a=s.calm,gr=ctx.createLinearGradient(0,s.cz[2]-110,0,s.cz[2]);gr.addColorStop(0,'rgba(255,225,170,0)');gr.addColorStop(1,`rgba(255,225,170,${0.22*a})`);
   ctx.fillStyle=gr;ctx.fillRect(s.cz[0],s.cz[2]-110,s.cz[1]-s.cz[0],110);
   if(!lowFx)for(let i=0;i<6;i++){const f=(t*0.08+i/6)%1,x=s.cz[0]+(s.cz[1]-s.cz[0])*((i*0.37+0.1)%1),y=s.cz[2]-6-f*90;ctx.fillStyle=`rgba(255,235,190,${0.5*a*Math.sin(f*3.14)})`;ctx.beginPath();ctx.arc(x,y,1.3,0,6.2832);ctx.fill()}
  }
  if(!s.got){
   const bob=Math.sin(t*2+s.ph)*2,x=s.nx,y=s.ny-13+bob;
   const hz=ctx.createRadialGradient(x,y,0,x,y,22);hz.addColorStop(0,'rgba(255,225,160,0.45)');hz.addColorStop(1,'rgba(255,225,160,0)');ctx.fillStyle=hz;ctx.fillRect(x-22,y-22,44,44);
   ctx.save();ctx.translate(x,y);ctx.rotate(-0.18+Math.sin(t*1.4+s.ph)*0.06);
   ctx.fillStyle='#f1e8d3';ctx.strokeStyle='rgba(70,56,44,0.7)';ctx.lineWidth=1;ctx.beginPath();ctx.rect(-5,-6.5,10,13);ctx.fill();ctx.stroke();
   ctx.strokeStyle='rgba(70,56,44,0.45)';for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(-3,-3+k*3);ctx.lineTo(3,-3+k*3);ctx.stroke()}
   ctx.restore();
  }
 }
});

/* ===== Meccanica: inseguimento =====
   Una minaccia avanza da sinistra: corri, salta gli ostacoli bassi, non fermarti. Se ti prende, riparti dal checkpoint appena prima. */
/* ===== Il Custode (capitolo VI) =====
   Una figura alta e storta con una gabbia per uccelli al posto del busto. Ti insegue con la porticina che sbatte e le chiavi che tintinnano.
   Dentro non c'è niente: quando il tuo cammino finisce, la gabbia si spalanca e lui crolla in un mucchio di sbarre. Le avevi costruite tu. */
function kIK(ax,ay,tx,ty,l1,l2,dir){let dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy);const mx=l1+l2-0.5;if(d>mx){dx*=mx/d;dy*=mx/d;d=mx}tx=ax+dx;ty=ay+dy;const a=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return{ex:ax+Math.cos(a+dir*c)*l1,ey:ay+Math.sin(a+dir*c)*l1,tx,ty}}
function drawKeeper(ctx,g,s){
 const t=g.time,fl=12*T,fd=s.fin>=0,fin=Math.max(0,s.fin),x=fd?s.fxp:s.x;
 if(x<g.camX-280||x>g.camX+W/sc+80)return;
 const c=fd?sstep(0.9,2.6,fin):0,ph=s.ph,BODY='#0a0807',RIM='rgba(205,215,205,0.34)',w=52,h=84;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 // ombra calda davanti a lui
 if(!fd){const rg=ctx.createLinearGradient(x-4,0,x+70,0);rg.addColorStop(0,`rgba(120,70,40,${0.12+0.15*s.prox})`);rg.addColorStop(1,'rgba(120,70,40,0)');ctx.fillStyle=rg;ctx.fillRect(x-4,g.camY-20,74,H/sc+40)}
 const cx=x-70+c*(-14),cy=fl-104+Math.sin(ph*2)*(fd?0:2)+c*68,hx=cx-8,hy=fl-76+c*40;
 const limb=(p,ax,ay,w0,w1)=>{ctx.strokeStyle=BODY;ctx.lineWidth=w0;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(p.ex,p.ey);ctx.stroke();ctx.lineWidth=w1;ctx.beginPath();ctx.moveTo(p.ex,p.ey);ctx.lineTo(p.tx,p.ty);ctx.stroke();ctx.strokeStyle=RIM;ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(ax+1,ay-w0*0.4);ctx.lineTo(p.ex+1,p.ey-w0*0.4);ctx.lineTo(p.tx,p.ty-w1*0.4);ctx.stroke()};
 // gambe lunghe in corsa, che cedono quando crolla
 for(let k=0;k<2;k++){const q=ph+k*Math.PI,fx=hx+10+Math.sin(q)*34*(1-c)-c*(k?30:-4),fy=fl-Math.max(0,Math.cos(q))*20*(1-c);const p=kIK(hx+(k?-3:3),hy,fx,fy,44,46,1);limb(p,hx+(k?-3:3),hy,9,6);ctx.strokeStyle=BODY;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(p.tx,p.ty);ctx.lineTo(p.tx+12,p.ty+1);ctx.stroke()}
 // cappotto stracciato dalla gabbia ai fianchi
 ctx.fillStyle=BODY;ctx.beginPath();ctx.moveTo(cx-18,cy+h*0.4);ctx.lineTo(hx-12,hy+4);ctx.lineTo(hx+14,hy+4);ctx.lineTo(cx+18,cy+h*0.4);ctx.closePath();ctx.fill();
 ctx.strokeStyle=BODY;ctx.lineWidth=2;ctx.beginPath();for(let i=-2;i<=2;i++){ctx.moveTo(hx+i*6,hy+3);ctx.lineTo(hx+i*7+Math.sin(t*5+i)*2,hy+14+(i%2?5:0))}ctx.stroke();
 // braccia: lunghe, le mani si allungano verso di te; a terra quando crolla
 for(let k=0;k<2;k++){const q=ph*0.5+k*Math.PI,ax=cx+w*0.36,ay=cy+h*0.08+k*3;let tx=x-12-k*6,ty=fl-60+Math.sin(q)*36+(k?10:0);tx+=(cx-14-k*34-tx)*c;ty+=(fl-5-ty)*c;
  const p=kIK(ax,ay,tx,ty,58,60,1);limb(p,ax,ay,8,5);const aa=Math.atan2(p.ty-p.ey,p.tx-p.ex);
  for(let j=-1;j<=1;j++){const fa=aa+j*0.32,l=15-Math.abs(j)*2;ctx.strokeStyle=BODY;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.tx,p.ty);ctx.quadraticCurveTo(p.tx+Math.cos(fa)*l*0.6,p.ty+Math.sin(fa)*l*0.6-2,p.tx+Math.cos(fa+0.5)*l,p.ty+Math.sin(fa+0.5)*l);ctx.stroke()}}
 // la gabbia
 ctx.save();ctx.translate(cx,cy);ctx.rotate(c*0.42+Math.sin(ph*2)*0.02*(1-c));
 ctx.fillStyle='rgba(2,1,1,0.88)';ctx.beginPath();ctx.moveTo(-w/2,h*0.5);ctx.lineTo(-w/2,-h*0.1);ctx.quadraticCurveTo(-w/2,-h*0.5,0,-h*0.62);ctx.quadraticCurveTo(w/2,-h*0.5,w/2,-h*0.1);ctx.lineTo(w/2,h*0.5);ctx.closePath();ctx.fill();
 // gli occhi nel buio: due punti rossi. Quando si apre, si spengono e non c'è niente
 const ea=fd?Math.max(0,1-fin/0.7):1;if(ea>0.02){ctx.save();ctx.globalCompositeOperation='lighter';for(const ex of[w*0.04,w*0.2]){const gl=ctx.createRadialGradient(ex,-h*0.08,0,ex,-h*0.08,9);gl.addColorStop(0,`rgba(255,70,45,${0.7*ea*(0.7+0.3*Math.sin(t*11))})`);gl.addColorStop(1,'rgba(255,70,45,0)');ctx.fillStyle=gl;ctx.fillRect(ex-9,-h*0.08-9,18,18)}ctx.restore()}
 ctx.strokeStyle=BODY;ctx.lineWidth=2.2;for(let i=-3;i<=3;i++){const bx=i*w/7;ctx.beginPath();ctx.moveTo(bx,h*0.5);ctx.quadraticCurveTo(bx*1.06,-h*0.12,bx*0.18,-h*0.66);ctx.stroke()}
 ctx.beginPath();ctx.ellipse(0,h*0.5,w/2,4.5,0,0,6.2832);ctx.stroke();ctx.beginPath();ctx.ellipse(0,-h*0.08,w/2,h*0.1,0,0,6.2832);ctx.stroke();
 ctx.beginPath();ctx.arc(0,-h*0.7,5.5,0,6.2832);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-h*0.76);ctx.quadraticCurveTo(7,-h*0.9,0,-h*0.96);ctx.stroke();
 ctx.strokeStyle=RIM;ctx.lineWidth=0.8;for(let i=-3;i<=3;i+=2){const bx=i*w/7+1;ctx.beginPath();ctx.moveTo(bx,h*0.5);ctx.quadraticCurveTo(bx*1.06,-h*0.12,bx*0.18,-h*0.66);ctx.stroke()}
 // porticina: sbatte finché corre, poi si spalanca
 const open=fd?0.35+1.25*sstep(0,0.9,fin):0.22+0.2*Math.sin(t*9+ph);
 ctx.save();ctx.translate(w/2,0);ctx.rotate(-open);ctx.strokeStyle=BODY;ctx.lineWidth=2;ctx.strokeRect(0,-h*0.05,15,h*0.42);ctx.lineWidth=1.2;ctx.beginPath();for(let i=1;i<4;i++){ctx.moveTo(i*3.75,-h*0.05);ctx.lineTo(i*3.75,h*0.37)}ctx.stroke();ctx.strokeStyle=RIM;ctx.lineWidth=0.8;ctx.strokeRect(0,-h*0.05,15,h*0.42);ctx.restore();
 // il mazzo di chiavi appeso
 ctx.strokeStyle=BODY;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(-w*0.3,h*0.5+4,3.2,0,6.2832);ctx.stroke();
 for(let i=0;i<3;i++){const a=1.2+i*0.5+Math.sin(ph*1.5+i)*0.22*(1-c),kx=-w*0.3+Math.cos(a)*11,ky=h*0.5+4+Math.sin(a)*11;ctx.beginPath();ctx.moveTo(-w*0.3,h*0.5+7);ctx.lineTo(kx,ky);ctx.stroke();ctx.fillStyle=BODY;ctx.beginPath();ctx.arc(kx,ky,2,0,6.2832);ctx.fill()}
 ctx.restore();
 // quando crolla: sbarre sparse sul pavimento e polvere
 if(c>0.6){const k=sstep(0.6,1,c);ctx.strokeStyle=BODY;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<7;i++){const bx=cx-70+i*26+((i*37)%11),by=fl-2-(i%3);ctx.moveTo(bx,by);ctx.lineTo(bx+22*k,by-2+((i*7)%5))}ctx.stroke();
  ctx.strokeStyle=RIM;ctx.lineWidth=0.7;ctx.beginPath();for(let i=0;i<7;i++){const bx=cx-70+i*26+((i*37)%11),by=fl-3-(i%3);ctx.moveTo(bx,by);ctx.lineTo(bx+22*k,by-2+((i*7)%5))}ctx.stroke()}
 ctx.restore()}

// la lancetta dei secondi, enorme: avanza a scatti. Quando il tempo finisce, si ferma e cade
function drawHand(ctx,g,s){
 const fl=12*T,t=g.time,fin=s.fin>=0,f=fin?s.fin:0,x=fin?s.fxp:s.x,top=-40;
 const fall=fin?sstep(0.9,1.8,f):0,al=fin?1-sstep(3.2,4.4,f):1;if(al<=0.01)return;
 ctx.save();ctx.globalAlpha=al;
 // la scia scura dietro la lancetta
 if(!fin){const gr=ctx.createLinearGradient(x-260,0,x,0);gr.addColorStop(0,'rgba(2,2,3,0)');gr.addColorStop(1,'rgba(2,2,3,0.96)');ctx.fillStyle=gr;ctx.fillRect(x-260,top,260,fl-top+40)}
 ctx.translate(x,fl);ctx.rotate(-fall*1.5708);
 const h=fl-top;
 ctx.fillStyle='#030304';ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(-6,-h*0.78);ctx.lineTo(0,-h-14);ctx.lineTo(6,-h*0.78);ctx.lineTo(9,0);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.arc(0,-h*0.22,16,0,6.2832);ctx.fill();   // il contrappeso
 ctx.beginPath();ctx.arc(0,-h*0.62,10,0,6.2832);ctx.fill();    // l'occhiello
 ctx.strokeStyle='rgba(235,205,160,0.45)';ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(5.4,-h*0.78);ctx.lineTo(0.6,-h-12);ctx.stroke();
 ctx.beginPath();ctx.arc(0,-h*0.22,16,-0.9,0.5);ctx.stroke();
 ctx.fillStyle='rgba(60,50,40,0.9)';ctx.beginPath();ctx.arc(0,-h*0.62,4.5,0,6.2832);ctx.fill();
 ctx.restore()}

registerMechanic('chase',{
 init(g,d){return{x0:d.x0*T,x1:d.x1*T,sp:d.speed||98,lead:(d.lead||7)*T,kind:d.kind||'noise',on:false,done:false,x:0,t:0,prox:0,out:0,ph:0,fin:-1,fxp:0}},
 contrib(g,s){return s.on?{rate:5*s.prox,expo:0.5*s.prox}:{rate:0,expo:0}},
 update(g,dt,s){
  if(g.state==='collapse'){s.on=false;s.done=false;s.out=0;s.fin=-1;g.focus=null}
  if(s.out>0)s.out=Math.max(0,s.out-dt*0.8);
  if(s.kind==='lancetta'&&s.fin>=0&&(g.state==='play'||g.state==='exit')){ // la lancetta si ferma, esita, e cade all'indietro
   const was=s.fin;s.fin+=dt;g.T=Math.max(0,g.T-dt*14);
   if(was<0.3&&s.fin>=0.3)Snd.creak(70,40,0.08,1.4);
   if(was<1.7&&s.fin>=1.7){Snd.boom(0.8);Snd.crack();g.jolt=Math.max(g.jolt||0,6);for(let i=0;i<20;i++)fxAdd('dust',s.fxp-40+(Math.random()-.5)*90,12*T-4,(Math.random()-.5)*80,-Math.random()*36,1.2,3)}
   if(was<3.4&&s.fin>=3.4)Snd.chime();
   g.focus={x:s.fxp-30,k:sstep(0.1,0.6,s.fin)*(1-sstep(3.0,4.2,s.fin))};if(s.fin>4.4)g.focus=null}
  else if(s.fin>=0&&(g.state==='play'||g.state==='exit')){ // il Custode crolla: la camera lo inquadra un attimo
   const was=s.fin;s.fin+=dt;
   if(was<0.05&&s.fin>=0.05)Snd.creak(90,45,0.1,1.3);
   if(was<0.9&&s.fin>=0.9){Snd.boom(0.7);Snd.crack();g.jolt=Math.max(g.jolt||0,5);for(let i=0;i<22;i++)fxAdd('dust',s.fxp-70+(Math.random()-.5)*70,12*T-6,(Math.random()-.5)*90,-Math.random()*40,1.2,3)}
   g.focus={x:s.fxp-40,k:sstep(0.1,0.6,s.fin)*(1-sstep(2.4,3.2,s.fin))};if(s.fin>3.4)g.focus=null}
  if(g.state!=='play')return;
  const P=g.P,pc=P.x+6;
  if(pc<s.x0-30){s.on=false;s.done=false;s.fin=-1}
  if(!s.on&&!s.done&&pc>=s.x0&&pc<s.x1-90){s.on=true;s.x=pc-s.lead;s.t=0;s.pg=0;if(s.kind!=='noise'){Snd.rumble();Snd.boom(0.7)}g.jolt=Math.max(g.jolt||0,4)}
  if(!s.on)return;
  s.t+=dt;{let tf=1;if(s.kind==='lancetta'){const q=s.t/1.1,qi=Math.floor(q),ph=q-qi;tf=ph<0.4?0.1:1.6;if(qi!==s.tq){s.tq=qi;Snd.thud(0.8);Snd.clock(0.5);g.jolt=Math.max(g.jolt||0,2+2*clamp(s.prox,0,1));for(let i=0;i<4;i++)fxAdd('dust',s.x+4,12*T-2,(Math.random()-.5)*50,-Math.random()*22,0.7,2)}}s.x+=s.sp*Math.min(1,s.t/1.2)*dt*tf}if(s.kind==='keeper'){s.ph+=dt*(5+3*clamp(s.prox,0,1));s.kt=(s.kt||0)-dt;if(s.kt<=0){s.kt=0.5;Snd.keys()}}
  const gap=pc-s.x;s.prox=clamp(1-gap/(8*T),0,1);
  g.jolt=Math.max(g.jolt||0,s.prox*s.prox*2.2);
  if(gap<10){collapse(s.kind==='bars'||s.kind==='keeper'||s.kind==='lancetta'?'crush':s.kind==='dark'?'panic':'noise');return}
  if(pc>=s.x1){s.on=false;s.done=true;s.out=s.kind==='keeper'||s.kind==='lancetta'?0:1;if(s.kind==='keeper'||s.kind==='lancetta'){s.fin=0;s.fxp=s.x}Snd.chime()}
 },
 // la causa del rumore che arriva: una tromba da cantiere sul palo. Prima si accende, poi urla e il muro nasce da lì
 drawBack(ctx,g,s){
  if(s.kind!=='noise')return;
  const hx=s.x0-s.lead,gy=12*T,top=gy-7.2*T;if(s.x0<g.camX-60||hx>g.camX+W/sc+60)return;
  // il filo teso: dal palo della tromba fino a un picchetto sul sentiero. Quando lo urti, scatta la tromba.
  {const fired=s.on||s.done||s.out>0,px=s.x0;ctx.save();ctx.strokeStyle='rgba(8,8,9,0.9)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(hx+2,gy-3);
   if(!fired){ctx.lineTo(px,gy-3.5)}else{ctx.quadraticCurveTo(hx+(px-hx)*0.5,gy-1+Math.sin(g.time*9)*1.5,px-26,gy-2)}ctx.stroke();
   ctx.fillStyle='#050606';ctx.save();ctx.translate(px,gy);if(fired)ctx.rotate(-0.9);ctx.fillRect(-1.2,-8,2.4,8);ctx.beginPath();ctx.arc(0,-8.6,2.2,0,6.2832);ctx.fill();ctx.restore();
   if(!fired){ctx.fillStyle='rgba(215,222,224,0.35)';ctx.fillRect(px-0.6,gy-8.4,1.2,1.2)}ctx.restore()}
  if(hx<g.camX-60)return;
  const t=g.time,pc=g.P.x+6,near=clamp(1-(s.x0-pc)/(10*T),0,1),blare=s.on&&s.t<5?1-s.t/5:0;
  ctx.save();ctx.fillStyle='#050606';ctx.fillRect(hx-2,top,4,gy-top);ctx.fillRect(hx-9,gy-4,18,4);
  ctx.fillRect(hx-5,top-5,10,10);
  for(let k=0;k<2;k++){const y=top-3+k*7;ctx.beginPath();ctx.moveTo(hx+4,y);ctx.lineTo(hx+17,y-4.5);ctx.lineTo(hx+17,y+4.5);ctx.lineTo(hx+4,y+2);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(220,226,228,0.22)';ctx.fillRect(hx+4,y-0.3,13,0.7);ctx.fillStyle='#050606'}
  const lamp=s.on?0.5+0.5*Math.sin(t*14):near*(0.5+0.5*Math.sin(t*3+near*6))*0.9;
  if(lamp>0.05){const gl=ctx.createRadialGradient(hx,top-9,0,hx,top-9,34);gl.addColorStop(0,`rgba(235,60,40,${0.6*lamp})`);gl.addColorStop(1,'rgba(235,60,40,0)');ctx.fillStyle=gl;ctx.fillRect(hx-36,top-46,72,72);ctx.fillStyle=`rgba(255,${90+60*lamp|0},60,${0.5+0.5*lamp})`;ctx.beginPath();ctx.arc(hx,top-9,2.2,0,6.2832);ctx.fill()}
  if(blare>0){for(let k=0;k<4;k++){const ph=((s.t*1.1+k/4)%1),r=8+ph*130;ctx.strokeStyle=`rgba(225,228,225,${0.4*(1-ph)*blare})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(hx+10,top,r,-0.9,0.9);ctx.stroke()}}
  ctx.restore();
 },
 drawFront(ctx,g,s){
  if(s.kind==='lancetta'){if(s.on||s.fin>=0)drawHand(ctx,g,s);return}
  if(s.kind==='keeper'){if(s.on||s.fin>=0)drawKeeper(ctx,g,s);return}
  if(!s.on&&s.out<=0)return;
  const t=g.time,al=s.on?1:s.out,x=s.x,top=-60,bot=g.L.h*T+60,w=s.kind==='bars'?70:150;
  if(x+10<g.camX-20)return;
  ctx.save();ctx.globalAlpha=al;
  const gr=ctx.createLinearGradient(x-w,0,x+6,0);
  if(s.kind==='bars'){gr.addColorStop(0,'rgba(6,6,8,0)');gr.addColorStop(1,'rgba(6,6,8,0.78)')}
  else if(s.kind==='noise'){gr.addColorStop(0,'rgba(4,4,6,0)');gr.addColorStop(1,'rgba(4,4,6,0)')}
  else{gr.addColorStop(0,'rgba(4,4,6,0)');gr.addColorStop(0.7,'rgba(4,4,6,0.9)');gr.addColorStop(1,'rgba(2,2,3,1)')}
  ctx.fillStyle=gr;ctx.fillRect(x-w,top,w+6,bot-top);
  if(s.kind==='noise'){
   // un'eco: l'onda della tromba che torna indietro, ripetuta sempre più debole e sempre più vicina
   const cy=g.camY+H/sc*0.5,ry=H/sc*0.62;
   for(let i=0;i<9;i++){
    const fx=x+4-i*i*1.6-i*9,pul=0.55+0.45*Math.sin(t*7-i*1.1),fall=(1-i/9)*pul,th=(i===0?3.4:2.4-i*0.12),wob=Math.sin(t*5+i*1.7)*1.4;
    for(let d=0;d<3;d++){   // ogni onda è triplicata, come un suono che rimbalza
     ctx.strokeStyle=`rgba(${d===1?232:150},${d===1?232:150},${d===1?226:146},${(d===1?0.72:0.3)*fall})`;ctx.lineWidth=Math.max(0.6,th-d*0.5);
     {const rx=70+i*9;ctx.beginPath();ctx.ellipse(fx-d*3.5+wob-rx,cy,rx,ry,0,-0.95,0.95);ctx.stroke()}}
   }
  }else if(s.kind==='dark'){
   for(let k=0;k<7;k++){const ey=(0.18+0.12*k)*g.L.h*T%(g.L.h*T),ex=x-18-k*14-Math.sin(t*0.8+k)*6,bl=((t*0.7+k*1.3)%3)<0.12?0.1:1;
    ctx.fillStyle=`rgba(225,225,205,${0.5*bl})`;for(const dx of[-3.5,3.5]){ctx.beginPath();ctx.ellipse(ex+dx,ey,1.7,2.4*bl,0,0,6.2832);ctx.fill()}}
  }else{
   ctx.fillStyle='rgba(8,8,10,0.95)';for(let bx=x-w;bx<=x+4;bx+=14){const sw=Math.sin(t*3+bx*0.2)*0.8;ctx.fillRect(bx+sw,top,3.2,bot-top)}
   ctx.fillStyle='rgba(200,205,210,0.12)';for(let bx=x-w;bx<=x+4;bx+=14)ctx.fillRect(bx+0.4,top,0.8,bot-top);
   ctx.fillStyle='rgba(8,8,10,0.95)';ctx.fillRect(x-w,g.L.h*T*0.28,w+6,3);ctx.fillRect(x-w,g.L.h*T*0.62,w+6,3);
  }
  ctx.restore();
 }
});

/* ===== Meccanica: sciame di echi =====
   Nel tunnel basso gli echi avanzano verso di te e ti bloccano. Ferma e respira: si sciolgono uno alla volta. */
registerMechanic('swarm',{
 init(g,d){return{x0:d.x0*T,x1:d.x1*T,n:d.n||4,ents:[],on:false,acc:0,touch:0,prox:0,done:false,prog:0,snd:0}},
 update(g,dt,s){
  const P=g.P,pc=P.x+6;
  if(g.state!=='play'){if(g.state==='collapse'){s.on=false;s.ents=[];s.done=false}return}
  if(pc<s.x0-30){s.on=false;s.ents=[];s.acc=0;s.done=false}
  if(!s.on&&!s.done&&pc>=s.x0+10&&pc<s.x1-60){
   s.on=true;s.acc=0;s.ents=[];
   for(let k=0;k<s.n;k++)s.ents.push({x:Math.min(s.x1-14,pc+110+k*34),y:P.y+2,w:10,h:21,f:-1,o:null,d:2+k,a:1,dying:0,ph:k*1.7});
  }
  s.touch=0;s.prox=0;
  if(!s.on)return;
  if(g.guided){s.acc+=dt}else s.acc=Math.max(0,s.acc-dt*1.5);
  s.prog=Math.min(1,s.acc/2.2);
  const live=s.ents.filter(e=>!e.dying);
  if(s.acc>=2.2&&live.length){
   let n=live[0];for(const e of live)if(e.x<n.x)n=e;
   n.dying=1;s.acc=0;Snd.chime();
   for(let i=0;i<10;i++)fxAdd('mote',n.x+5,n.y+10,(Math.random()-0.5)*30,-10-Math.random()*20,1.2,2);
  }
  let front=P.x+P.w+1,blk=null;
  for(const e of s.ents){
   if(e.dying){e.a-=dt*1.1;continue}
   e.y=P.y+2;
   if(!g.guided)e.x-=20*dt;
   if(e.x<front){e.x=front}
   front=Math.max(front,e.x+11);if(!blk)blk=e;
  }
  if(blk&&P.x+P.w>blk.x-1){P.x=blk.x-1-P.w;if(P.vx>0)P.vx=0} // gli echi ti sbarrano la strada
  s.ents=s.ents.filter(e=>e.a>0);
  for(const e of s.ents)if(!e.dying){g.xe.push(e);const gp=e.x-(P.x+P.w);s.prox=Math.max(s.prox,clamp(1-(gp-2)/50,0,1));if(ov(P,e)||gp<4)s.touch=1}
  if(s.touch){ // le mani degli echi ti stringono: tremore, brividi e panico
   g.jolt=Math.max(g.jolt||0,1.1);s.snd-=dt;if(s.snd<=0){s.snd=0.55;Snd.note(147,0.05,1.2,'sawtooth',0.5,null,420)}
   if(Math.random()<dt*14)fxAdd('mote',P.x+6+P.face*6,P.y+6+Math.random()*12,P.face*(4+Math.random()*10),-4-Math.random()*8,0.7,1.6)}
  if(!s.ents.length){s.on=false;s.done=true;Snd.chime()}
 },
 contrib(g,s){return s.on?{rate:3*s.prox+(s.touch?9:0),expo:0.25*s.prox+(s.touch?0.5:0)}:{rate:0,expo:0}},
 drawBack(ctx,g,s){
  const t=g.time;
  for(const e of s.ents){
   const cx=e.x+5,cy=e.y+11,al=Math.max(0,e.a);
   const hz=ctx.createRadialGradient(cx,cy,0,cx,cy,30);hz.addColorStop(0,`rgba(58,44,112,${0.38*al})`);hz.addColorStop(1,'rgba(58,44,112,0)');
   ctx.fillStyle=hz;ctx.fillRect(cx-30,cy-30,60,60);
   if(!e.dying&&s.on){const gp=e.x-(g.P.x+g.P.w),k=clamp(1-gp/40,0,1);if(k>0.05){ctx.strokeStyle=`rgba(175,160,255,${0.55*k})`;ctx.lineWidth=1.4;ctx.lineCap='round';for(let j=0;j<2;j++){const ay=e.y+6+j*5;ctx.beginPath();ctx.moveTo(e.x+1,ay);ctx.quadraticCurveTo(e.x-8*k,ay+Math.sin(t*9+j+e.ph)*3,e.x-(10+14*k),ay+3+Math.sin(t*7+e.ph)*2);ctx.stroke()}}}
   ctx.save();ctx.globalAlpha=0.9*al;ctx.translate(e.x+5,e.y+21+Math.sin(t*3+e.ph)*0.6);ctx.scale(e.f,1);
   drawRig(STAND,'#17132f','#100d24','rgba(205,195,255,0.85)',{sw:0,hd:0},{t:t,k:0.2});ctx.restore();
  }
  if(s.on&&s.acc>0.05){const P=g.P;ctx.strokeStyle='rgba(190,175,255,0.75)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(P.x+6,P.y-8,7,-1.5708,-1.5708+6.2832*s.prog);ctx.stroke()}
  if(s.touch){ctx.strokeStyle='rgba(170,150,255,0.6)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(g.P.x+6,g.P.y+12,16+Math.sin(t*20)*2,0,6.2832);ctx.stroke()}
 }
});

/* ===== Meccanica: corrente d'aria =====
   Colonne di vento visibili con palloncini: sollevano il bambino finché non esce dalla cima. Il controllo orizzontale resta. */
// pistoni schiaccia (stile Limbo): salgono, tremano, poi precipitano. Tra un pistone e l'altro c'è un varco in cui ripararsi.
registerMechanic('press',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{list:d.map(o=>({x:o.x*T,w:(o.w||2)*T,per:o.per||3.2,ph:o.ph||0,top:(o.top||3)*T,fl:(o.floor||12)*T,yb:0,u:0,warned:false,hit:false}))}},
 update(g,dt,s){
  for(const c of s.list){
   const u=(((g.time+c.ph)%c.per)+c.per)%c.per/c.per,rest=c.fl-96;let yb=rest,mv=false;
   if(u<0.55){c.warned=false;c.hit=false}
   else if(u<0.74){if(!c.warned){c.warned=true;if(Math.abs(g.P.x-c.x)<10*T)Snd.creak(60,90,0.08,0.9)}}
   else if(u<0.80){const k=(u-0.74)/0.06;yb=lerp(rest,c.fl,k*k);mv=true}
   else if(u<0.90){yb=c.fl;if(!c.hit){c.hit=true;if(Math.abs(g.P.x-c.x)<12*T){Snd.boom(0.7);g.jolt=Math.max(g.jolt||0,2.2)}for(let k=0;k<7;k++)fxAdd('dust',c.x+Math.random()*c.w,c.fl-2,(Math.random()-.5)*50,-10-Math.random()*16,0.9,3+Math.random()*3)}}
   else{const k=(u-0.90)/0.10;yb=lerp(c.fl,rest,k*k*(3-2*k))}
   c.yb=yb;c.u=u;
   if(!mv)g.xs.push({x:c.x,y:c.top,w:c.w,h:Math.max(1,yb-c.top)});
   if(mv&&g.state==='play'){const P=g.P;if(P.x+P.w-2>c.x&&P.x+2<c.x+c.w&&P.y+2<yb&&P.y+P.h-2>c.top){collapse('crush',{pin:c.fl});return}}
  }
 },
 drawFront(ctx,g,s){
  for(const c of s.list){if(c.x<g.camX-80||c.x>g.camX+W/sc+80)continue;
   const warn=c.u>=0.55&&c.u<0.74?sstep(0.55,0.74,c.u):0,sh=warn*(Math.random()-.5)*2.2,x=c.x+sh,w=c.w,yb=c.yb;
   if(warn>0){ctx.fillStyle='rgba(0,0,0,'+(0.32*warn)+')';ctx.fillRect(c.x-3,c.fl-3,w+6,3)}
   ctx.fillStyle='#101416';ctx.fillRect(x,c.top-4,w,yb-c.top+4);
   ctx.fillStyle='#181e21';ctx.fillRect(x+w/2-3,c.top-4,6,yb-c.top-14);
   ctx.fillStyle='rgba(210,222,228,0.14)';ctx.fillRect(x,c.top,1.2,yb-c.top);ctx.fillRect(x+w-1.2,c.top,1.2,yb-c.top);
   ctx.fillStyle='#07090a';ctx.beginPath();for(let i=0;i<w;i+=6){ctx.moveTo(x+i,yb);ctx.lineTo(x+i+3,yb+7);ctx.lineTo(x+i+6,yb)}ctx.fill();
   if(warn>0){ctx.fillStyle='rgba(255,110,70,'+(0.5*warn)+')';ctx.fillRect(x,yb-1.5,w,1.5)}
  }
 }
});
// blocco che cade dal soffitto: un innesco invisibile, un secondo di avviso (polvere e scricchiolio), poi crolla e si frantuma
registerMechanic('drop',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{list:d.map(o=>({t:o.t*T,x:o.x*T,w:(o.w||3)*T,h:(o.h||2)*T,top:(o.top||3)*T,fl:(o.floor||12)*T,st:'armed',tm:0,y:0,vy:0}))}},
 update(g,dt,s){
  const P=g.P;
  for(const c of s.list){
   if(c.st==='gone')continue;
   if(c.st==='armed'){if(g.state==='play'&&P.x+6>c.t&&P.x<c.x+c.w){c.st='warn';c.tm=0;Snd.creak(50,80,0.1,1.1)}continue}
   c.tm+=dt;
   if(c.st==='warn'){
    c.y=c.top-c.h+Math.min(6,c.tm*8);
    if(Math.random()<dt*30)fxAdd('dust',c.x+Math.random()*c.w,c.top+1,(Math.random()-.5)*10,10+Math.random()*20,0.8,2+Math.random()*2);
    if(c.tm>0.8){c.st='fall';c.vy=0;c.tm=0}
   }
   if(c.st==='fall'){
    c.vy+=2400*dt;c.y+=c.vy*dt;
    if(g.state==='play'&&P.x+P.w-2>c.x&&P.x+2<c.x+c.w&&P.y+2<Math.min(c.y+c.h,c.fl)&&P.y+P.h-2>c.y){collapse('crush',{pin:c.fl,wait:()=>c.st!=='fall'});return}
    if(c.y+c.h>=c.fl){c.y=c.fl-c.h;c.st='rest';c.tm=0;if(Math.abs(P.x-c.x)<12*T){Snd.boom(0.9);g.jolt=Math.max(g.jolt||0,2.6)}
     for(let k=0;k<9;k++)fxAdd('dust',c.x+Math.random()*c.w,c.fl-2,(Math.random()-.5)*70,-10-Math.random()*20,1,3+Math.random()*3)}

   }
   if(c.st==='rest'&&c.tm>0.7){c.st='gone';for(let k=0;k<14;k++)fxAdd('frag',c.x+Math.random()*c.w,c.fl-4-Math.random()*c.h,(Math.random()-.5)*120,-60-Math.random()*60,1.2,2+Math.random()*3);Snd.crack()}
   if(c.st==='rest')g.xs.push({x:c.x,y:c.y,w:c.w,h:c.h});
  }
 },
 drawFront(ctx,g,s){
  for(const c of s.list){if(c.st==='gone'||c.x<g.camX-80||c.x>g.camX+W/sc+80)continue;
   if(c.st==='armed'){ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(c.x+3,c.top,c.w-6,1.5);continue}
   ctx.save();ctx.beginPath();ctx.rect(c.x-4,c.top,c.w+8,c.fl-c.top);ctx.clip();
   const sh=c.st==='warn'?(Math.random()-.5)*2.2:0,x=c.x+sh,y=c.y;
   ctx.fillStyle='#14181a';ctx.fillRect(x,y,c.w,c.h);ctx.fillStyle='rgba(210,222,228,0.16)';ctx.fillRect(x,y,c.w,1.4);ctx.fillRect(x,y,1.2,c.h);
   ctx.strokeStyle='rgba(0,0,0,0.7)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+c.w*0.3,y);ctx.lineTo(x+c.w*0.42,y+c.h*0.45);ctx.lineTo(x+c.w*0.3,y+c.h*0.8);ctx.moveTo(x+c.w*0.7,y+c.h*0.2);ctx.lineTo(x+c.w*0.6,y+c.h);ctx.stroke();
   ctx.restore()}
 }
});
registerMechanic('ladder',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){const list=(Array.isArray(d)?d:[d]).map(o=>({x:o.x,cx:o.x*T+T/2,top:o.top,bot:o.bot,dir:o.dir||1}));g.ladders=list;return{list}},
 update(){},
 drawBack(ctx,g,s){
  if(g.L.wells)for(const w of g.L.wells){const x=w.x0*T,y=12*T,h=g.L.h*T-y,gr=ctx.createLinearGradient(0,y,0,y+h*0.55);gr.addColorStop(0,'rgba(3,4,5,0)');gr.addColorStop(1,'rgba(3,4,5,0.9)');ctx.fillStyle=gr;ctx.fillRect(x,y,(w.x1-w.x0)*T,h)}
  for(const l of s.list){if(l.cx<g.camX-30||l.cx>g.camX+W/sc+30)continue;
   const y0=l.top*T-9,y1=l.bot*T;ctx.save();
   ctx.fillStyle='#2a353a';ctx.fillRect(l.cx-5,y0,2.2,y1-y0);ctx.fillRect(l.cx+3,y0,2.2,y1-y0);
   for(let y=y0+7;y<y1-2;y+=8)ctx.fillRect(l.cx-5,y,10.2,1.8);
   ctx.fillStyle='rgba(205,220,226,0.30)';ctx.fillRect(l.cx-5,y0,0.8,y1-y0);ctx.fillRect(l.cx+3,y0,0.8,y1-y0);
   ctx.restore()}
 }
});
registerMechanic('wind',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{z:(Array.isArray(d)?d:[d]).map(o=>({x:o.x*T,w:(o.w||5)*T,top:o.top*T,bot:(o.bot||12)*T,ph:hash(o.x)*6,on:0}))}},
 update(g,dt,s){
  const P=g.P;if(g.state!=='play')return;
  const pc=P.x+6,py=P.y+12;
  for(const z of s.z){
   const inx=pc>z.x&&pc<z.x+z.w&&P.y<z.bot&&P.y>z.top-40;
   z.on+=((inx?1:0)-z.on)*Math.min(1,dt*6);
   if(!inx)continue;
   const k=clamp((P.y-(z.top-40))/50,0,1);   // si spegne vicino alla cima
   const tv=-125*k;
   if(P.vy>tv)P.vy=tv-25*k;
   P.on=false;
  }
 },
 drawBack(ctx,g,s){
  const t=g.time;
  for(const z of s.z){
   const h=z.bot-z.top;
   const gr=ctx.createLinearGradient(0,z.bot,0,z.top);gr.addColorStop(0,'rgba(210,235,255,0.0)');gr.addColorStop(0.3,`rgba(210,235,255,${0.10+0.08*z.on})`);gr.addColorStop(1,'rgba(210,235,255,0)');
   ctx.fillStyle=gr;ctx.fillRect(z.x,z.top,z.w,h);
   ctx.lineWidth=1;
   for(let i=0;i<7;i++){const f=(t*0.35+i*0.143+z.ph)%1,x=z.x+z.w*(0.1+0.8*((i*0.37+z.ph)%1))+Math.sin(t*1.5+i)*4,y=z.bot-f*h;
    ctx.strokeStyle=`rgba(110,125,150,${0.32*Math.sin(f*3.14)})`;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+3,y-9,x,y-18);ctx.stroke()}
   for(let i=0;i<3;i++){const f=(t*0.12+i/3+z.ph)%1,x=z.x+z.w*(0.2+0.3*i)+Math.sin(t*0.9+i*2)*6,y=z.bot-20-f*(h-30);
    ctx.strokeStyle=`rgba(200,210,225,${0.5*Math.sin(f*3.14)})`;ctx.beginPath();ctx.moveTo(x,y+8);ctx.quadraticCurveTo(x+2,y+14,x-1,y+22);ctx.stroke();
    ctx.fillStyle=['#c9aab4','#a9bccb','#d3c8a0'][i];ctx.globalAlpha=0.85*Math.sin(f*3.14);ctx.beginPath();ctx.ellipse(x,y,5.5,7,0,0,6.2832);ctx.fill();ctx.globalAlpha=1}
  }
 }
});

/* ===== Meccanica: paura (evitamento) =====
   Masse che bloccano il passaggio. Se resti vicino e fermo si restringono (respirare le scioglie più in fretta).
   Se scappi voltando loro le spalle, ricrescono: tranne dove una cassa occupa il loro posto. */
registerMechanic('fear',{
 init(g,d){return{a:d.map(o=>({once:!!o.once,x:o.x*T,bot:o.y*T,w:(o.w||1)*T,h:(o.h||3)*T,size:1,ph:hash(o.x)*6,near:0,shk:0})),cp:-1,saved:null,dead:false}},
 rect(f,sz){const hh=f.h*sz;return{x:f.x,y:f.bot-hh,w:f.w,h:hh}},
 update(g,dt,s){
  const P=g.P,pc=P.x+6,py=P.y+12;
  if(s.cp!==g.cpIdx){s.cp=g.cpIdx;const cx=g.cps[g.cpIdx].x*T;for(const f of s.a)if(f.x+f.w<cx)f.size=0;s.saved=s.a.map(f=>f.size)}
  if(g.state==='collapse')s.dead=true;
  if(s.dead&&g.state==='play'){s.dead=false;s.a.forEach((f,i)=>{f.size=s.saved[i]})}
  for(const f of s.a){
   const cx=f.x+f.w/2,dx=pc-cx,d=Math.abs(dx),dy=Math.abs(py-(f.bot-f.h/2));
   f.near=(d<4.5*T&&dy<3.2*T&&f.size>0)?1-d/(4.5*T):0;f.shk=Math.max(0,f.shk-dt);
   if(g.state==='play'){
    if(f.near>0&&Math.abs(P.vx)<20&&P.mode==='normal'){const was=f.size;f.size=Math.max(0,f.size-dt*(g.guided?0.3:0.085));
     if(was>=0.12&&f.size<0.12){f.size=0;Snd.chime();g.T=Math.max(0,g.T-8);for(let k=0;k<26;k++)fxAdd('smoke',f.x+Math.random()*f.w,f.bot-Math.random()*f.h*0.4,(Math.random()-.5)*20,-10-Math.random()*20,1.2,2+Math.random()*2.5)}}
    else if(!(f.once&&f.size<0.12)&&f.size<1&&d>6*T&&Math.sign(P.vx)===Math.sign(dx)&&Math.abs(P.vx)>40){
     const r=MECH.fear.rect(f,1);if(![P,...g.boxes].some(e=>ov(e,r))){const was=f.size;f.size=Math.min(1,f.size+dt*0.3);f.shk=0.3;if(was<0.12&&f.size>=0.12)Snd.rumble()}}
   }
   if(f.size>=0.12){const r=MECH.fear.rect(f,f.size);g.xs.push(r);g.xe.push(r)}
  }
 },
 contrib(g,s){let rate=0,expo=0;for(const f of s.a)if(f.size>=0.12&&f.near>0){rate+=(g.guided?1.2:5)*f.near*(0.5+0.5*f.size);expo=Math.max(expo,0.35*f.near)}return{rate,expo}},
 drawBack(ctx,g,s){
  const t=g.time;
  for(const f of s.a){if(f.size<0.02)continue;const r=MECH.fear.rect(f,Math.max(f.size,0.05)),j=(f.near*1.2+f.shk*3)*(Math.random()-.5);
   ctx.save();ctx.translate(j,0);ctx.fillStyle='#070606';ctx.beginPath();ctx.moveTo(r.x,r.y+r.h);
   const n=Math.max(3,Math.round(r.h/7));
   for(let i=0;i<=n;i++){const y=r.y+r.h-i*r.h/n;ctx.lineTo(r.x-3-Math.abs(Math.sin(i*2.1+f.ph+t*2))*4,y)}
   for(let i=0;i<=4;i++){const x=r.x+i*r.w/4;ctx.lineTo(x,r.y-3-Math.abs(Math.sin(i*1.7+f.ph-t*1.6))*6)}
   for(let i=n;i>=0;i--){const y=r.y+r.h-i*r.h/n;ctx.lineTo(r.x+r.w+3+Math.abs(Math.sin(i*1.9+f.ph-t*2.2))*4,y)}
   ctx.closePath();ctx.fill();
   const ne=Math.max(1,Math.round(r.h/22));
   for(let i=0;i<ne;i++){const ex=r.x+r.w*(0.3+0.4*hash(i+f.ph)),ey=r.y+6+i*(r.h-10)/Math.max(1,ne),bl=((t+i*1.3+f.ph)%3.7)<0.15?0.15:1;
    ctx.fillStyle='rgba(236,230,214,0.9)';ctx.beginPath();ctx.ellipse(ex,ey,2.6,1.9*bl,0,0,6.2832);ctx.fill();
    ctx.fillStyle=f.near>0.4?'#a8201a':'#070606';ctx.beginPath();ctx.arc(ex+Math.sign(g.P.x-ex)*0.8,ey,0.9,0,6.2832);ctx.fill()}
   ctx.restore();
  }
 }
});

/* ===== Meccanica: marea (panico) =====
   Vasche d'acqua: il livello dipende da leve/piastre, da un'onda o dall'ansia stessa.
   In acqua sei lento e puoi nuotare (salto ripetuto); con la testa sotto finisci il fiato. Le casse galleggiano. */
registerMechanic('tide',{
 init(g,d){const r={pools:d.map(o=>({abyss:!!o.abyss,heavy:!!o.heavy,x0:o.x0*T,x1:o.x1*T,lo:o.lo*T,hi:o.hi*T,lv:o.lo*T,levers:o.levers||[],plates:o.plates||[],wave:o.wave?o.per||10:0,panic:!!o.panic,inv:!!o.inv,sp:o.sp||24,ph:o.ph||0})),air:3,inW:0,sub:false,bub:0,grab:0};
  // l'acqua non può salire oltre la riva più bassa: altrimenti sembrerebbe un muro d'acqua sospeso
  const L=g.L,bank=c=>{let j=L.h-1;if(!L.at(c,j))return L.h*T;while(j>=0&&L.at(c,j))j--;return(j+1)*T};
  for(const p of r.pools){const m=Math.max(bank(Math.round(p.x0/T)-1),bank(Math.round(p.x1/T)))+1;p.hi=Math.max(p.hi,m);p.lo=Math.max(p.lo,m);p.lv=p.lo}
  return r},
 lvAt(s,x){for(const p of s.pools)if(x>=p.x0&&x<p.x1)return p.lv;return null},
 update(g,dt,s){
  const P=g.P;
  for(const p of s.pools){let tg=p.lo;
   if(p.levers.length||p.plates.length){let pw=p.levers.some(id=>g.levers.find(v=>v.id===id&&v.on))||p.plates.some(id=>g.plates.find(q=>q.id===id&&q.on));if(p.inv)pw=!pw;tg=pw?p.hi:p.lo}
   if(p.wave)tg=lerp(p.lo,p.hi,0.5-0.5*Math.cos((g.time+p.ph)/p.wave*6.2832));
   if(p.panic)tg=lerp(p.lo,p.hi,clamp((g.k-0.22)/0.7,0,1));
   const sp=p.wave?999:p.sp;p.lv+=clamp(tg-p.lv,-sp*dt,sp*dt);}
  for(const b of g.boxes){const lv=MECH.tide.lvAt(s,b.x+b.w/2);if(lv==null)continue;const c=b.y+b.h*0.6;if(c>lv)b.vy=Math.min(b.vy,(lv-c)*7)}
  const lv=MECH.tide.lvAt(s,P.x+6);
  s.inW=lv==null?0:clamp((P.y+P.h-lv)/P.h,0,1);s.sub=lv!=null&&P.y>lv+1;
  {const w=s.inW>0.25;if(g.state==='play'&&s.wasW!==undefined&&w!==s.wasW)Snd.plunge(w?1:0.6);s.wasW=w;Snd.inW=s.inW}
  if(g.state!=='play'){return}
  // il mare aperto: qualcosa sotto l'acqua afferra chi ci entra
  {const ap=s.pools.find(p=>p.abyss&&P.x+6>=p.x0&&P.x+6<p.x1);
   if(ap&&s.inW>0.1){if(!s.grab){Snd.tone(70,38,0.25,1.2,'sawtooth')}s.grab+=dt;P.vx*=1-4*dt;if(s.grab>0.9){s.grab=0;collapse('panic');return}}else s.grab=Math.max(0,s.grab-dt*2)}
  // salire su una cassa che galleggia: nuotandoci contro (o saltando) il bambino si arrampica sopra
  if(s.cl){const c=s.cl,b=c.b;c.t+=dt;const k=Math.min(1,c.t/0.34),tx=c.side>0?b.x+1:b.x+b.w-P.w-1;
   P.x=lerp(c.x0,tx,sstep(0.35,1,k));P.y=lerp(c.y0,b.y-P.h-0.01,sstep(0,0.7,k));P.vx=0;P.vy=0;P.buf=0;
   if(k>=1){s.cl=null;P.on=true;P.coy=0.1;dust(P,2)}return}
  if(s.inW>0.35&&P.mode==='normal'){const ax=Input.axis();
   for(const b of g.boxes){const blv=MECH.tide.lvAt(s,b.x+b.w/2);if(blv==null||b.y+b.h<blv+6)continue;
    const side=P.x+P.w<=b.x+2.5&&P.x+P.w>=b.x-2.5?1:P.x>=b.x+b.w-2.5&&P.x<=b.x+b.w+2.5?-1:0;
    if(!side||b.y>P.y+P.h-2||b.y<P.y+P.h-58)continue;
    const toward=ax===side;s.push=toward?(s.push||0)+dt:0;
    if((toward&&s.push>0.14)||(P.buf>0&&(toward||ax===0))){s.cl={b,t:0,side,x0:P.x,y0:P.y};s.push=0;P.buf=0;P.face=side;Snd.jump();
     for(let k=0;k<5;k++)fxAdd('dust',P.x+6,blv,(Math.random()-.5)*30,-12,0.4,1.2);return}}}
  if(s.inW>0&&P.mode==='normal'){
   const hp=s.pools.find(p=>P.x+6>=p.x0&&P.x+6<p.x1);P.vy-=GRAV*dt*(hp&&hp.heavy?0.55:1.18)*s.inW;P.vy*=1-2.2*dt*s.inW;P.vx*=1-1.8*dt*s.inW;
   if(P.buf>0&&s.inW>0.3){P.vy=-340;P.buf=0;Snd.swim();for(let k=0;k<4;k++)fxAdd('dust',P.x+6,lv,(Math.random()-.5)*30,-10,0.4,1.2)}
  }
  // sott'acqua sotto una cassa: scivola di lato per poter risalire
  if(s.sub)for(const b of g.boxes)if(b.x<P.x+P.w&&b.x+b.w>P.x&&b.y+b.h<=P.y+3&&b.y+b.h>P.y-8){moveX(P,Math.sign(P.x+6-(b.x+b.w/2)||1)*200*dt,false);P.hitX=false}
  if(s.sub){g.guided=false;s.air-=dt;s.bub-=dt;if(s.bub<0){s.bub=0.25;fxAdd('mote',P.x+6+(Math.random()-.5)*4,P.y+2,0,-26,0.8,0.8)}
   if(s.air<=0){s.air=3;collapse('panic')}}
  else s.air=Math.min(3,s.air+dt*2);
 },
 contrib(g,s){return s.inW>0.05?{rate:3+13*(s.sub?1:0)+2*s.inW+(s.grab?30:0),expo:0.15+0.5*(s.sub?1:0)}:{rate:0,expo:0}},
 drawPost(ctx,g,s){const t=g.time;
  for(const p of s.pools){if(!p.abyss)continue;ctx.save();ctx.globalCompositeOperation='lighter';
   for(let i=0;i<3;i++){const per=11+i*4,ph=((t+i*5.3)/per)%1,x=lerp(p.x1+40,p.x0-40,ph),y=p.lv+22+i*9+Math.sin(t*0.7+i)*3,f=Math.sin(ph*Math.PI)*(((t*0.9+i)%4)<0.15?0.1:1);
    if(x<p.x0+6||x>p.x1-6)continue;for(const dx of[-3.2,3.2]){const gl=ctx.createRadialGradient(x+dx,y,0,x+dx,y,7);gl.addColorStop(0,`rgba(255,45,30,${0.5*f})`);gl.addColorStop(1,'rgba(255,45,30,0)');ctx.fillStyle=gl;ctx.fillRect(x+dx-7,y-7,14,14);
     ctx.fillStyle=`rgba(255,90,60,${0.8*f})`;ctx.beginPath();ctx.ellipse(x+dx,y,1.5,0.9,0,0,6.2832);ctx.fill()}}
   ctx.restore()}},
 drawFront(ctx,g,s){
  const t=g.time,bot=g.L.h*T;
  for(const p of s.pools){const top=p.lv;if(top>=bot)continue;const amp=p.abyss?2.6:1;
   const gr=ctx.createLinearGradient(0,top,0,bot);gr.addColorStop(0,p.abyss?'rgba(10,18,22,0.9)':p.heavy?'rgba(22,40,48,0.78)':'rgba(40,78,88,0.55)');gr.addColorStop(1,p.abyss?'rgba(0,0,0,1)':'rgba(6,16,20,0.92)');ctx.fillStyle=gr;
   ctx.beginPath();ctx.moveTo(p.x0,bot);for(let x=p.x0;x<=p.x1;x+=6)ctx.lineTo(Math.min(x,p.x1),top+(Math.sin(x*0.08+t*2.2)*1.4+Math.sin(x*0.21-t*3)*0.6)*amp);ctx.lineTo(p.x1,top);ctx.lineTo(p.x1,bot);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(180,220,228,0.45)';ctx.lineWidth=0.9;ctx.beginPath();
   for(let x=p.x0;x<=p.x1;x+=6){const y=top+(Math.sin(x*0.08+t*2.2)*1.4+Math.sin(x*0.21-t*3)*0.6)*amp;if(x===p.x0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
  // tentacoli che afferrano
  if(s.grab>0){const P=g.P,a=clamp(s.grab/0.9,0,1),cx=P.x+6,lv=MECH.tide.lvAt(s,cx)||P.y+P.h;ctx.fillStyle='#020202';
   for(let i=0;i<4;i++){const ox=(i-1.5)*9,h=(18+i%2*10)*a,sw=Math.sin(t*6+i*2)*4;ctx.beginPath();ctx.moveTo(cx+ox-3,lv+8);ctx.quadraticCurveTo(cx+ox+sw,lv-h*0.5,cx+ox*0.3+sw*0.5,lv-h);ctx.quadraticCurveTo(cx+ox+sw+2,lv-h*0.4,cx+ox+3,lv+8);ctx.fill()}}
  if(s.air<2.95){const P=g.P,a=s.air/3;ctx.strokeStyle=a<0.35?'rgba(220,110,95,0.9)':'rgba(200,230,240,0.8)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(P.x+6,P.y-6,5,-1.5708,-1.5708+6.2832*a);ctx.stroke()}
 }
});

/* ===== Meccanica: lanterne (accettazione) =====
   Respira accanto a una lanterna spenta: si accende, diventa una luce sicura e costruisce un ponte. */
registerMechanic('lantern',{
 init(g,d){const a=d.map(o=>({x:o.x*T+12,y:o.y*T,lit:false,prog:0,tiles:o.tiles||[],key:o.key||null}));
  g.lbCols=new Set();for(const l of a)for(const t of l.tiles)for(let i=t[0];i<t[0]+t[2];i++){g.L.g[t[1]*g.L.w+i]=0;if(t[1]===12)g.lbCols.add(i)}return{a}},
 light(g,l,quiet){l.lit=true;l.prog=1;l.litT=quiet?-99:g.time;for(const t of l.tiles)for(let i=t[0];i<t[0]+t[2];i++)g.L.g[t[1]*g.L.w+i]=1;g.lamps.push({x:l.x,y:l.y,cp:false,noDraw:true});
  for(const m of g.mech)if(m.name==='eyes')for(const e of m.s)if(Math.abs(e.px-l.x)<10*T)e.calm=true;
  if(!quiet){Snd.chime();setTimeout(()=>Snd.chime(),350);g.T=Math.max(0,g.T-20);for(let k=0;k<30;k++){const a=Math.random()*6.28;fxAdd('mote',l.x,l.y-30,Math.cos(a)*40,Math.sin(a)*40-10,1.4,1)}
   for(const t of l.tiles)for(let i=t[0];i<t[0]+t[2];i++)fxAdd('mote',i*T+12,t[1]*T+4,0,-14,1.2,1)}},
 update(g,dt,s){
  const P=g.P,pc=P.x+6,cpx=g.cps[g.cpIdx].x*T;
  for(const l of s.a){
   if(!l.lit&&l.x<cpx-2*T)MECH.lantern.light(g,l,true);
   if(l.lit)continue;
   const near=Math.abs(pc-l.x)<36&&Math.abs(P.y+P.h-l.y)<30;
   if(near&&g.guided){l.prog+=dt/3.2;if(l.prog>=1)MECH.lantern.light(g,l,false)}else l.prog=Math.max(0,l.prog-dt*0.35);
  }
 },
 contrib(g,s){let r=0;for(const l of s.a)if(l.lit&&Math.abs(g.P.x+6-l.x)<4*T)r-=1;return{rate:r,expo:0}},
 drawBack(ctx,g,s){
  const t=g.time;
  for(const l of s.a){
   // finché il ponte non appare non c'è terreno sotto: un piccolo sasso regge la lanterna
   if(!g.L.at(Math.floor(l.x/T),Math.floor(l.y/T))){ctx.fillStyle='#050606';ctx.beginPath();ctx.moveTo(l.x-10,l.y);ctx.lineTo(l.x-8,l.y+4);ctx.lineTo(l.x-3,l.y+7);ctx.lineTo(l.x+2,l.y+5);ctx.lineTo(l.x+8,l.y+7);ctx.lineTo(l.x+10,l.y+2);ctx.lineTo(l.x+10.5,l.y);ctx.closePath();ctx.fill()}
   if(l.lit){ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(l.x,l.y-26,0,l.x,l.y-26,60);gl.addColorStop(0,'rgba(255,214,150,0.45)');gl.addColorStop(1,'rgba(255,214,150,0)');ctx.fillStyle=gl;ctx.fillRect(l.x-60,l.y-86,120,120);ctx.restore()}
   drawLamp(ctx,8,l.x,l.y,l.lit?0.88+0.12*Math.sin(t*7+l.x):l.prog*0.9,t,l.x);
   if(!l.lit&&l.prog>0){ctx.strokeStyle='rgba(255,226,170,0.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(l.x,l.y-40,10,-1.5708,-1.5708+6.2832*l.prog);ctx.stroke()}
  }
 },
 drawFront(ctx,g,s){const t=g.time;
  for(const l of s.a){
   // le tre luci che aprono l'ultima porta: un frammento alto sopra la lanterna, con alone e un filo di luce
   if(l.key&&(!l.lit||g.time-(l.litT||0)<1.6)&&l.x>g.camX-60&&l.x<g.camX+W/sc+60){
    const u=l.lit?(g.time-(l.litT||0))/1.6:0,by=l.y-78-26*u+Math.sin(t*2+l.x)*2.5;
    ctx.save();ctx.globalAlpha=1-u;
    const hg=ctx.createRadialGradient(l.x,by,0,l.x,by,48);hg.addColorStop(0,'rgba(255,240,200,0.75)');hg.addColorStop(0.45,'rgba(255,226,170,0.3)');hg.addColorStop(1,'rgba(255,226,170,0)');ctx.fillStyle=hg;ctx.fillRect(l.x-48,by-48,96,96);
    if(!l.lit){const sg=ctx.createLinearGradient(0,by,0,l.y-46);sg.addColorStop(0,'rgba(255,232,180,0.5)');sg.addColorStop(1,'rgba(255,232,180,0)');ctx.fillStyle=sg;ctx.fillRect(l.x-1,by,2,l.y-46-by)}
    ctx.translate(l.x,by);ctx.rotate(0.785+Math.sin(t*1.3+l.x)*0.2);const sz=1.3+u*0.7;ctx.scale(sz,sz);
    ctx.fillStyle='#fff3cf';ctx.strokeStyle='rgba(70,48,20,0.75)';ctx.lineWidth=1;ctx.fillRect(-4.8,-4.8,9.6,9.6);ctx.strokeRect(-4.8,-4.8,9.6,9.6);
    ctx.fillStyle='rgba(255,255,255,0.9)';ctx.fillRect(-4.8,-4.8,3.2,3.2);
    ctx.restore()}
   for(const tt of l.tiles)for(let i=tt[0];i<tt[0]+tt[2];i++){const x=i*T,y=tt[1]*T;
    if(l.lit){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,214,150,${0.14+0.05*Math.sin(t*2+i)})`;ctx.fillRect(x,y,T,T);ctx.restore();ctx.fillStyle='rgba(255,230,180,0.65)';ctx.fillRect(x,y,T,1.4)}
    else{ctx.strokeStyle=`rgba(255,226,170,${0.1+0.4*l.prog})`;ctx.lineWidth=0.8;ctx.setLineDash([2,3]);ctx.strokeRect(x+1,y+1,T-2,T-2);ctx.setLineDash([])}}
  }
 }
});

/* ===== Meccanica: masso che rotola =====
   Scende da un altopiano e rotola lungo il corridoio: troppo grande per saltarlo, schiaccia chi resta a terra.
   Ci si salva salendo su una piattaforma alta (il masso passa sotto: ignora ciò che sta sopra minRow). */
const BOUL_V=Array.from({length:18},(_,i)=>hash(i*5.31+2.2));
registerMechanic('boulder',{
 init(g,d){return{dead:false,list:d.map(o=>{const r=o.r||33;return{r,tx:o.trig*T,end:(o.end||280)*T,sx:o.x*T,sy:o.y*T-r,x:o.x*T,y:o.y*T-r,vx:0,vy:0,rot:0,state:'idle',t:0,on:false,spd:o.speed||165,minRow:o.minRow||9,hit:0,dust:0,st:0,tk:0,rep:o.rep||0,until:(o.until||0)*T,armed:false,since:0}})}},
 update(g,dt,s){
  if(g.state==='collapse')s.dead=true;
  const P=g.P;
  if(s.dead&&g.state==='play'){s.dead=false;s.list=s.list.filter(b=>!b.clone);for(const b of s.list){b.armed=false;b.since=0;b.state='idle';b.x=b.sx;b.y=b.sy;b.vx=b.vy=b.rot=0;b.t=0;b.st=0;b.hit=0}}
  if(g.state!=='play'&&g.state!=='collapse')return;
  const pc=P.x+6;
  for(const b of s.list){
   if(b.state==='idle'){
    if(g.state!=='play')continue;
    if(pc>=b.tx+9*T)b.state='gone';
    else if(pc>b.tx&&P.on){b.state='roll';b.t=0;b.armed=!!b.rep;b.since=0;Snd.rumble();Snd.boom(0.5);g.jolt=Math.max(g.jolt||0,3)}
    continue}
   if(b.armed&&g.state==='play'){b.since+=dt;
    if(pc>=b.until)b.armed=false;
    else if(b.since>=b.rep){b.since=0;s.list.push(Object.assign({},b,{clone:true,armed:false,rep:0,state:'roll',x:b.sx,y:b.sy,vx:0,vy:0,rot:0,t:0,st:0,hit:0,on:false}));Snd.rumble();Snd.boom(0.5);g.jolt=Math.max(g.jolt||0,3)}}
   if(b.state!=='roll')continue;
   b.t+=dt;
   const tgt=-(b.spd+Math.min(60,14*b.t));
   b.vx+=clamp(tgt-b.vx,-900*dt,900*dt);b.vy=Math.min(b.vy+GRAV*dt,900);
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.on=false;
   for(let it=0;it<3;it++)MECH.boulder.collide(g,b);
   b.rot+=b.vx*dt/b.r;
   // non resta mai incastrato: se rallenta troppo prende una spinta
   if(Math.abs(b.vx)<45){b.st+=dt;if(b.st>0.22){b.state='gone';Snd.boom(0.9);Snd.crack&&Snd.crack();g.jolt=Math.max(g.jolt||0,5);for(let i=0;i<22;i++)fxAdd('frag',b.x+(Math.random()-.5)*b.r,b.y+(Math.random()-.2)*b.r,(Math.random()-.5)*200,-60-Math.random()*160,0.9+Math.random()*0.6,2+Math.random()*2);for(let i=0;i<10;i++)fxAdd('dust',b.x+(Math.random()-.5)*b.r*1.5,b.y+b.r*0.6,(Math.random()-.5)*70,-Math.random()*40,0.9,2.4);continue}}else b.st=0;
   const d=Math.abs(b.x-pc),prox=clamp(1-d/(20*T),0,1);
   if(b.hit>0){Snd.boom(prox*clamp(b.hit/400,0.3,1)*0.7);g.jolt=Math.max(g.jolt||0,prox*clamp(b.hit/300,0.3,1)*4);b.hit=0}
   b.tk+=Math.abs(b.vx)*dt/(b.r*3.1416);if(b.tk>=1){b.tk-=1;if(b.on)Snd.tone(62,40,0.13*prox,0.16,'sine')}
   g.jolt=Math.max(g.jolt||0,prox*prox*1.6);
   if(b.on&&Math.abs(b.vx)>40){b.dust-=dt;if(b.dust<=0){b.dust=0.05;fxAdd('dust',b.x+(Math.random()-.5)*14,b.y+b.r-2,20+Math.random()*34,-Math.random()*20,0.5+Math.random()*0.4,1.8)}}
   if(g.state==='play'){const px=clamp(b.x,P.x,P.x+P.w),py=clamp(b.y,P.y,P.y+P.h);if(Math.hypot(b.x-px,b.y-py)<b.r-3)collapse('crush')}
   if(b.y>g.L.h*T+120||b.x<b.end||b.t>40)b.state='gone';
  }
  if(s.list.some(b=>b.clone&&b.state==='gone'))s.list=s.list.filter(b=>!(b.clone&&b.state==='gone'));
 },
 collide(g,b){
  const L=g.L,r=b.r,i0=Math.floor((b.x-r)/T),i1=Math.floor((b.x+r)/T),j0=Math.max(b.minRow,Math.floor((b.y-r)/T)),j1=Math.floor((b.y+r)/T);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   if(!L.at(i,j))continue;
   const nx=clamp(b.x,i*T,i*T+T),ny=clamp(b.y,j*T,j*T+T);let dx=b.x-nx,dy=b.y-ny,d=Math.hypot(dx,dy);
   if(d>=r)continue;
   if(d<0.001){dx=0;dy=-1;d=0}else{dx/=d;dy/=d}
   b.x+=dx*(r-d);b.y+=dy*(r-d);
   const vn=b.vx*dx+b.vy*dy;
   if(vn<0){const e=vn<-120?0.3:0;b.vx-=(1+e)*vn*dx;b.vy-=(1+e)*vn*dy;if(-vn>130)b.hit=Math.max(b.hit,-vn)}
   if(dy<-0.5)b.on=true;
  }
 },
 contrib(g,s){let r=0;if(g.state==='play')for(const b of s.list)if(b.state==='roll')r+=9*clamp(1-Math.abs(b.x-(g.P.x+6))/(20*T),0,1);return{rate:r,expo:0}},
 drawFront(ctx,g,s){for(const b of s.list){if(b.state==='gone'||b.x<g.camX-b.r-10||b.x>g.camX+W/sc+b.r+10)continue;MECH.boulder.draw(ctx,g,b)}},
 draw(ctx,g,b){
  const r=b.r,x=b.x,y=b.y;
  if(b.on||b.state==='idle'){ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.ellipse(x,y+r-1,r*0.95,3.8,0,0,6.2832);ctx.fill()}
  if(b.state==='idle'){ // zeppa di legno che lo trattiene
   ctx.fillStyle='#0a0908';ctx.beginPath();ctx.moveTo(x-r*0.62,y+r);ctx.lineTo(x-r*1.15,y+r);ctx.lineTo(x-r*0.85,y+r-8);ctx.closePath();ctx.fill()}
  ctx.save();ctx.translate(x,y);ctx.rotate(b.rot);
  ctx.fillStyle='#090a0a';ctx.beginPath();
  for(let k=0;k<=18;k++){const a=k/18*6.2832,rr=r*(0.93+0.07*BOUL_V[k%18]);const px=Math.cos(a)*rr,py=Math.sin(a)*rr;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py)}
  ctx.closePath();ctx.fill();
  // crepe e vaiolature, ruotano con il masso
  ctx.strokeStyle='rgba(150,160,165,0.38)';ctx.lineWidth=1;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-r*0.1,-r*0.7);ctx.lineTo(r*0.08,-r*0.35);ctx.lineTo(-r*0.12,-r*0.05);ctx.lineTo(r*0.14,r*0.3);
  ctx.moveTo(-r*0.55,r*0.2);ctx.lineTo(-r*0.3,r*0.35);ctx.lineTo(-r*0.34,r*0.6);
  ctx.moveTo(r*0.45,-r*0.3);ctx.lineTo(r*0.65,-r*0.1);ctx.stroke();
  ctx.fillStyle='rgba(70,78,82,0.7)';for(const q of[[0.3,-0.5,2.4],[-0.45,-0.3,1.8],[0.5,0.45,2.1],[-0.2,0.6,1.6]]){ctx.beginPath();ctx.arc(q[0]*r,q[1]*r,q[2],0,6.2832);ctx.fill()}
  ctx.restore();
  // luce di taglio fissa dall'alto a sinistra (non ruota)
  ctx.strokeStyle='rgba(210,222,228,0.3)';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,r-1,-2.7,-1.15);ctx.stroke();
 }
});

/* ===== Meccanica: alberi quasi caduti =====
   Un tronco pende sul baratro: spingendolo a lungo cede e cade di traverso, facendo da ponte. */
function drawTrunk(c,len,bw,seed){
 c.fillStyle='#090a09';c.beginPath();c.moveTo(-bw,0);c.quadraticCurveTo(-bw+1,-len*0.5,-6,-len);c.lineTo(-1,-len);c.quadraticCurveTo(-0.5,-len*0.5,0,0);c.closePath();c.fill();
 // rami spezzati, alternati
 c.strokeStyle='#090a09';c.lineCap='round';
 for(let k=0;k<5;k++){const f=0.25+k*0.15,side=k%2?1:-1,ex=side<0?-bw*(1-f)-1:-0.5,l=14+hash(seed+k*3.1)*16,y=-len*f;
  c.lineWidth=2.4-k*0.25;c.beginPath();c.moveTo(ex,y);c.lineTo(ex+side*l*0.8,y-l*0.7);c.stroke();
  c.lineWidth=1;c.beginPath();c.moveTo(ex+side*l*0.5,y-l*0.45);c.lineTo(ex+side*(l*0.5+7),y-l*0.45-7);c.stroke()}
 // corteccia: venature chiare
 c.strokeStyle='rgba(205,215,220,0.14)';c.lineWidth=0.7;c.beginPath();
 for(let k=0;k<9;k++){const y=-len*(0.05+k*0.1),w=bw*(1-0.8*(k*0.1+0.05));c.moveTo(-w*0.75,y);c.lineTo(-w*0.35,y-10)}
 c.moveTo(-0.6,-len*0.04);c.quadraticCurveTo(-1.2,-len*0.5,-1.4,-len);c.stroke();
}
registerMechanic('tree',{
 init(g,d){return d.map(o=>({px:o.x*T-2,gy:(o.y||12)*T,len:(o.w||7)*T+34,lean:0.07+0.04*hash(o.x),prog:0,state:'stand',th:0,om:0,bw:15,snd:0,seed:o.x}))},
 update(g,dt,s){
  const P=g.P,ax=Input.axis();
  for(const t of s){
   if(t.state==='stand'){
    g.xs.push({x:t.px-t.bw,y:t.gy-t.len,w:t.bw,h:t.len});
    const push=g.state==='play'&&P.on&&P.mode==='normal'&&ax>0&&Math.abs(P.x+P.w-(t.px-t.bw))<2.5&&Math.abs(P.y+P.h-t.gy)<4;
    if(push){t.prog=Math.min(1,t.prog+dt/1.5);P.pushing=true;t.snd-=dt;
     if(t.snd<=0){t.snd=0.45;Snd.creak(140+90*t.prog,110+60*t.prog,0.1+0.1*t.prog,0.4);for(let k=0;k<3;k++)fxAdd('dust',t.px-t.bw*0.5,t.gy-30-Math.random()*90,(Math.random()-.5)*20,-4-Math.random()*10,0.7,1.4)}}
    else t.prog=Math.max(0,t.prog-dt*0.35);
    if(t.prog>=1){t.state='fall';t.th=t.lean+0.3;t.om=0.4;Snd.crack();Snd.creak(90,200,0.25,1.2);g.jolt=Math.max(g.jolt||0,2)}
   }else if(t.state==='fall'){
    g.xs.push({x:t.px-t.bw,y:t.gy-t.len,w:t.bw,h:t.len});   // finché cade, resta un muro: chi spinge non finisce nel vuoto
    t.om+=(4.2*Math.sin(t.th)+0.5)*dt;t.th+=t.om*dt;
    if(t.th>=1.5708){t.th=1.5708;t.state='down';Snd.boom(0.7);Snd.crack();g.jolt=Math.max(g.jolt||0,6);
     const ex=t.px+t.len;for(let k=0;k<26;k++)fxAdd('dust',t.px+Math.random()*t.len,t.gy+Math.random()*8,(Math.random()-.5)*60,-Math.random()*30,0.8+Math.random()*0.6,2);
     for(let k=0;k<10;k++)fxAdd('frag',ex-Math.random()*40,t.gy-4,(Math.random()-.5)*90,-30-Math.random()*70,1+Math.random()*0.5,1.5+Math.random()*2)}
   }else g.xs.push({x:t.px,y:t.gy,w:t.len,h:15});
  }
 },
 contrib(g,s){return{rate:0,expo:0}},
 drawBack(ctx,g,s){
  const tm=g.time;
  for(const t of s){
   if(t.px+t.len<g.camX-40||t.px-40>g.camX+W/sc)continue;
   ctx.save();ctx.translate(t.px,t.gy+15);
   let th=t.state==='stand'?t.lean+0.28*Math.pow(t.prog,1.4)+Math.sin(tm*38)*0.006*t.prog:t.th;
   ctx.rotate(th);drawTrunk(ctx,t.len,t.bw,t.seed);ctx.restore();
   // ombra morbida del tronco a terra, sul bordo
   if(t.state==='stand'&&t.prog<=0&&Math.abs(g.P.x-t.px)<7*T){const a=0.2+0.2*Math.sin(tm*4);
    ctx.strokeStyle=`rgba(232,201,143,${a})`;ctx.lineWidth=1.3;ctx.lineCap='round';
    for(let k=0;k<3;k++){const x=t.px-t.bw-22+k*7;ctx.beginPath();ctx.moveTo(x,t.gy-30);ctx.lineTo(x+4,t.gy-26);ctx.lineTo(x,t.gy-22);ctx.stroke()}}
  }
 }
});

/* ===== Meccanica: l'occhio gigante =====
   Un occhio enorme incastrato nel muro in fondo alla sala. Ritmo chiaro, sempre uguale:
   1) DORMIENTE: occhio chiuso, l'icona in alto mostra il tempo che resta. Si corre.
   2) AVVISO: l'occhio si apre a meta', rombo che sale, la sala si illumina piano. Ultimo momento per ripararsi.
   3) SGUARDO: tutta la sala e' inondata di luce. Chi e' alla luce e' finito. Sono sicure solo le zone d'ombra dietro le casse.
   Una leva nell'ultima zona d'ombra fa cadere la palpebra di pietra: l'occhio viene schiacciato e il muro si apre. */
registerMechanic('boss',{
 init(g,d){const o=d[0];return{xe:o.x*T,gy:(o.y||12)*T,arena:o.arena*T,lever:o.lever,wall:o.wall,
  ph:'sleep',t:0,sleepFor:4.0,open:0,light:0,lit:0,red:0,seen:false,seenT:0,aim:Math.PI,intro:0,introT:0,flash:0,
  state:'live',lid:0,lidT:0,crush:0,hit:false,deadT:0,pdead:false,pulse:0}},
 pockets(g,s){return g.boxes.filter(b=>b.fixed&&b.x>=s.arena&&b.x<s.xe)},
 safe(g,s){const P=g.P,px=P.x+P.w/2;if(P.y+P.h<s.gy-10)return false;
  for(const b of MECH.boss.pockets(g,s))if(px>=b.x-4*T&&px<=b.x+2.5)return true;return false},
 eye(s){return{x:s.xe+36,y:s.gy-60}},
 focus(s){return(s.intro===1&&s.introT<3)||s.state==='lid'||(s.state==='dead'&&s.deadT<1.8)},
 update(g,dt,s){
  const P=g.P,E=MECH.boss.eye(s);
  s.flash=Math.max(0,s.flash-dt*1.4);s.pulse+=dt;
  s.lit=s.intro===1?sstep(0,0.7,s.introT)*(1-sstep(2.8,3.5,s.introT)):s.state==='lid'?1:s.state==='dead'?Math.max(0,1-s.deadT/2.2):0;
  if(g.state==='collapse')s.pdead=true;
  if(s.pdead&&g.state==='play'){s.pdead=false;if(s.state==='live'){s.ph='sleep';s.t=0;s.sleepFor=2.8;s.open=0;s.light=0;s.red=0;s.seen=false}}
  if(s.state==='live'){const lv=g.levers.find(l=>l.id===s.lever);
   if(lv&&lv.on){g.lock=false;s.state='lid';s.lidT=0;s.light=0;s.red=0;s.seen=false;Snd.rumble();Snd.creak(80,170,0.22,1.1)}}
  if(s.state==='lid'){
   const q=s.lidT+=dt;
   if(q<0.7){s.open=Math.min(1,s.open+dt*3);s.red=Math.min(1,s.red+dt*2.5);if(Math.random()<dt*10)g.jolt=Math.max(g.jolt||0,2.5)}
   else if(q<1.6)s.lid=Math.pow((q-0.7)/0.9,2);
   if(q>=1.6&&!s.hit){s.hit=true;s.lid=1;Snd.boom(1);Snd.crack();Snd.rumble();s.flash=0.9;g.jolt=Math.max(g.jolt||0,12);
    for(let i=0;i<34;i++)fxAdd('dust',E.x+(Math.random()-.5)*110,E.y+(Math.random()-.5)*90,(Math.random()-.5)*110,(Math.random()-.5)*70,0.9+Math.random()*0.6,2);
    for(let i=0;i<18;i++)fxAdd('frag',E.x+(Math.random()-.5)*90,E.y-40,(Math.random()-.5)*140,-20-Math.random()*60,1+Math.random()*0.6,1.5+Math.random()*3)}
   if(q>=1.6){s.crush=Math.min(1,(q-1.6)/2.0);if(Math.random()<dt*6){g.jolt=Math.max(g.jolt||0,3.5);fxAdd('mote',E.x+(Math.random()-.5)*60,E.y+(Math.random()-.5)*60,(Math.random()-.5)*40,-20-Math.random()*30,1.2,1)}}
   if(q>=3.6){s.state='dead';s.deadT=0;s.flash=1;
    const i0=Math.round(s.xe/T);for(let j=8;j<=11;j++)for(let i=i0;i<i0+s.wall;i++)g.L.g[j*g.L.w+i]=0;
    Snd.boom(1);Snd.boom(1);Snd.chime();Snd.crack();g.jolt=Math.max(g.jolt||0,14);g.T=Math.max(0,g.T-30);
    for(let i=0;i<90;i++)fxAdd('ash',E.x+(Math.random()-.5)*120,E.y+(Math.random()-.5)*110,(Math.random()-.5)*90,-10-Math.random()*40,1.6+Math.random()*1.4,0.8+Math.random()*1.8);
    for(let i=0;i<50;i++)fxAdd('frag',E.x+(Math.random()-.5)*60,E.y+(Math.random()-.5)*60,(Math.random()-.5)*260,-60-Math.random()*160,1.3+Math.random()*0.8,1.5+Math.random()*3.5);
    for(let i=0;i<40;i++){const a=Math.random()*6.28,v=40+Math.random()*90;fxAdd('mote',E.x,E.y,Math.cos(a)*v,Math.sin(a)*v,1.6,1)}}
   return}
  if(s.state==='dead'){s.deadT+=dt;return}
  // fuori dalla sala tutto si ferma
  if(P.x<s.arena||P.x>s.xe){s.ph='sleep';s.t=0;s.sleepFor=3.0;s.open=Math.max(0,s.open-dt*3);s.light=Math.max(0,s.light-dt*3);s.red=0;s.seen=false;if(s.intro===1){s.intro=2;g.lock=false}return}
  if(g.state!=='play')return;
  // ultimo checkpoint prima della sala: il bambino si ferma, la camera mostra l'occhio per un paio di secondi, poi si torna a giocare
  if(s.intro===0){if(P.x<s.arena+3*T){s.cpW=0;return}s.cpW=(s.cpW||0)+dt;if(s.cpW<0.7)return;s.intro=1;s.introT=0;g.lock=true;Snd.rumble();Snd.creak(70,130,0.2,1.3)}
  if(s.intro===1){s.introT+=dt;g.lock=true;const q=s.introT;
   s.open=q<0.9?sstep(0,0.9,q)*0.85:q<2.7?0.85:Math.max(0,0.85-(q-2.7)*1.5);
   if(q>3.5){s.intro=2;s.open=0;s.ph='sleep';s.t=0;s.sleepFor=3.0;g.lock=false}
   s.aim=lerp(s.aim,Math.atan2(P.y+12-E.y,P.x+6-E.x),Math.min(1,dt*4));return}
  s.t+=dt;s.aim=lerp(s.aim,Math.atan2(P.y+12-E.y,P.x+6-E.x),Math.min(1,dt*5));
  if(s.ph==='sleep'){s.open=Math.max(0,s.open-dt*3);s.light=Math.max(0,s.light-dt*3);
   if(s.t>=s.sleepFor){s.ph='warn';s.t=0;Snd.creak(60,150,0.22,1.1);Snd.tone(90,300,1.2,0.2,'sawtooth')}}
  else if(s.ph==='warn'){s.open=sstep(0,0.9,s.t)*0.85;s.light=sstep(0,1.15,s.t)*0.32*(0.85+0.15*Math.sin(s.t*26));
   if(s.t>=1.15){s.ph='gaze';s.t=0;Snd.boom(0.7);Snd.tone(420,120,0.9,0.28,'sawtooth');g.jolt=Math.max(g.jolt||0,3)}}
  else if(s.ph==='gaze'){s.open=1;s.light=Math.min(1,s.light+dt*5);
   if(s.t>0.3&&!s.seen&&!MECH.boss.safe(g,s)){s.seen=true;s.seenT=0;Snd.tone(1100,320,0.22,0.5,'sawtooth')}
   if(s.t>=1.45){s.ph='close';s.t=0}}
  else if(s.ph==='close'){s.open=Math.max(0,s.open-dt*3);s.light=Math.max(0,s.light-dt*3);if(s.t>=0.4){s.ph='sleep';s.t=0;s.sleepFor=2.9}}
  if(s.seen){s.seenT+=dt;s.red=Math.min(1,s.red+dt*8);s.light=1;s.open=1;
   if(s.seenT<0.3&&MECH.boss.safe(g,s)){s.seen=false}
   else if(s.seenT>0.3){g.domName='eyes';g.domT=g.time;collapse('gaze')}}
  else s.red=Math.max(0,s.red-dt*4);
 },
 contrib(g,s){return{rate:0,expo:0}},

 // tentacolo organico: sagoma rastremata che ondeggia, con ventose e riflesso umido
 tentacle(ctx,s,k,R){
  const a0=k*(6.2832/15)+0.15+hash(k*7.7)*0.2,L=48+hash(k*3.1)*70,w0=9+hash(k*1.7)*7,curv=(hash(k*5.3)-.5)*1.6,ph=s.pulse*(0.7+hash(k)*0.6)+k*1.9,N=16;
  const pts=[];
  for(let i=0;i<=N;i++){const u=i/N,ang=a0+curv*Math.pow(u,1.4)+Math.sin(ph+u*4.5)*0.1*u,r=R+6+L*u+Math.sin(ph*0.8+u*3)*3*u;
   pts.push([Math.cos(ang)*r,Math.sin(ang)*r,w0*Math.pow(1-u,0.85)+1.1])}
  const Lp=[],Rp=[];
  for(let i=0;i<=N;i++){const p0=pts[Math.max(0,i-1)],p1=pts[Math.min(N,i+1)],dx=p1[0]-p0[0],dy=p1[1]-p0[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=pts[i][2];
   Lp.push([pts[i][0]+nx*w,pts[i][1]+ny*w]);Rp.push([pts[i][0]-nx*w,pts[i][1]-ny*w])}
  ctx.save();
  ctx.beginPath();ctx.moveTo(Lp[0][0],Lp[0][1]);for(let i=1;i<=N;i++)ctx.lineTo(Lp[i][0],Lp[i][1]);for(let i=N;i>=0;i--)ctx.lineTo(Rp[i][0],Rp[i][1]);ctx.closePath();
  const gr=ctx.createLinearGradient(pts[0][0],pts[0][1],pts[N][0],pts[N][1]);gr.addColorStop(0,'#1a0f0d');gr.addColorStop(1,'#0a0605');ctx.fillStyle=gr;ctx.fill();
  // ventose lungo il lato interno
  for(let i=2;i<N-1;i+=2){const u=i/N,w=pts[i][2],px=(Lp[i][0]*0.6+pts[i][0]*0.4),py=(Lp[i][1]*0.6+pts[i][1]*0.4),rr=Math.max(0.9,w*0.34);
   ctx.fillStyle='rgba(8,4,4,0.9)';ctx.beginPath();ctx.arc(px,py,rr,0,6.2832);ctx.fill();
   ctx.strokeStyle='rgba(190,140,125,0.28)';ctx.lineWidth=0.6;ctx.beginPath();ctx.arc(px,py,rr,0,6.2832);ctx.stroke()}
  // luce umida sul bordo e riflessi
  ctx.strokeStyle=`rgba(200,150,135,${0.2+0.25*s.light+0.2*s.lit})`;ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(Rp[0][0],Rp[0][1]);for(let i=1;i<=N-2;i++)ctx.lineTo(Rp[i][0],Rp[i][1]);ctx.stroke();
  ctx.fillStyle=`rgba(230,190,170,${0.2+0.2*s.lit})`;for(const i of[3,7,10]){ctx.beginPath();ctx.ellipse(pts[i][0],pts[i][1],1.6,0.8,0,0,6.2832);ctx.fill()}
  ctx.restore()
 },
 glow(ctx,g,s){
  if(s.state==='dead'&&s.lit<=0.01)return;const E=MECH.boss.eye(s);if(E.x<g.camX-340||E.x>g.camX+W/sc+340)return;
  const a=s.state==='lid'?0.5*Math.max(0,1-s.lidT/3.6):0.5*s.light+0.25*s.open,r=s.red;if(a<=0.01)return;
  ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(E.x,E.y,10,E.x,E.y,170);
  const c=r>0.05||s.state==='lid'?'255,70,45':'255,225,190';gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=gr;ctx.fillRect(E.x-170,E.y-170,340,340);ctx.restore()
 },
 drawPost(ctx,g,s){MECH.boss.glow(ctx,g,s);if(s.lit<=0.05)MECH.boss.body(ctx,g,s)},
 // quando la camera inquadra l'occhio viene disegnato sopra al buio, illuminato
 drawTop(ctx,g,s){if(s.lit>0.05){const E=MECH.boss.eye(s);if(E.x>g.camX-340&&E.x<g.camX+W/sc+340){MECH.boss.body(ctx,g,s);MECH.boss.litglow(ctx,g,s,E)}}},
 litglow(ctx,g,s,E){
  if(s.lit>0.01){ctx.save();ctx.globalCompositeOperation='lighter';const lg=ctx.createRadialGradient(E.x,E.y,16,E.x,E.y,340),c0=s.state==='lid'||s.red>0.05?'255,150,110':'255,236,210';
   lg.addColorStop(0,`rgba(${c0},${0.5*s.lit})`);lg.addColorStop(0.35,`rgba(${c0},${0.22*s.lit})`);lg.addColorStop(1,`rgba(${c0},0)`);ctx.fillStyle=lg;ctx.fillRect(E.x-340,E.y-340,680,680);ctx.restore()}
 },
 body(ctx,g,s){
  const E=MECH.boss.eye(s),ex=E.x,ey=E.y,t=g.time,R=44,vw=W/sc,vh=H/sc,live=s.state==='live',inArena=g.P.x>=s.arena&&g.P.x<=s.xe;
  // 1) la luce che inonda la sala, con le zone d'ombra dietro le casse
  if(live&&s.light>0.01&&g.camX<s.xe){
   const xl=Math.max(g.camX-8,s.arena-80),xr=s.xe,yt=s.gy-130,yb=s.gy+3,L=s.light,col=s.red>0.05?[255,60,40]:s.ph==='gaze'?[255,200,160]:[255,190,130];
   ctx.save();ctx.globalCompositeOperation='lighter';
   const pk=MECH.boss.pockets(g,s);
   ctx.beginPath();ctx.rect(xl,yt,xr-xl,yb-yt);
   for(const b of pk){ctx.moveTo(b.x+2,s.gy-42);ctx.lineTo(b.x-3.5*T,s.gy-32);ctx.lineTo(b.x-3.5*T,yb+2);ctx.lineTo(b.x+2,yb+2);ctx.closePath()}
   ctx.save();ctx.clip('evenodd');
   const gr=ctx.createLinearGradient(0,yt,0,yb);gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(0.55,`rgba(${col},${0.07*L})`);gr.addColorStop(1,`rgba(${col},${0.3*L})`);
   ctx.fillStyle=gr;ctx.fillRect(xl,yt,xr-xl,yb-yt);
   ctx.fillStyle=`rgba(${col},${0.5*L})`;ctx.fillRect(xl,s.gy-2,xr-xl,4);
   ctx.strokeStyle=`rgba(${col},${0.08*L})`;ctx.lineWidth=7;ctx.beginPath();
   for(let k=0;k<8;k++){const x0=xl+((k*97+Math.floor(g.camX/97)*97)%(xr-xl));ctx.moveTo(x0+60,yt);ctx.lineTo(x0-40,yb)}ctx.stroke();
   ctx.restore();
   // le zone sicure: leggero riflesso freddo
   ctx.fillStyle=`rgba(130,165,215,${0.09*L})`;
   for(const b of pk){ctx.beginPath();ctx.moveTo(b.x+2,s.gy-42);ctx.lineTo(b.x-3.5*T,s.gy-32);ctx.lineTo(b.x-3.5*T,yb);ctx.lineTo(b.x+2,yb);ctx.closePath();ctx.fill()}
   ctx.restore()}
  // 2) il mostro: massa di carne nel muro, occhio, palpebra
  if(s.state!=='dead'&&ex>g.camX-160&&ex<g.camX+vw+160){
   ctx.save();ctx.translate(ex,ey);
   const br=Math.sin(s.pulse*1.3)*1.5;
   {const ha=(0.3+0.45*s.open+0.3*s.red)+0.5*s.lit,hg=ctx.createRadialGradient(0,0,R*0.6,0,0,190);hg.addColorStop(0,`rgba(${s.red>0.05||s.state==='lid'?'170,60,48':'120,95,85'},${ha})`);hg.addColorStop(1,'rgba(120,80,70,0)');ctx.fillStyle=hg;ctx.fillRect(-190,-190,380,380)}
   // massa scura con tentacoli sulla parete
   ctx.fillStyle='#040505';ctx.beginPath();ctx.ellipse(0,0,R+22+br,R+26+br,0,0,6.2832);ctx.fill();
   for(let k=0;k<15;k++)MECH.boss.tentacle(ctx,s,k,R);
   ctx.strokeStyle=`rgba(180,50,40,${0.18+0.3*s.light+0.3*s.red})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,R+22+br,0,6.2832);ctx.stroke();
   ctx.strokeStyle='rgba(205,215,220,0.12)';ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<12;k++){const a=k*0.55,r0=R+22,r1=R+34+hash(k*2.3)*16;ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a+0.05)*r1,Math.sin(a+0.05)*r1)}ctx.stroke();
   const op=s.open,oh=R*(0.06+0.94*op),r=s.red,tw=Math.sin(t*2.1)*0.8,rg=s.state==='lid'?1:r;
   ctx.save();ctx.beginPath();ctx.ellipse(0,0,R,oh,0,0,6.2832);ctx.clip();
   ctx.fillStyle=rg>0.05?`rgb(235,${Math.round(205-100*rg)},${Math.round(195-110*rg)})`:s.ph==='warn'?'#e6cfa8':'#dcd7ca';ctx.fillRect(-R,-R,2*R,2*R);
   ctx.strokeStyle=`rgba(150,40,35,${0.3+0.4*rg})`;ctx.lineWidth=0.9;ctx.beginPath();
   for(let k=0;k<13;k++){const a=k*0.5+0.3,x0=Math.cos(a)*R*0.98,y0=Math.sin(a)*R*0.75;ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0*0.7,y0*0.4+tw,x0*0.4,y0*0.25)}ctx.stroke();
   const ix=-Math.min(1,Math.abs(Math.cos(s.aim)))*15,iy=Math.sin(s.aim)*7;
   ctx.fillStyle=rg>0.05?`rgb(${Math.round(120+90*rg)},${Math.round(60-30*rg)},${Math.round(40-20*rg)})`:s.ph==='warn'?'#8a6a32':'#6e6650';ctx.beginPath();ctx.arc(ix,iy,25,0,6.2832);ctx.fill();
   ctx.strokeStyle='rgba(20,16,10,0.6)';ctx.lineWidth=1.6;ctx.stroke();
   const sl=s.ph==='gaze'||s.seen||s.state==='lid'?7:4;
   ctx.fillStyle='#050505';ctx.beginPath();ctx.ellipse(ix,iy,sl+2.5*rg,20,0,0,6.2832);ctx.fill();
   ctx.fillStyle='rgba(255,255,255,0.75)';ctx.beginPath();ctx.arc(ix+8,iy-9,3.4,0,6.2832);ctx.fill();
   ctx.restore();
   ctx.strokeStyle='#050606';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,R,oh,0,0,6.2832);ctx.stroke();
   if(op<0.3){ctx.lineWidth=1.4;ctx.beginPath();for(let k=-5;k<=5;k++){ctx.moveTo(k*7.5,oh);ctx.lineTo(k*7.5+k*0.9,oh+6+Math.abs(k)*0.5)}ctx.stroke()}
   // la palpebra di pietra
   if(s.state==='lid'&&s.lid>0){
    const H=2*R+36,top=-R-18-(H+ey)*(1-s.lid)+(s.hit?Math.sin(s.lidT*40)*Math.max(0,1-(s.lidT-1.6)*3)*2:0),hw=R+22;
    ctx.strokeStyle='#060707';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-hw*0.55,top);ctx.lineTo(-hw*0.55,-ey);ctx.moveTo(hw*0.55,top);ctx.lineTo(hw*0.55,-ey);ctx.stroke();
    {const lg=ctx.createLinearGradient(-hw,0,hw,0);lg.addColorStop(0,'#4a4e50');lg.addColorStop(0.5,'#2c2f31');lg.addColorStop(1,'#161819');ctx.fillStyle=lg}ctx.beginPath();ctx.moveTo(-hw,top);ctx.lineTo(hw,top);ctx.lineTo(hw,top+H-16);ctx.quadraticCurveTo(0,top+H+10,-hw,top+H-16);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(225,235,240,0.55)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(-hw,top+H-16);ctx.lineTo(-hw,top);ctx.lineTo(hw,top);ctx.stroke();
    ctx.strokeStyle='rgba(210,222,228,0.1)';ctx.lineWidth=0.9;ctx.beginPath();for(let k=1;k<5;k++){ctx.moveTo(-hw+4,top+k*H/5);ctx.lineTo(hw-4,top+k*H/5)}ctx.stroke();
    if(s.crush>0){const q=s.crush,j=Math.sin(t*50)*q*1.5;ctx.strokeStyle=`rgba(150,22,20,${0.9*q})`;ctx.lineWidth=3;for(let k=0;k<6;k++){const x0=-hw*0.8+k*hw*0.32,l=(10+hash(k*5.3)*50)*q;ctx.beginPath();ctx.moveTo(x0,top+H-12);ctx.lineTo(x0+(hash(k)-.5)*5,top+H-12+l);ctx.stroke()}
     ctx.save();ctx.globalCompositeOperation='lighter';
     ctx.strokeStyle=`rgba(255,${Math.round(130+80*q)},90,${q})`;ctx.lineWidth=3+4*q;ctx.beginPath();
     ctx.moveTo(-10+j,top+8);ctx.lineTo(5,top+H*0.25);ctx.lineTo(-8,top+H*0.5);ctx.lineTo(9,top+H*0.72);ctx.lineTo(-3,top+H-8);
     ctx.moveTo(5,top+H*0.25);ctx.lineTo(34,top+H*0.34);ctx.moveTo(-8,top+H*0.5);ctx.lineTo(-36,top+H*0.58);ctx.moveTo(9,top+H*0.72);ctx.lineTo(30,top+H*0.86);ctx.stroke();
     const gl=ctx.createRadialGradient(0,0,6,0,0,120);gl.addColorStop(0,`rgba(255,120,70,${0.55*q})`);gl.addColorStop(1,'rgba(255,60,40,0)');ctx.fillStyle=gl;ctx.fillRect(-120,-120,240,240);ctx.restore()}
   }
   ctx.restore()}
  // 3) segnali sullo schermo: fuori campo l'alone sul bordo, in alto l'icona con il tempo
  if(live&&inArena){
   const edge=ex>g.camX+vw;
   if(edge&&(s.light>0.02||s.open>0.02)){const a=Math.min(0.55,0.12+0.5*s.light+0.2*s.open),c=s.red>0.05?'255,60,40':'255,215,170';
    ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createLinearGradient(g.camX+vw-70,0,g.camX+vw,0);gr.addColorStop(0,`rgba(${c},0)`);gr.addColorStop(1,`rgba(${c},${a})`);ctx.fillStyle=gr;ctx.fillRect(g.camX+vw-70,g.camY-4,70,vh+8);ctx.restore()}
   const hx=g.camX+vw/2,hy=g.camY+30,ph=s.ph,col=s.seen||ph==='gaze'?'255,90,70':ph==='warn'?'255,200,110':'200,205,200';
   ctx.save();ctx.translate(hx,g.camY+30/zoomK);ctx.scale(1/zoomK,1/zoomK);ctx.globalAlpha=0.92;
   ctx.fillStyle='rgba(0,0,0,0.5)';ctx.beginPath();ctx.arc(0,0,19,0,6.2832);ctx.fill();
   if(s.intro!==1){const fr=ph==='sleep'?clamp(1-s.t/s.sleepFor,0,1):ph==='warn'?clamp(1-s.t/1.2,0,1):ph==='gaze'?clamp(1-s.t/1.4,0,1):0;
    ctx.strokeStyle=`rgba(${col},0.9)`;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,17,-Math.PI/2,-Math.PI/2+6.2832*fr);ctx.stroke()}
   const o=ph==='gaze'||s.seen?1:ph==='warn'?0.55+0.2*Math.sin(t*20):0.06;
   ctx.strokeStyle=`rgba(${col},1)`;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(0,0,11,1+7*o,0,0,6.2832);ctx.stroke();
   if(o>0.2){ctx.fillStyle=`rgba(${col},1)`;ctx.beginPath();ctx.arc(0,0,3.4*Math.min(1,o*1.4),0,6.2832);ctx.fill()}
   ctx.restore()}
  // 4) lampo bianco (schianto della palpebra, morte)
  if(s.flash>0.01){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(255,235,215,${0.75*s.flash})`;ctx.fillRect(g.camX-10,g.camY-10,vw+20,vh+20);ctx.restore()}
 }
});

/* ===== Meccanica: mostriciattoli =====
   Piccole creature, poche per capitolo, legate al mondo: si scavalcano con un salto, ma toccarle uccide. */
const CRIT_K={rat:{sp:46,w:18,h:7},eye:{sp:18,w:14,h:12},roach:{sp:52,w:14,h:6},clock:{sp:26,w:14,h:11},larva:{sp:12,w:18,h:6},thorn:{sp:38,w:16,h:9},crab:{sp:28,w:18,h:9},slug:{sp:9,w:20,h:7}};
const CRIT={1:[['rat',164,173,12],['rat',216,225,12]],2:[['eye',10,22,12],['eye',302,314,12]],3:[['rat',94,100,12]],
 4:[['clock',197,200,12],['clock',233,235,12],['clock',277,281,12],['clock',289,296,12],['clock',303,308,12],['clock',346,352,9]],5:[['larva',257,263,7],['larva',288,293,12]],6:[['thorn',288,292,12]],7:[['crab',7,11,9],['crab',373,381,9]],8:[['slug',48,58,12],['slug',198,209,12]]};
registerMechanic('critter',{
 init(g,d){return{list:d.map((o,i)=>{const K=CRIT_K[o[0]],c={kind:o[0],K,x0:o[1]*T+K.w/2,x1:(o[2]+1)*T-K.w/2,y:o[3]*T,dir:i%2?-1:1,ph:hash(o[1]*7)*6,pause:0,t:0,cry:0};c.sx=(c.x0+c.x1)/2;c.x=c.sx;return c}),dead:false}},
 update(g,dt,s){
  if(g.state==='collapse'){s.dead=true;return}
  if(s.dead&&g.state==='play'){s.dead=false;for(const c of s.list){c.x=c.sx;c.pause=0}}
  if(g.state!=='play')return;const P=g.P;
  for(const c of s.list){c.t+=dt;c.cry-=dt;
   if(c.pause>0)c.pause-=dt;
   else{c.x+=c.dir*c.K.sp*dt;
    if(c.x>c.x1){c.x=c.x1;c.dir=-1;c.pause=0.3+hash(c.t*13)*0.7}
    else if(c.x<c.x0){c.x=c.x0;c.dir=1;c.pause=0.3+hash(c.t*17)*0.7}
    else if(hash(Math.floor(c.t*3)+c.ph)<0.012)c.pause=0.4+hash(c.t)*0.6}
   const hw=c.K.w/2-2.5,hh=c.K.h-1.5;
   if(P.x+P.w-1>c.x-hw&&P.x+1<c.x+hw&&P.y+P.h>c.y-hh&&P.y<c.y){collapse('panic');return}
   const d=Math.abs(P.x+6-c.x);if(d<4*T&&c.cry<=0){c.cry=1.5+hash(c.t)*2.5;Snd.tone(c.kind==='clock'?1400:c.kind==='crab'?500:900,c.kind==='clock'?1400:c.kind==='crab'?380:1500,0.025*(1-d/(4*T)),0.09,c.kind==='clock'?'square':'triangle')}
  }},
 contrib(g,s){let r=0;const P=g.P;for(const c of s.list){const d=Math.abs(P.x+6-c.x);if(d<3*T&&Math.abs(P.y+P.h-c.y)<30)r+=2.5*(1-d/(3*T))}return{rate:r,expo:0}},
 drawFront(ctx,g,s){for(const c of s.list)drawCritter(ctx,g,c)},
 drawPost(ctx,g,s){ctx.save();ctx.globalCompositeOperation='lighter';
  for(const c of s.list)for(const e of critEyes(g,c)){const gl=ctx.createRadialGradient(e[0],e[1],0,e[0],e[1],3.2);gl.addColorStop(0,'rgba(255,45,25,0.55)');gl.addColorStop(1,'rgba(255,45,25,0)');ctx.fillStyle=gl;ctx.fillRect(e[0]-3.2,e[1]-3.2,6.4,6.4);
   ctx.fillStyle='rgba(255,110,80,0.95)';ctx.beginPath();ctx.arc(e[0],e[1],e[2]||0.6,0,6.2832);ctx.fill()}
  ctx.restore()}
});
function critEyes(g,c){const f=c.dir,x=c.x,y=c.y,t=g.time+c.ph,P=g.P;
 switch(c.kind){
  case'rat':return[[x+f*10.5,y-5,0.6]];
  case'eye':{const a=Math.atan2(P.y+8-(y-7),P.x+6-x);return[[x+Math.cos(a)*1.6,y-7+Math.sin(a)*1.4,1.1]]}
  case'roach':return[[x+f*8.2,y-3.4,0.45]];
  case'clock':return[[x+f*3,y-10.5,0.5],[x+f*5.5,y-9.5,0.45]];
  case'larva':{const hx=x+f*8;return[[hx+f*1.2,y-3.2-Math.max(0,Math.sin(t*4))*1.5,0.5]]}
  case'thorn':return[[x+f*3,y-7,0.5],[x+f*4.6,y-6.2,0.45],[x+f*1.6,y-7.6,0.4]];
  case'crab':{const o=Math.sin(t*3)*0.6;return[[x-2.5,y-11+o,0.55],[x+2.5,y-11-o,0.55]]}
  case'slug':return[[x+f*11,y-11,0.5],[x+f*8.5,y-10,0.45]];
 }return[]}
function drawCritter(ctx,g,c){
 const t=g.time+c.ph,mv=c.pause<=0,wk=mv?t*(c.K.sp*0.45):0;
 ctx.save();ctx.translate(c.x,c.y);ctx.scale(c.dir,1);ctx.fillStyle='#030303';ctx.strokeStyle='#030303';ctx.lineCap='round';ctx.lineJoin='round';
 const legs=(n,x0,x1,top,len,sp)=>{ctx.lineWidth=0.7;ctx.beginPath();for(let i=0;i<n;i++){const lx=lerp(x0,x1,n>1?i/(n-1):0.5),a=Math.sin(wk*sp+i*2.1)*2;ctx.moveTo(lx,top);ctx.lineTo(lx+a-1,top+len*0.5-1);ctx.lineTo(lx+a*1.4,0)}ctx.stroke()};
 switch(c.kind){
  case'rat':{ // ratto della città
   legs(4,-5,5,-3,3,1.2);
   ctx.beginPath();ctx.ellipse(-1,-4.2,8,3.6,0,0,6.2832);ctx.fill();
   ctx.beginPath();ctx.moveTo(5,-6.6);ctx.quadraticCurveTo(10,-6,12.6,-3.4);ctx.lineTo(6,-1.4);ctx.fill();
   ctx.beginPath();ctx.arc(6.4,-7,1.7,0,6.2832);ctx.fill();
   ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(-8.5,-3.5);ctx.quadraticCurveTo(-16,-1+Math.sin(t*6)*1.5,-21,-4+Math.sin(t*5)*2.5);ctx.stroke();
   ctx.lineWidth=0.3;ctx.strokeStyle='rgba(200,200,195,0.35)';ctx.beginPath();for(const k of[-1,0,1]){ctx.moveTo(12,-3.6);ctx.lineTo(15.5,-3.6+k*1.3)}ctx.stroke();break}
  case'eye':{ // un occhio che cammina e ti fissa
   ctx.lineWidth=0.8;ctx.beginPath();for(let i=0;i<4;i++){const lx=-4+i*2.7,a=Math.sin(wk*1.4+i*1.7)*1.6;ctx.moveTo(lx*0.6,-4);ctx.lineTo(lx+a,-2.6);ctx.lineTo(lx*1.2+a,0)}ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,-7,6,5.6,0,0,6.2832);ctx.fill();
   ctx.scale(c.dir,1);const bl=((t*0.8)%3.4)<0.12?0.15:1;
   ctx.fillStyle='rgba(222,216,204,0.95)';ctx.beginPath();ctx.ellipse(0,-7,4.2,3.4*bl,0,0,6.2832);ctx.fill();
   ctx.fillStyle='#030303';ctx.beginPath();ctx.moveTo(-6,-10.5);ctx.quadraticCurveTo(0,-13.5,6,-10.5);ctx.lineTo(4,-9);ctx.quadraticCurveTo(0,-11,-4,-9);ctx.fill();break}
  case'roach':{ // scarafaggio delle stanze
   ctx.lineWidth=0.6;ctx.beginPath();for(let i=0;i<3;i++){const lx=-3+i*3.2,a=Math.sin(wk*2+i*2.4)*2.2;ctx.moveTo(lx,-2.5);ctx.lineTo(lx-2+a,-1);ctx.lineTo(lx-3.5+a*1.3,0);ctx.moveTo(lx,-2.5);ctx.lineTo(lx+1-a,-1);ctx.lineTo(lx+2-a*1.2,0)}ctx.stroke();
   ctx.beginPath();ctx.ellipse(-0.5,-3.2,7,3,0,0,6.2832);ctx.fill();ctx.beginPath();ctx.ellipse(6.8,-2.8,2.2,1.7,0,0,6.2832);ctx.fill();
   ctx.strokeStyle='rgba(200,200,190,0.22)';ctx.lineWidth=0.4;ctx.beginPath();ctx.moveTo(-7,-3.4);ctx.lineTo(5,-3.4);ctx.stroke();
   ctx.strokeStyle='#030303';ctx.lineWidth=0.4;ctx.beginPath();for(const k of[-1,1]){ctx.moveTo(8,-3.4);ctx.quadraticCurveTo(12,-7+k+Math.sin(t*7+k)*1.5,16,-5.5+k*1.6+Math.sin(t*5+k)*2)}ctx.stroke();break}
  case'clock':{ // insetto a molla, ticchetta
   legs(4,-4,4,-4,4,1);
   ctx.beginPath();ctx.arc(0,-6.5,5.6,0,6.2832);ctx.fill();
   ctx.fillStyle='rgba(205,198,182,0.85)';ctx.beginPath();ctx.arc(0.6,-6.5,3.9,0,6.2832);ctx.fill();
   const tk=Math.floor(t*2);ctx.strokeStyle='#030303';ctx.lineWidth=0.6;ctx.beginPath();ctx.moveTo(0.6,-6.5);ctx.lineTo(0.6+Math.cos(tk*0.52-1.57)*3,-6.5+Math.sin(tk*0.52-1.57)*3);ctx.moveTo(0.6,-6.5);ctx.lineTo(0.6+Math.cos(t*0.2)*1.9,-6.5+Math.sin(t*0.2)*1.9);ctx.stroke();
   ctx.fillStyle='#030303';ctx.save();ctx.translate(-5.8,-8);ctx.rotate(t*3);ctx.fillRect(-2.2,-0.6,4.4,1.2);ctx.fillRect(-0.6,-2.2,1.2,4.4);ctx.restore();
   ctx.beginPath();ctx.arc(3.2,-10.2,1.8,0,6.2832);ctx.arc(5.4,-9.4,1.6,0,6.2832);ctx.fill();break}
  case'larva':{ // larva della caverna, avanza a onde
   for(let i=0;i<6;i++){const x=-7+i*3,a=Math.max(0,Math.sin(t*4-i*0.9))*(mv?2.6:0.6),r=1.8+Math.sin(i/5*Math.PI)*1.1;ctx.beginPath();ctx.arc(x,-r-a,r,0,6.2832);ctx.fill()}
   ctx.beginPath();ctx.arc(8.5,-2.6-Math.max(0,Math.sin(t*4))*1.5,2.2,0,6.2832);ctx.fill();break}
  case'thorn':{ // ragnetto spinoso, figlio del mostro
   ctx.lineWidth=0.7;ctx.beginPath();for(let i=0;i<4;i++){for(const sd of[-1,1]){const hx=sd*1.5,ph=wk*1.5+i*1.3+(sd>0?0:3),fx=sd*(4+i*1.8)+Math.sin(ph)*1.6,kx=(hx+fx)/2+sd*0.5,ky=-11+i*0.6;ctx.moveTo(hx,-6);ctx.lineTo(kx,ky);ctx.lineTo(fx,-Math.max(0,Math.sin(ph+1.6))*1.4)}}ctx.stroke();
   ctx.beginPath();ctx.ellipse(-1,-6.5,4.6,3.8,0,0,6.2832);ctx.fill();ctx.beginPath();ctx.arc(3,-6.2,2.6,0,6.2832);ctx.fill();
   for(let i=0;i<6;i++){const a=Math.PI+0.2+i*0.5;ctx.beginPath();ctx.moveTo(-1+Math.cos(a-0.2)*4,-6.5+Math.sin(a-0.2)*3.4);ctx.lineTo(-1+Math.cos(a)*7.2,-6.5+Math.sin(a)*6);ctx.lineTo(-1+Math.cos(a+0.2)*4,-6.5+Math.sin(a+0.2)*3.4);ctx.fill()}break}
  case'crab':{ // granchio della marea, cammina di lato e chiude le chele
   ctx.scale(c.dir,1);ctx.lineWidth=0.8;ctx.beginPath();for(let i=0;i<3;i++)for(const sd of[-1,1]){const a=Math.sin(wk*1.6+i*2+(sd>0?1.5:0))*1.4,hx=sd*(3+i*1.6);ctx.moveTo(hx,-4);ctx.lineTo(hx+sd*3+a,-5.5);ctx.lineTo(hx+sd*5+a,0)}ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,-5.2,7.5,3.8,0,Math.PI,0);ctx.lineTo(6,-3.4);ctx.quadraticCurveTo(0,-1.6,-6,-3.4);ctx.fill();
   const op=0.3+0.35*Math.abs(Math.sin(t*2.6));for(const sd of[-1,1]){ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(sd*5,-6);ctx.lineTo(sd*8,-10);ctx.stroke();
    ctx.save();ctx.translate(sd*8.5,-11);ctx.scale(sd,1);ctx.rotate(-0.4);ctx.beginPath();ctx.ellipse(1.6,0,3,1.8,0,0,6.2832);ctx.fill();ctx.rotate(op);ctx.beginPath();ctx.ellipse(2.4,1.2,2.4,0.9,0,0,6.2832);ctx.fill();ctx.restore()}
   ctx.lineWidth=0.6;ctx.beginPath();const o=Math.sin(t*3)*0.6;ctx.moveTo(-2,-7.6);ctx.lineTo(-2.5,-11+o);ctx.moveTo(2,-7.6);ctx.lineTo(2.5,-11-o);ctx.stroke();break}
  case'slug':{ // lumaca d'ombra, lentissima, lascia una scia
   ctx.strokeStyle='rgba(200,205,200,0.18)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(-26,-0.4);ctx.lineTo(-8,-0.4);ctx.stroke();ctx.strokeStyle='#030303';
   const st=mv?Math.sin(t*1.6)*1.2:0;ctx.beginPath();ctx.moveTo(-10-st,0);ctx.quadraticCurveTo(-6,-7.5,2,-6.5);ctx.quadraticCurveTo(9,-6,10.5+st,-1.5);ctx.lineTo(11+st,0);ctx.closePath();ctx.fill();
   ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(8,-5);ctx.quadraticCurveTo(9.5,-8,11,-11);ctx.moveTo(7,-5.2);ctx.quadraticCurveTo(7.6,-8,8.5,-10);ctx.stroke();break}
 }
 ctx.restore();
}
/* ===== Meccanica: il mostro =====
   Una creatura dalle zampe lunghe che esce dal buio e insegue il bambino. È più lenta di lui.
   Si uccide facendole cadere addosso un'ancora pesante al momento giusto. Muore in agonia. */
registerMechanic('monster',{
 init(g,d){return{sx:d.x*T,x:d.x*T,gy:d.y*T,wake:d.wake*T,tx:d.trapX*T,lever:d.lever,state:'hidden',wp:0,vx:0,t:0,ay:80,avy:0,dead:false,gr:0,step:0,riseOn:!!d.rise,rise:d.rise?0:1}},
 reset(s){if(s.dead)return;s.state='hidden';s.x=s.sx;s.vx=0;s.ay=80;s.avy=0;s.rise=s.riseOn?0:1;s.sp=0},
 update(g,dt,s){
  const P=g.P,pc=P.x+6,lv=g.levers.find(l=>l.id===s.lever),down=s.gy-30,bodyY=s.gy-70;
  if(g.state==='collapse'){s.dying0=true;return}
  if(s.dying0&&g.state==='play'){s.dying0=false;MECH.monster.reset(s)}
  // ancora
  if(!s.dead){
   if(lv&&lv.on){s.avy+=1900*dt;s.ay=Math.min(down,s.ay+s.avy*dt);
    const near=Math.abs(s.x-(s.tx+T))<38&&s.state==='chase'&&s.rise>=1;
    if(near&&s.ay+30>=bodyY-22){s.state='dying';s.dead=true;s.t=0;Snd.crack();Snd.boom(1);g.jolt=9;startCine(g,'mostro');
     for(let k=0;k<10;k++)fxAdd('smoke',s.x+(Math.random()-.5)*70,s.gy-4,(Math.random()-.5)*60,-6-Math.random()*10,1.1,2+Math.random()*2)}}
   else{s.avy=0;s.ay=Math.max(80,s.ay-140*dt)}}
  if(s.state==='dying'){s.t+=dt;s.ay=Math.max(s.ay,monCrush(s).top-30);
   if(Math.random()<dt*2.5)fxAdd('smoke',s.x+(Math.random()-.5)*40,s.gy-6,(Math.random()-.5)*20,-8,1,1.5+Math.random());
   if(s.t>0.15&&!s.sc){s.sc=1;Snd.tone(900,110,0.12,1.4,'sawtooth');Snd.env(Snd.wb,0,'bandpass',700,0.2,1.2,0.6)}
   if(s.t>1.8&&!s.g1){s.g1=1;Snd.tone(150,62,0.14,1.6,'sawtooth')}
   if(s.t>3.4&&!s.g2){s.g2=1;Snd.tone(120,50,0.12,1.8,'sawtooth')}
   if(s.t>5.0&&!s.g3){s.g3=1;Snd.tone(90,36,0.1,2.2,'sawtooth')}
   if(s.t>6.4)s.state='dead';return}
  if(s.state==='dead'||g.state!=='play')return;
  if(s.state==='hidden'&&pc>s.wake){s.state='chase';Snd.tone(70,40,0.3,1.8,'sawtooth');Snd.boom(0.6);if(s.riseOn)for(let k=0;k<16;k++)fxAdd('dust',s.x+(Math.random()-.5)*70,s.gy+6,(Math.random()-.5)*60,-40-Math.random()*50,0.9,1.6)}
  if(s.state!=='chase')return;
  if(s.rise<1){s.rise=Math.min(1,s.rise+dt/1.8);return}
  // inseguimento (si ferma davanti all'ancora se è a terra)
  const dir=Math.sign(pc-s.x);let v=dir*72;
  const blocked=s.ay>=down-1&&dir>0&&s.x+36>s.tx&&s.x<s.tx+2*T;
  if(blocked)v=0;
  s.vx=v;s.x+=v*dt;s.wp+=Math.abs(v)*dt*0.075;
  s.gr-=dt;if(s.gr<0){s.gr=3+Math.random()*3;Snd.tone(78,52,0.12,1.2,'sawtooth')}
  const st=Math.floor(s.wp/1.05);if(st!==s.step){s.step=st;Snd.env(Snd.bb,0,'lowpass',160,0.12,0.18)}
  if(Math.abs(pc-s.x)<38&&P.y+P.h>bodyY-20)collapse('panic');
 },
 contrib(g,s){if(s.state!=='chase')return{rate:0,expo:0};const d=Math.abs(g.P.x+6-s.x),f=clamp(1-d/(12*T),0,1);return{rate:2+9*f,expo:0.2+0.6*f}},
 drawFront(ctx,g,s){
  const ax=s.tx,lv=g.levers.find(l=>l.id===s.lever);
  // la fune: dalla leva sale al soffitto, passa su due carrucole e regge l'ancora
  if(lv){ctx.strokeStyle='#060606';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(lv.x,lv.y-6);ctx.lineTo(lv.x,66);ctx.lineTo(ax+T,66);ctx.stroke();
   for(const px of[lv.x,ax+T]){ctx.fillStyle='#060606';ctx.beginPath();ctx.arc(px,66,4,0,6.2832);ctx.fill();ctx.strokeStyle='rgba(210,210,205,0.18)';ctx.lineWidth=0.7;ctx.beginPath();ctx.arc(px,66,4,3.4,5.6);ctx.stroke()}}
  if(s.state!=='hidden')drawMonster(ctx,g,s);
  // catena e ancora
  ctx.strokeStyle='#060707';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax+T,70);ctx.lineTo(ax+T,s.ay);ctx.stroke();
  for(let y=76;y<s.ay;y+=6){ctx.strokeStyle='rgba(200,205,210,0.12)';ctx.lineWidth=0.8;ctx.beginPath();ctx.ellipse(ax+T,y,1.6,2.6,0,0,6.2832);ctx.stroke()}
  ctx.fillStyle='#08090a';ctx.beginPath();ctx.moveTo(ax+4,s.ay+30);ctx.lineTo(ax+2*T-4,s.ay+30);ctx.lineTo(ax+2*T-8,s.ay+6);ctx.lineTo(ax+T+5,s.ay);ctx.lineTo(ax+T-5,s.ay);ctx.lineTo(ax+8,s.ay+6);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(210,215,220,0.18)';ctx.fillRect(ax+6,s.ay+28,2*T-12,1.2);
 },
 drawPost(ctx,g,s){if(s.state==='hidden')return;drawMonEyes(ctx,g,s)}
});
function drawMonEyes(ctx,g,s){const M=monGeo(g,s);if(M.dead)return;const A=s.alpha==null?1:s.alpha;
  ctx.save();if(M.sink>0){ctx.beginPath();ctx.rect(M.bx-300,-500,600,500+s.gy+4);ctx.clip()}ctx.globalCompositeOperation='lighter';ctx.globalAlpha=A;
  M.eyes.forEach(([x,y,r],i)=>{if(M.dying&&s.t>0.9+i*0.55)return;const f=(M.dying?(0.6+0.4*Math.sin(s.t*30+i)):1)*(((g.time+i*0.7)%3.3)<0.1?0.15:1);
   const gl=ctx.createRadialGradient(x,y,0,x,y,r*3.4);gl.addColorStop(0,`rgba(255,40,22,${0.55*f})`);gl.addColorStop(1,'rgba(255,40,22,0)');ctx.fillStyle=gl;ctx.fillRect(x-r*3.4,y-r*3.4,r*6.8,r*6.8);
   ctx.fillStyle=`rgba(255,120,90,${0.95*f})`;ctx.beginPath();ctx.ellipse(x,y,r,r*0.75,0,0,6.2832);ctx.fill();
   ctx.fillStyle=`rgba(40,0,0,${0.9*f})`;ctx.beginPath();ctx.ellipse(x+M.face*r*0.25,y,r*0.28,r*0.6,0,0,6.2832);ctx.fill()});
  ctx.restore()}
// geometria condivisa del mostro (corpo, testa, occhi)
function monGeo(g,s){
 const t=g.time,dying=s.state==='dying',dead=s.state==='dead',k=dying?sstep(0,6,s.t):dead?1:0,sink=(1-sstep(0,1,s.rise==null?1:s.rise))*100;
 const spasm=dying?(1-k)*(0.5+0.5*Math.abs(Math.sin(s.t*23))):0,face=s.fixFace||(dead||dying?(s.face0||1):(Math.sign(g.P.x+6-s.x)||1));if(!dying&&!dead)s.face0=face;
 const C=monCrush(s),bx=s.x+(dying?(Math.random()-.5)*3*spasm:0),by=C.by+sink+(dying||dead?0:Math.sin(t*2.1)*1.6),sq=C.sq,sx=C.sx,gy=s.gy;
 // mappa un punto del corpo nello spazio schiacciato (rispetto al suolo)
 const mp=(x,y)=>[bx+(x-bx)*sx,gy+(y-gy)*sq];
 const h0=mp(bx+face*36,by+10),hx=h0[0],hy=h0[1];
 const eyes=[[6,-5,2.6],[1,-7,2.2],[9,-1,1.7],[3,-2,1.5],[-3,-6,1.3],[7,-9,1.2],[-1,-10,1.1],[10,-6,1]].map(([ex,ey,er])=>{const q=mp(bx+face*36+face*ex,by+10+ey);return[q[0],q[1],er]});
 return{t,dying,dead,k,sink,spasm,face,bx,by,hx,hy,eyes,sq,sx,crush:C.crush,mp};
}
function monCrush(s){
 const dying=s.state==='dying',dead=s.state==='dead',st=dying?s.t:dead?99:0,crush=sstep(0,0.22,st),gy=s.gy;
 // rimbalzo breve dopo l'impatto, poi tremiti sempre più deboli
 const wob=dying?Math.exp(-st*5)*Math.sin(st*38)*0.08*crush+Math.sin(st*27)*0.015*(1-sstep(1,6,st)):0;
 const sq=1-0.52*crush+wob,sx=1+0.16*crush,by=lerp(gy-70,gy-25,crush);
 return{crush,sq,sx,by,top:gy+(by-31-gy)*sq};
}
function taper(x0,y0,x1,y1,w0,w1){const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
 ctx.beginPath();ctx.moveTo(x0+nx*w0/2,y0+ny*w0/2);ctx.lineTo(x1+nx*w1/2,y1+ny*w1/2);ctx.lineTo(x1-nx*w1/2,y1-ny*w1/2);ctx.lineTo(x0-nx*w0/2,y0-ny*w0/2);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.arc(x0,y0,w0/2,0,6.2832);ctx.fill()}
function drawMonster(ctx,g,s){
 const M=monGeo(g,s),{t,dying,dead,k,sink,spasm,face,bx,by,mp,sq,sx,crush}=M,gy=s.gy,A=s.alpha==null?1:s.alpha;
 ctx.save();ctx.globalAlpha=A;if(sink>0){ctx.beginPath();ctx.rect(bx-300,-500,600,500+gy+4);ctx.clip()}
 // luce fredda dall'alto mentre muore, perché si veda bene
 if(dying||dead){const a=0.22*sstep(0,0.6,dying?s.t:9)*(dead?0.6:1);ctx.save();ctx.globalCompositeOperation='lighter';const lg=ctx.createRadialGradient(bx,by,0,bx,by,120);lg.addColorStop(0,`rgba(225,228,230,${a})`);lg.addColorStop(1,'rgba(225,228,230,0)');ctx.fillStyle=lg;ctx.fillRect(bx-120,by-120,240,240);ctx.restore()}
 // pozza nera che si allarga
 if(dying||dead){const r=10+68*sstep(0.1,6,dying?s.t:9);ctx.fillStyle='rgba(1,1,1,0.96)';ctx.beginPath();ctx.ellipse(bx,gy+1.5,r,2.2+2.5*k,0,0,6.2832);ctx.fill()}
 ctx.fillStyle='#020202';ctx.strokeStyle='#020202';ctx.lineCap='round';ctx.lineJoin='round';
 // otto zampe lunghe e appuntite: prima quelle lontane, poi quelle vicine
 const curl=dying?sstep(1.6,5.6,s.t):dead?1:0;
 for(let pass=0;pass<2;pass++)for(let i=0;i<4;i++){
  const n=pass*4+i,hp=mp(bx+face*(-20+i*13),by+6),hipX=hp[0],hipY=hp[1],spread=(-46+i*30+(pass?6:-6))*face*(1+0.5*crush),ph=s.wp+n*1.3+(pass?Math.PI:0);
  let fx=hipX+spread+Math.sin(ph)*16*face,fy=gy-Math.max(0,Math.sin(ph+1.57))*12;
  if(dying){const w=Math.sin(s.t*(22-14*k)+n*1.9)*24*spasm;fx=hipX+spread*(1-0.4*curl)+w;fy=gy-Math.abs(Math.sin(s.t*(17-10*k)+n))*26*spasm}
  if(curl>0){const cx=bx+face*(-30+i*20)*1.2,cy=gy-2;fx=lerp(fx,cx,curl*0.75);fy=lerp(fy,cy,curl*0.75)}
  const L1=58-12*curl,L2=60-14*curl,kn=ik(hipX,hipY,fx,fy,L1,L2,(fx-hipX)>0?-1:1);
  ctx.globalAlpha=(pass?1:0.92)*A;
  taper(hipX,hipY,kn[0],kn[1],5.4,3.4);taper(kn[0],kn[1],kn[2],kn[3],3.2,0.5);
  // spina sul ginocchio
  ctx.beginPath();ctx.moveTo(kn[0]-2,kn[1]);ctx.lineTo(kn[0]+face*1.5,kn[1]-7);ctx.lineTo(kn[0]+2,kn[1]+0.5);ctx.fill();
  if(pass){ctx.strokeStyle='rgba(205,210,210,0.16)';ctx.lineWidth=0.6;ctx.beginPath();ctx.moveTo(hipX,hipY-2);ctx.lineTo(kn[0],kn[1]-1.5);ctx.stroke();ctx.strokeStyle='#020202'}
 }
 ctx.globalAlpha=A;
 // il corpo: schiacciato verso il suolo quando l'ancora lo colpisce
 ctx.save();ctx.translate(bx,gy);ctx.scale(sx,sq);ctx.translate(-bx,-gy);
 const hx=bx+face*36,hy=by+10;
 // addome gonfio e irsuto
 const ax0=bx-face*18,ay0=by-6+(dying?Math.sin(s.t*9)*2*spasm:0),br=1+0.04*Math.sin(t*(dying?8:1.8));
 ctx.beginPath();for(let i=0;i<=36;i++){const a=i/36*6.2832,r=1+0.07*Math.sin(a*5+1)+0.05*hash(i*3+1);ctx.lineTo(ax0+Math.cos(a)*34*r*br,ay0+Math.sin(a)*25*r*br)}ctx.closePath();ctx.fill();
 ctx.lineWidth=1.1;ctx.beginPath();for(let i=0;i<46;i++){const a=Math.PI*0.95+i/45*Math.PI*1.1,r0=33,l=5+hash(i*7)*8+Math.sin(t*3+i)*1.2;
  const x=ax0+Math.cos(a)*r0,y=ay0+Math.sin(a)*(24-6*k);ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a+0.25*face)*l,y+Math.sin(a+0.25*face)*l)}ctx.stroke();
 // torace
 ctx.beginPath();ctx.ellipse(bx+face*14,by+6,21,15-3*k,face*0.15,0,6.2832);ctx.fill();
 // testa con mandibole
 ctx.beginPath();ctx.ellipse(hx,hy,13,11-2*k,face*0.2,0,6.2832);ctx.fill();
 const op=dead?0.15:dying?0.35+0.45*Math.abs(Math.sin(s.t*(14-8*k))):0.25+0.2*Math.sin(t*4)+(g.k>0.5?0.15:0);
 for(const sd of[-1,1]){const rx=hx+face*10,ry=hy+4+sd*2,a=sd*op+(sd>0?0.5:-0.1);
  ctx.save();ctx.translate(rx,ry);ctx.scale(face,1);ctx.rotate(a);
  ctx.beginPath();ctx.moveTo(0,-3);ctx.quadraticCurveTo(12,-4,15,4);ctx.quadraticCurveTo(10,1,0,3);ctx.closePath();ctx.fill();
  // denti
  ctx.fillStyle='rgba(205,200,188,0.9)';for(let j=0;j<4;j++){const x=3+j*3;ctx.beginPath();ctx.moveTo(x,2.2-sd*0.2);ctx.lineTo(x+1,2.2+sd*2.6);ctx.lineTo(x+2,2.2);ctx.fill()}
  ctx.fillStyle='#020202';ctx.restore()}
 // bava che cola
 if(!dead){ctx.strokeStyle='rgba(190,192,188,0.35)';ctx.lineWidth=0.5;ctx.beginPath();for(let j=0;j<2;j++){const x=hx+face*(20+j*3),l=6+((t*7+j*3)%10);ctx.moveTo(x,hy+6);ctx.lineTo(x+Math.sin(t+j)*0.6,hy+6+l)}ctx.stroke()}
 // contorno appena illuminato
 ctx.strokeStyle='rgba(210,214,214,0.2)';ctx.lineWidth=0.9;ctx.beginPath();ctx.ellipse(ax0,ay0,34,25-6*k,0,3.5,5.7);ctx.stroke();
 ctx.restore();ctx.restore();
}
/* La barchetta: scena del capitolo VII. Il bambino attraversa il mare di notte; sotto la barca passa un'ombra con tanti occhi. */
function drawBoatScene(g,t,len){
 const s=H/VH,vw=W/s;ctx.setTransform(s,0,0,s,0,0);
 const sk=ctx.createLinearGradient(0,0,0,VH);sk.addColorStop(0,'#04070a');sk.addColorStop(0.55,'#0d171c');sk.addColorStop(1,'#020304');ctx.fillStyle=sk;ctx.fillRect(0,0,vw,VH);
 for(let i=0;i<9;i++){const cx=((i*97-t*7)%(vw+260)+vw+260)%(vw+260)-130;ctx.fillStyle='rgba(18,27,33,0.7)';ctx.beginPath();ctx.ellipse(cx,34+(i%3)*22,95,16,0,0,6.2832);ctx.fill()}
 // faro
 const lx=vw*0.84,ly=150;ctx.fillStyle='#070b0d';ctx.beginPath();ctx.moveTo(lx-8,182);ctx.lineTo(lx-4,ly);ctx.lineTo(lx+4,ly);ctx.lineTo(lx+8,182);ctx.fill();ctx.fillRect(lx-6,ly-8,12,8);
 const a=t*0.8,dir=Math.cos(a);ctx.save();ctx.globalCompositeOperation='lighter';const bg=ctx.createLinearGradient(lx,0,lx+dir*300,0);bg.addColorStop(0,'rgba(255,238,200,0.28)');bg.addColorStop(1,'rgba(255,238,200,0)');
 ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(lx,ly-4);ctx.lineTo(lx+dir*300,ly-4-30*Math.abs(dir));ctx.lineTo(lx+dir*300,ly-4+30*Math.abs(dir));ctx.closePath();ctx.fill();ctx.restore();
 ctx.fillStyle='rgba(255,236,200,0.9)';ctx.beginPath();ctx.arc(lx,ly-4,2.4,0,6.2832);ctx.fill();
 // mare: strati di onde
 const wave=(x,k)=>182+k*20+Math.sin(x*0.035+t*(0.7+k*0.25)+k)*(2+k*1.4)+Math.sin(x*0.09-t*1.3)*0.8;
 for(let k=0;k<3;k++){ctx.fillStyle=['#0b1418','#0a1216','#081013'][k];ctx.beginPath();ctx.moveTo(0,VH);for(let x=0;x<=vw;x+=6)ctx.lineTo(x,wave(x,k));ctx.lineTo(vw,VH);ctx.fill();
  ctx.strokeStyle='rgba(150,180,190,0.1)';ctx.lineWidth=0.8;ctx.beginPath();for(let x=0;x<=vw;x+=6){const y=wave(x,k);if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke()}
 // i due moli: quello da cui parti e quello dove arrivi, sotto il faro
 ctx.fillStyle='#050708';ctx.fillRect(-4,176,vw*0.09,6);for(let i=0;i<3;i++)ctx.fillRect(vw*0.01+i*vw*0.03,176,2.4,40);
 ctx.fillRect(vw*0.8,176,vw*0.2+4,6);for(let i=0;i<4;i++)ctx.fillRect(vw*0.81+i*vw*0.05,176,2.4,40);
 // barca
 const bx=lerp(vw*0.12,vw*0.72,sstep(0.5,len-1,t)),fear=sstep(5.8,6.5,t)*(1-sstep(10,11,t)),by=200+Math.sin(t*1.6)*2.2,rot=Math.sin(t*1.3)*0.05+fear*Math.sin(t*6)*0.1;
 ctx.save();ctx.translate(bx,by);ctx.rotate(rot);
 // il bambino seduto che rema (fermo e tremante quando passa l'ombra)
 const row=fear>0.5?0:Math.sin(t*2.4),o={hipY:-4,lean:0.12+row*0.12,fx0:5,fy0:-2,fx1:6,fy1:-2.5,hx0:9+row*4,hy0:-11,hx1:8+row*4,hy1:-10.5,headT:fear>0.5?-0.25:0.1,chest:1+0.03*Math.sin(t*2)};
 if(fear>0.5){o.hx0=6+Math.sin(t*40)*0.6;o.hx1=5.5}
 ctx.save();ctx.scale(1.25,1.25);
 // palloncini sopra la sua testa
 const n=Math.max(1,g.bal.length),kx=5,ky=-34;ctx.strokeStyle='rgba(150,170,180,0.35)';ctx.lineWidth=0.6;ctx.beginPath();ctx.moveTo(8,-11);ctx.lineTo(kx,ky);for(let i=0;i<n;i++){const sl=SLOTS_B[i%8];ctx.moveTo(kx,ky);ctx.lineTo(kx+sl[0]*0.8,ky+sl[1]*0.8+6)}ctx.stroke();
 for(let i=0;i<n;i++){const sl=SLOTS_B[i%8];drawBalloon(kx+sl[0]*0.8,ky+sl[1]*0.8+Math.sin(t*1.4+i)*0.5,5.8,0,'rgba(190,210,220,0.25)',null,null,t,i)}
 drawRig(o,'#050606','#030404','rgba(200,215,225,0.22)',{sw:0,hd:0},{t,k:fear*0.8});ctx.restore();
 // remo
 const oa=0.6+row*0.5;ctx.strokeStyle='#120d0a';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(10,-13);ctx.lineTo(10+Math.cos(oa)*34,-13+Math.sin(oa)*34);ctx.stroke();
 // scafo
 ctx.fillStyle='#120d0a';ctx.beginPath();ctx.moveTo(-28,-2);ctx.lineTo(30,-2);ctx.quadraticCurveTo(26,12,16,14);ctx.lineTo(-18,14);ctx.quadraticCurveTo(-26,10,-28,-2);ctx.fill();
 ctx.strokeStyle='rgba(220,190,150,0.18)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(-26,1);ctx.lineTo(28,1);ctx.stroke();
 ctx.restore();
 // onda davanti alla barca
 ctx.fillStyle='rgba(6,12,15,0.92)';ctx.beginPath();ctx.moveTo(0,VH);for(let x=0;x<=vw;x+=6)ctx.lineTo(x,210+Math.sin(x*0.05+t*1.5)*2.5);ctx.lineTo(vw,VH);ctx.fill();
 // l'ombra sotto la barca
 const sh=sstep(5,6.5,t)*(1-sstep(10.5,12,t));
 if(sh>0){const sx=lerp(vw+160,-260,sstep(5,12,t)),sy=246;ctx.save();ctx.globalAlpha=sh*0.85;ctx.fillStyle='rgba(0,0,0,0.85)';ctx.beginPath();ctx.ellipse(sx,sy,150,26,0,0,6.2832);ctx.fill();
  ctx.strokeStyle='rgba(120,160,170,0.22)';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(sx,sy,152,28,0,3.3,6.1);ctx.stroke();
  ctx.fillStyle='rgba(170,200,210,0.25)';for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(sx-80+i*22,sy-34-((t*30+i*13)%40),1.2,0,6.2832);ctx.fill()}
  ctx.strokeStyle='rgba(0,0,0,0.8)';ctx.lineWidth=4;for(let i=0;i<6;i++){const lx2=sx-90+i*36;ctx.beginPath();ctx.moveTo(lx2,sy+10);ctx.quadraticCurveTo(lx2+20,sy+40+Math.sin(t*3+i)*6,lx2+10+Math.sin(t*2+i)*10,sy+62);ctx.stroke()}
  for(let i=0;i<7;i++){const ex=sx-60+i*9+(i%2)*4,ey=sy-6+(i%3)*5,f=0.5+0.5*Math.sin(t*4+i);ctx.fillStyle=`rgba(235,228,205,${0.75*f})`;ctx.beginPath();ctx.ellipse(ex,ey,2.6,1.8,0,0,6.2832);ctx.fill();
   ctx.fillStyle=`rgba(190,30,22,${0.9*f})`;ctx.beginPath();ctx.arc(ex,ey,0.9,0,6.2832);ctx.fill()}ctx.restore()}
 // pioggia
 ctx.strokeStyle='rgba(180,200,210,0.16)';ctx.lineWidth=0.6;ctx.beginPath();for(let i=0;i<90;i++){const rx=((hash(i)*vw+t*60*(0.6+hash(i+3)))%vw),ry=((hash(i+9)*VH+t*260)%VH);ctx.moveTo(rx,ry);ctx.lineTo(rx-2,ry+8)}ctx.stroke();
 ctx.setTransform(1,0,0,1,0,0);
 const R=Math.hypot(W,H),vg=ctx.createRadialGradient(bx*s,by*s,R*0.12,bx*s,by*s,R*(0.62-0.15*fear));vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.9)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(fear>0.3){ctx.fillStyle=`rgba(110,16,12,${0.06*fear*(0.5+0.5*Math.sin(t*9))})`;ctx.fillRect(0,0,W,H)}
 const fd=Math.max(1-t/1.2,sstep(len-1.2,len,t));if(fd>0){ctx.fillStyle=`rgba(0,0,0,${fd})`;ctx.fillRect(0,0,W,H)}
}
/* ===== Capitoli =====
   Coordinate in tile (24 px). Pavimento alla riga 12, soffitto righe 0-2.
   Salto: 2 tile. Aggrapparsi: muri di 3-4 tile. Con una cassa sotto: 5 tile. */
const nz=(x,r,p,d,ph,a)=>({x,y:3.4,r,period:p,duty:d,phase:ph,amp:a});
const ce=(x,sw,sp,ph)=>({x,y:3.3,dir:Math.PI/2,sw,sp,ph,fov:0.11,range:12});

/* I · Rumore */
registerChapter({id:1,name:'Rumore',sub:'sovraccarico sensoriale',theme:{top:'#8f9aa0',bot:'#1d2528',far:'city'},
 build(){
  const L=new Level(232,15);L.ceil(0,232,3).floor(0,44).floor(46,232);
  L.solid(14,11,1,1).solid(20,9,2,3).solid(26,11,1,1).solid(33,9,1,3);       // A: salti e prese
  L.solid(71,11,1,1).solid(76,3,6,5);                                         // B: fermacassa, portale
  L.solid(108,3,5,5).solid(122,7,2,5);                                        // C: portale, muro alto
  L.solid(137,7,22,1).solid(160,3,1,5);                                       // D: ponte sottile, muro con porta
  L.solid(204,11,1,1).solid(210,3,5,5);                                       // E
  return{L,
   cps:[{x:4,y:12},{x:50,y:12},{x:88,y:12},{x:128,y:12},{x:176,y:12}],exit:{x:224,y:12},
   boxes:[{x:58,y:11},{x:95,y:11},{x:184,y:11}],
   plates:[{id:'p1',x:68,y:12,w:3},{id:'p2',x:100,y:12,w:2},{id:'p5a',x:192,y:12,w:1},{id:'p5b',x:202,y:12,w:2}],
   levers:[{id:'l2',x:115,y:12},{id:'l4b',x:145,y:12},{id:'l4a',x:155,y:7}],
   doors:[{id:'d1',x:78,y:8,w:1,h:4,plates:['p1']},{id:'d2',x:110,y:8,w:1,h:4,plates:['p2'],levers:['l2']},
    {id:'d4',x:160,y:8,w:1,h:4,levers:['l4a','l4b'],all:true},{id:'d5',x:212,y:8,w:1,h:4,plates:['p5a','p5b'],all:true,latch:true}],
   lifts:[{id:'L1',x:135,y:12,ty:7,w:2,speed:42,loop:true}],
   lamps:[{x:36,y:12},{x:62,y:12},{x:98,y:12},{x:117,y:12},{x:150,y:7},{x:188,y:12},{x:220,y:12}],
   hints:[{x:92,t:'la porta resta aperta solo finché la piastra è premuta.'},{x:126,t:'quel muro è troppo alto senza una cassa.',late:1},
    {x:132,t:'le leve dello stesso colore aprono la stessa porta.'},{x:180,t:'due piastre, una cassa sola.',late:1}],
   mech:{noise:[nz(28,7,4.6,.24,0,.55),nz(40,8,5,.3,1.1,.85),nz(56,8,5,.3,3.6,.85),nz(66,9,4.2,.36,.4,.95),
    nz(104,8,6,.34,0,1),nz(119,8,6,.34,2,1),nz(143,6,5,.4,0,1),nz(153,6,5,.4,2.5,1),nz(197,8,5,.3,0,1),nz(207,8,5,.3,2.5,1)]}};
 }});

/* II · Sguardi */
registerChapter({id:2,name:'Sguardi',sub:'giudizio',theme:{top:'#9a948c',bot:'#292624',far:'hall'},
 build(){
  const L=new Level(236,15);L.ceil(0,236,3).floor(0,236);
  L.clear(76,12,2,3).clear(86,12,2,3).clear(96,12,2,3);
  L.solid(38,3,28,4);L.solid(66,10,2,2);
  L.solid(108,3,42,2);[118,134].forEach(x=>L.solid(x,9,1,3));[126,140].forEach(x=>L.solid(x,10,1,2));
  L.solid(150,10,2,2);L.solid(154,3,6,5);
  L.solid(173,3,5,5);L.solid(190,10,2,2);                                     // E1: portale, pilastro dell'occhio
  L.clear(200,12,10,3);                                                       // E2: fossa con piattaforma mobile
  return{L,
   cps:[{x:3,y:12},{x:70,y:12},{x:122,y:12},{x:161,y:12},{x:179,y:12}],exit:{x:226,y:12},
   boxes:[{x:28,y:11},{x:165,y:11}],
   levers:[{id:'l2',x:145,y:12},{id:'l5',x:170,y:12},{id:'l6',x:184,y:12}],
   doors:[{id:'d3',x:156,y:8,w:1,h:4,levers:['l2']},{id:'d5',x:175,y:8,w:1,h:4,levers:['l5']}],
   lifts:[{id:'L2',x:200,y:12,tx:208,w:2,speed:52,loop:true}],
   lamps:[{x:19,y:12},{x:30,y:12},{x:80,y:12},{x:90,y:12},{x:197,y:12},{x:230,y:12}],
   hints:[{x:30,t:'una cassa ferma gli sguardi.'},{x:163,t:'aprire quella porta ti esporrà.',late:1},{x:196,t:'aspetta che gli occhi guardino altrove.',late:1},{x:166,t:'spingi la cassa: ti fa da scudo.',late:1}],
   mech:{eyes:[
    ce(22,0.9,0.7,0),ce(34,0.9,0.9,2),
    {x:65.4,y:11.3,dir:Math.PI,sw:0.03,sp:1,ph:0,fov:0.5,range:44,stalk:false},
    ce(74,0.7,0.8,0),ce(84,0.7,1,1.5),ce(94,0.7,0.85,3),ce(104,0.7,1.1,4.5),
    {x:149.4,y:11.3,dir:Math.PI,sw:0.03,sp:1,ph:0,fov:0.34,range:20,gain:0.3,stalk:false,lever:'l2'},
    {x:189.4,y:11.3,dir:Math.PI,sw:0.03,sp:1,ph:0,fov:0.36,range:26,gain:0.6,stalk:false,lever:'l6'},
    ce(204.5,0.75,0.6,0)]}};
 }});

/* III · Ritorno */
registerChapter({id:3,name:'Rimando',sub:'procrastinazione',theme:{top:'#7a7064',bot:'#1f1b17',far:'station'},
 build(){
  const L=new Level(200,15);L.ceil(0,200,3).floor(0,200);
  L.solid(14,11,1,1);L.solid(22,10,2,2);                       // bagagli nella sala d'attesa
  L.clear(40,12,7,3);                                           // primo vuoto: il ponte arriva dopo
  L.solid(54,11,1,1);L.solid(60,10,2,2);
  L.clear(72,12,16,3);                                          // due ponti, uno dopo l'altro
  L.solid(95,11,1,1);
  L.solid(112,6,6,6);                                           // il muro: si sale sui gradini che arrivano
  L.solid(124,11,1,1);
  L.clear(132,12,14,3);                                         // tre tratti in sequenza
  return{L,
   cps:[{x:3,y:12},{x:34,y:12},{x:52,y:12},{x:66,y:12},{x:90,y:12},{x:101,y:12},{x:122,y:12},{x:148,y:12}],exit:{x:326,y:12},
   lamps:[{x:6,y:12},{x:66,y:12},{x:101,y:12},{x:148,y:12}],
   hints:[{x:4,t:'il prossimo treno parte domani.'},{x:29,t:'premi la piastra. poi aspetta: il ponte arriva da solo.'},{x:63,t:'ogni ponte dura poco.'},{x:99,t:'i gradini compaiono uno alla volta. sali.',late:1},{x:120,t:'non svegliarli.'},{x:151,t:'qualcuno ti aspetta.'}],
   mech:{
    ritardo:[
     {px:35,py:11,pw:2,b:[{x:40,y:12,w:7,d:2.0,h:7}]},
     {px:68,py:11,pw:2,b:[{x:72,y:12,w:6,d:1.2,h:5},{x:80,y:12,w:8,d:3.0,h:5.5}]},
     {px:103,py:11,pw:2,b:[{x:107,y:10,w:2,d:1.0,h:7},{x:110,y:8,w:2,d:2.0,h:6.5}]},
     {px:127,py:11,pw:2,b:[{x:132,y:12,w:3,d:1.0,h:3.8},{x:137,y:12,w:3,d:2.2,h:3.8},{x:142,y:12,w:4,d:3.4,h:3.8}]}],
    stazione:{rx:166,xd:162.2,clock:166,bench:[8,18,28,47,56,65,92,98,119,128,136,144,154],board:[6,64,118,158]}}};
 }});

/* IV · Scadenza */
registerChapter({id:4,name:'Scadenza',sub:'urgenza',theme:{top:'#a5705a',bot:'#2b1a15',far:'clocks'},
 build(){
  const L=new Level(240,15);L.ceil(0,240,3).floor(0,240);
  L.clear(16,12,2,3);L.solid(22,10,2,2);L.clear(28,12,2,3);L.clear(33,12,6,3);
  L.solid(58,3,1,5);L.solid(66,9,2,3);L.clear(72,12,2,3);L.clear(75,12,5,3);
  L.solid(90,3,10,6);L.clear(95,12,3,3);L.clear(104,12,8,3);
  L.solid(124,11,1,1);L.solid(128,10,2,2);L.clear(133,12,2,3);L.solid(139,9,2,3);L.clear(145,12,5,3);L.clear(153,12,2,3);
  L.solid(173,8,3,4);L.solid(184,3,5,5);L.clear(190,12,7,3);L.solid(201,9,2,3);L.clear(207,12,2,3);L.solid(212,10,2,2);
  return{L,
   cps:[{x:3,y:12},{x:44,y:12},{x:84,y:12},{x:117,y:12},{x:160,y:12}],exit:{x:230,y:12},
   levers:[{id:'l4',x:54,y:12},{id:'l5a',x:166,y:12},{id:'l5b',x:174,y:8},{id:'lend',x:215,y:12}],
   doors:[{id:'d4',x:58,y:8,w:1,h:4,levers:['l4']},{id:'d5',x:186,y:8,w:1,h:4,levers:['l5a','l5b'],all:true}],
   lamps:[{x:232,y:12}],
   hints:[{x:162,t:'due leve. una è in alto.',late:1},{x:206,t:'una leva, prima del muro. tirala.'}],
   mech:{
    deadline:{speeds:[98,98,98,98,94],gaps:[6,7,7,8,10],stop:226},
    crumble:[{x:33,y:12},{x:34,y:12},{x:35,y:12},{x:36,y:12},{x:37,y:12},{x:38,y:12},{x:77,y:12},
     {x:95,y:12},{x:96,y:12},{x:97,y:12},{x:105,y:11},{x:106,y:11},{x:108,y:10},{x:109,y:10},
     {x:145,y:12},{x:146,y:12},{x:147,y:12},{x:148,y:12},{x:149,y:12},
     {x:190,y:12},{x:191,y:12},{x:192,y:12},{x:193,y:12},{x:194,y:12},{x:195,y:12},{x:196,y:12}]}};
 }});

/* V · Eco */
registerChapter({id:5,name:'Eco',sub:'ruminazione',theme:{top:'#6c6f86',bot:'#1a1b26',far:'cave'},
 build(){
  const L=new Level(232,15);L.ceil(0,232,3).floor(0,232);
  L.solid(18,3,5,5);                                   // A
  L.solid(50,3,5,5);                                   // B
  L.solid(76,3,5,5);L.solid(84,3,5,5);                 // C
  L.solid(126,3,5,5);                                  // D
  L.solid(134,10,2,2);L.solid(137,7,15,1);L.solid(137,8,1,4);L.solid(168,7,2,5);  // E: gradino, ponte, sgabuzzino, muro
  L.solid(182,9,3,3);L.solid(198,3,5,5);               // F
  return{L,
   cps:[{x:3,y:12},{x:26,y:12},{x:62,y:12},{x:96,y:12},{x:131,y:12},{x:174,y:12}],exit:{x:224,y:12},
   boxes:[{x:145,y:11}],
   plates:[{id:'p1',x:12,y:12,w:1},{id:'p2a',x:34,y:12,w:1},{id:'p2b',x:44,y:12,w:1},{id:'p3',x:70,y:12,w:1},{id:'p3b',x:82,y:12,w:1},
    {id:'p4a',x:104,y:12,w:1},{id:'p4b',x:112,y:12,w:1},{id:'p4c',x:120,y:12,w:1},{id:'p7a',x:183,y:9,w:1},{id:'p7b',x:192,y:12,w:1}],
   levers:[{id:'l6',x:158,y:12}],
   doors:[{id:'d1',x:20,y:8,w:1,h:4,plates:['p1']},{id:'d2',x:52,y:8,w:1,h:4,plates:['p2a','p2b'],all:true,latch:true},
    {id:'d3a',x:78,y:8,w:1,h:4,plates:['p3','p3b']},{id:'d3b',x:86,y:8,w:1,h:4,plates:['p3','p3b']},
    {id:'d4',x:128,y:8,w:1,h:4,plates:['p4a','p4b','p4c'],all:true,latch:true},{id:'d6',x:150,y:8,w:1,h:4,levers:['l6']},
    {id:'d7',x:200,y:8,w:1,h:4,plates:['p7a','p7b'],all:true,latch:true}],
   lamps:[{x:8,y:12},{x:58,y:12},{x:92,y:12},{x:156,y:12},{x:178,y:12},{x:220,y:12}],
   hints:[{x:5,t:'i pensieri rifanno i tuoi passi, qualche secondo dopo.'},{x:14,t:'aspetta davanti alla porta. il pensiero arriverà alla piastra.',late:1},
    {x:30,t:'due piastre insieme: tu e il tuo pensiero.',late:1},{x:65,t:'più resti fermo, più a lungo il pensiero ritorna.'},
    {x:100,t:'ora i pensieri sono due.'},{x:153,t:'se ti raggiungono, respira: si dissolvono.'}],
   mech:{echo:{zones:[{x0:0,x1:100,delays:[3]},{x0:100,x1:136,delays:[3,6]},{x0:136,x1:240,delays:[3]}]}}};
 }});

/* VI · Gabbia */
registerChapter({id:6,name:'Gabbia',sub:'evitamento',theme:{top:'#6f7d74',bot:'#18201c',far:'cage'},
 build(){
  const L=new Level(232,15);L.ceil(0,232,3).floor(0,232);
  L.solid(45,11,1,1);L.solid(52,3,5,5);                                      // B
  L.solid(68,10,3,2);L.solid(71,8,3,4);L.solid(74,6,4,6);L.solid(78,9,2,3);   // C: scala
  L.solid(113,11,1,1);L.solid(120,3,5,5);                                    // D
  L.solid(149,7,6,5);L.solid(166,3,5,5);                                     // E
  L.solid(176,3,30,6);                                                       // F: corridoio stretto
  return{L,
   cps:[{x:3,y:12},{x:24,y:12},{x:60,y:12},{x:86,y:12},{x:128,y:12},{x:172,y:12}],exit:{x:222,y:12},
   boxes:[{x:32,y:11},{x:92,y:11}],
   plates:[{id:'p2',x:44,y:12,w:1},{id:'p5',x:112,y:12,w:1}],
   levers:[{id:'l7a',x:136,y:12},{id:'l7c',x:144,y:12},{id:'l7b',x:153,y:7}],
   doors:[{id:'d2',x:54,y:8,w:1,h:4,plates:['p2']},{id:'d5',x:122,y:8,w:1,h:4,plates:['p5']},{id:'d7',x:168,y:8,w:1,h:4,levers:['l7a','l7b'],all:true}],
   lifts:[{id:'L7',x:147,y:12,ty:7,w:2,speed:34,levers:['l7c']}],
   lamps:[{x:14,y:12},{x:64,y:12},{x:100,y:12},{x:140,y:12},{x:186,y:12},{x:194,y:12},{x:218,y:12}],
   hints:[{x:5,t:'la paura cresce se le volti le spalle. avvicinati e resta fermo.'},{x:13,t:'respirare vicino a lei la scioglie più in fretta.'},
    {x:27,t:'quella paura tiene premuta la piastra.',late:1},{x:88,t:'se scappi, ricresce. ma non dove c\'è qualcosa.',late:1},{x:131,t:'due leve. una è dietro una paura.',late:1}],
   mech:{fear:[{x:18,y:12},{x:44,y:12},{x:71,y:8},{x:74,y:6},{x:102,y:12},{x:117,y:12},{x:150,y:7},{x:160,y:12},
    {x:182,y:12},{x:190,y:12},{x:198,y:12}]}};
 }});

/* VII · Marea */
registerChapter({id:7,name:'Marea',sub:'panico',theme:{top:'#4f6874',bot:'#0e171c',far:'sea'},
 build(){
  const L=new Level(226,15);L.ceil(0,226,3).floor(0,226,9);
  L.clear(14,9,6,3);L.clear(28,9,8,3);L.solid(36,5,2,4);                     // A
  L.clear(52,9,38,3);L.solid(63,9,2,3);L.solid(75,9,2,3);                    // B: vasca del panico con isole
  L.clear(104,9,36,3);L.solid(106,3,12,7);                                   // C: tunnel sotto la marea
  L.clear(150,9,8,3);L.clear(168,9,8,3);L.solid(176,5,2,4);                  // D: reazione a catena
  L.clear(186,9,36,3);L.solid(194,10,3,2);L.solid(198,8,3,4);L.solid(202,6,3,6);L.solid(206,6,16,6);  // E: fuga
  return{L,
   cps:[{x:3,y:9},{x:44,y:9},{x:94,y:9},{x:144,y:9},{x:182,y:9}],exit:{x:218,y:6},
   boxes:[{x:35,y:11},{x:151,y:11},{x:175,y:11}],
   plates:[{id:'p4',x:156,y:12,w:2}],
   levers:[{id:'l1',x:25,y:9}],
   lamps:[{x:8,y:9},{x:63,y:9},{x:75,y:9},{x:101,y:9},{x:163,y:9},{x:209,y:6}],
   hints:[{x:5,t:'in acqua la paura sale. puoi nuotare premendo salto.'},{x:22,t:'quella leva fa salire l\'acqua.',late:1},
    {x:48,t:"qui l'acqua sale con il panico. sulle isole puoi respirare."},{x:100,t:'la marea va e viene. aspetta che scenda.',late:1},
    {x:146,t:"una cassa può muovere un'altra acqua."}],
   mech:{tide:[{x0:14,x1:20,lo:11.3,hi:11.3},{x0:28,x1:36,lo:11.6,hi:9.05,levers:['l1']},
    {x0:52,x1:90,lo:11.7,hi:8.9,panic:true},{x0:104,x1:140,lo:11.9,hi:9.0,wave:1,per:14},
    {x0:150,x1:158,lo:11.85,hi:11.85},{x0:168,x1:176,lo:11.7,hi:9.05,plates:['p4']},{x0:186,x1:206,lo:11.8,hi:7.2,panic:true}]}};
 }});

/* VIII · Respiro */
registerChapter({id:8,name:'Respiro',sub:'accettazione',theme:{top:'#c9a688',bot:'#3b3530',far:'dawn'},
 build(){
  const L=new Level(222,15);L.ceil(0,222,3).floor(0,222);
  L.clear(18,12,6,3);                                   // A
  L.solid(59,6,6,6);L.solid(65,9,2,3);                  // B
  L.clear(96,12,8,3);                                   // C
  L.solid(134,3,5,5);L.clear(148,12,6,3);               // D
  L.clear(168,12,30,3);                                 // E
  L.clear(160,0,62,3);                                  // il soffitto si apre: cielo aperto per l'alba
  return{L,
   cps:[{x:3,y:12},{x:28,y:12},{x:70,y:12},{x:108,y:12},{x:158,y:12}],exit:{x:214,y:12},
   plates:[{id:'p4a',x:116,y:12,w:1},{id:'p4b',x:126,y:12,w:1}],
   doors:[{id:'d4',x:136,y:8,w:1,h:4,plates:['p4a','p4b'],all:true,latch:true}],
   lamps:[{x:6,y:12}],
   hints:[{x:4,t:'respira accanto alla lanterna.'},{x:32,t:'anche nel rumore si può respirare.'},{x:74,t:'la luce calma gli sguardi.'},
    {x:110,t:'i pensieri tornano. lasciali aiutarti.'},{x:116,t:'respira accanto all\'albero.'},{x:160,t:'quasi giorno.'}],
   mech:{
    lantern:[{x:12,y:12,tiles:[[18,12,6]]},{x:44,y:12,tiles:[[50,10,2],[50,11,2],[53,8,2],[53,9,2],[56,6,2],[56,7,2]]},{x:86,y:12,tiles:[[96,12,8]]},
     {x:142,y:12,tiles:[[148,12,6]]},{x:164,y:12,tiles:[[168,10,4],[173,8,4],[178,7,6]]},{x:181,y:7,tiles:[[184,7,14]]}],
    noise:[nz(40,8,5,.3,0,.45),nz(52,8,6,.3,2,.4)],
    eyes:[ce(80,0.6,0.7,0),ce(92,0.6,0.8,2)],
    echo:{zones:[{x0:110,x1:140,delays:[3]}]},albero:[{x:121}]}};
 }});

/* ===== Meccanica: l'albero che torna a vivere =====
   Un albero secco e spaccato. Se respiri accanto a lui, le foglie tornano una dopo l'altra e fiorisce. */
function treeBranches(ctx,x,y,ang,len,w,depth,seed,q,t,leaf,vivid){
 const sw=Math.sin(t*0.9+seed)*0.015*(0.3+q.life),a2=ang+sw,x2=x+Math.cos(a2)*len,y2=y+Math.sin(a2)*len;
 ctx.lineWidth=Math.max(0.8,w);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+x2)/2+Math.sin(seed*3)*len*0.12,(y+y2)/2,x2,y2);ctx.stroke();
 if(depth<=0){
  if(leaf){const th=hash(seed*7.7)*0.85;if(q.life>th){const k=sstep(th,th+0.18,q.life),r=(7+hash(seed)*5)*k;
   for(let i=0;i<3;i++){const lx=x2+(hash(seed+i)-.5)*12,ly=y2+(hash(seed+i*3)-.5)*10-2;ctx.fillStyle=vivid[(seed+i)%vivid.length];ctx.beginPath();ctx.arc(lx,ly,r,0,6.2832);ctx.fill()}
   if(q.life>0.85&&hash(seed*2.3)>0.55){const f=sstep(0.85,1,q.life);ctx.fillStyle='rgba(255,226,236,'+(0.9*f)+')';ctx.beginPath();ctx.arc(x2+3,y2-3,2.2*f,0,6.2832);ctx.fill()}}}
  return}
 const n=depth>2?2:2+(hash(seed)>0.5?1:0);
 for(let i=0;i<n;i++){const da=(i-(n-1)/2)*(0.7+hash(seed+i)*0.3)+(hash(seed*1.7+i)-.5)*0.25;
  treeBranches(ctx,x2,y2,a2+da,len*(0.68+hash(seed+i*5)*0.1),w*0.66,depth-1,seed*3+i+1,q,t,leaf,vivid)}
}
registerMechanic('albero',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return d.map(o=>({x:o.x*T,life:0,done:false}))},
 update(g,dt,s){for(const q of s){if(q.done)continue;
  const near=Math.abs(g.P.x+6-q.x)<9*T&&g.state==='play';
  if(near&&g.guided)q.life=Math.min(1,q.life+dt/4.2);
  if(q.life>=1){q.done=true;Snd.chime();setTimeout(()=>Snd.chime(),320);g.T=Math.max(0,g.T-15);for(let i=0;i<44;i++)fxAdd('mote',q.x+(Math.random()-.5)*110,12*T-50-Math.random()*90,(Math.random()-.5)*40,-6-Math.random()*22,1.6,1.2)}}},
 // tronco e rami: secchi e spaccati, poi sempre più caldi
 drawBack(ctx,g,s){
  const fl=12*T,vw=W/sc;
  for(const q of s){if(q.x<g.camX-170||q.x>g.camX+vw+170)continue;const a=q.life,t=g.time;
   ctx.save();ctx.translate(q.x,fl);
   const bark=mixHex('#17120f','#3a2a1c',a);
   ctx.fillStyle=bark;ctx.beginPath();ctx.moveTo(-11,0);ctx.quadraticCurveTo(-7,-22,-5,-46);ctx.lineTo(-3,-70);ctx.lineTo(3,-70);ctx.quadraticCurveTo(6,-40,12,0);ctx.closePath();ctx.fill();
   ctx.fillStyle='#050403';ctx.beginPath();ctx.ellipse(1,-26,2.8*(1-a*0.8),7*(1-a*0.8),0,0,6.2832);ctx.fill();   // il cavo vuoto del tronco
   ctx.strokeStyle='rgba(205,190,170,'+(0.22*(1-a))+')';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(-3,-20);ctx.lineTo(-5,-36);ctx.moveTo(5,-6);ctx.lineTo(4,-30);ctx.lineTo(6,-50);ctx.stroke();
   ctx.strokeStyle=bark;ctx.lineCap='round';
   treeBranches(ctx,0,-68,-1.57,30,5.2,4,11,q,t,false,null);
   ctx.restore()}
 },
 // le foglie e i fiori: disegnati dopo il filtro del colore, così il verde si vede subito
 drawPost(ctx,g,s){
  const fl=12*T,vw=W/sc;
  for(const q of s){if(q.life<0.02||q.x<g.camX-170||q.x>g.camX+vw+170)continue;const a=q.life,t=g.time;
   ctx.save();ctx.translate(q.x,fl);ctx.strokeStyle='rgba(0,0,0,0)';ctx.lineCap='round';
   const vivid=['#5f8f3c','#6fa84a','#4d7d33','#86b95a'];
   treeBranches(ctx,0,-68,-1.57,30,5.2,4,11,{life:a},t,true,vivid);
   const gl=ctx.createRadialGradient(0,-120,0,0,-120,90);gl.addColorStop(0,'rgba(255,230,170,'+(0.22*a)+')');gl.addColorStop(1,'rgba(255,230,170,0)');ctx.globalCompositeOperation='lighter';ctx.fillStyle=gl;ctx.fillRect(-90,-210,180,180);
   ctx.restore();
   // foglie secche che cadono, finché è spento
   if(a<1){ctx.save();ctx.fillStyle='rgba(120,100,80,'+(0.6*(1-a))+')';for(let i=0;i<4;i++){const ph=((t*0.18+i/4)%1),lx=q.x+Math.sin(ph*6+i*2)*22+(i-1.5)*14,ly=fl-110+ph*108;ctx.beginPath();ctx.ellipse(lx,ly,2.4,1.2,ph*5,0,6.2832);ctx.fill()}ctx.restore()}}
 }
});

/* ===== Aree finali dei capitoli: tre frammenti di luce aprono il cancello =====
   Ogni capitolo si allunga con un'area in più. I pezzi esistenti restano identici. */

/* ===== Capitolo III · Rimando =====
   Una stazione dove ogni treno parte "domani". Le piastre fanno comparire i ponti, ma solo dopo qualche secondo: si agisce
   adesso, il risultato arriva poi, e nel frattempo bisogna fidarsi. In fondo alla sala dorme qualcuno che aspetta da sempre. */
function dopoPose(g,ph,run){
 const o={},t=g.time;
 if(run){const shy0=-8.4-Math.abs(Math.sin(ph))*1.4;o.hipY=shy0;o.lean=0.5;
  for(let i=0;i<2;i++){const s2=Math.sin(ph+i*Math.PI),c2=Math.cos(ph+i*Math.PI);o['fx'+i]=s2*6.2;o['fy'+i]=-Math.max(0,c2)*3.8}
  const shy=o.hipY-8;o.hx0=9+Math.sin(ph)*2.4;o.hy0=shy+4+Math.cos(ph)*1.6;o.hx1=8-Math.sin(ph)*2.4;o.hy1=shy+5-Math.cos(ph)*1.6;
  o.headT=0.28;o.chest=1.04;o.closed=0.55;o.yawn=0.45+0.25*Math.sin(t*3)}
 else{o.hipY=-8.4+0.3*Math.sin(t*1.4);o.lean=0.22+0.03*Math.sin(t*1.1);o.fx0=-1.5;o.fy0=0;o.fx1=1.8;o.fy1=0;const shy=o.hipY-8;
  o.hx0=0.5+Math.sin(t*0.9)*0.6;o.hy0=shy+7.5;o.hx1=2.2;o.hy1=shy+7.2;o.headT=0.3+0.04*Math.sin(t*1.2);o.chest=1+0.03*Math.sin(t*1.6);o.closed=0.6;o.yawn=0}
 return o}
// la stessa sagoma del bambino, ingrandita. dir=+1 guarda a destra, -1 a sinistra; back=true: di spalle, senza volto
function dopoFig(ctx,g,x,sc,dir,o,alpha,warm,back){
 const fl=12*T;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,fl);ctx.scale(sc*(Math.abs(dir)<0.04?0.04:dir),sc);
 const rim=warm>0.5?'rgba(255,205,150,0.4)':'rgba(150,190,255,0.38)';
 drawRig(o,'#07080a','#030304',rim,{sw:0,hd:0},{t:g.time,k:0,gaze:false,back:!!back});
 ctx.restore()}
function dopoLine(g,txt,x,y,al){if(al>0.01)worldText(g,L(txt),x,y,al)}

// piastre e ponti ritardati: premi la piastra, il ponte compare dopo d secondi e resta h secondi
registerMechanic('ritardo',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return d.map(p=>({px:p.px*T,py:p.py,pw:p.pw*T,st:0,t:0,b:p.b.map(b=>({x:b.x*T,y:b.y*T,w:b.w*T,d:b.d,h:b.h,on:false}))}))},
 update(g,dt,s){
  if(g.state==='collapse'||g.state==='cine'&&!s.keep){for(const p of s){p.st=0;p.t=0;for(const b of p.b)b.on=false}if(g.state==='collapse')return}
  if(g.state!=='play'&&g.state!=='exit')return;
  const P=g.P,pc=P.x+6,feet=P.y+P.h;
  for(const p of s){
   const pressed=pc>=p.px&&pc<=p.px+p.pw&&Math.abs(feet-(p.py+1)*T)<4;
   if(p.st===0&&pressed){p.st=1;p.t=0;Snd.thud(0.5);for(let i=0;i<5;i++)fxAdd('dust',p.px+Math.random()*p.pw,(p.py+1)*T-2,(Math.random()-.5)*40,-Math.random()*16,0.7,2)}
   if(p.st===0)continue;
   p.t+=dt;let end=0;
   for(const b of p.b){
    const was=b.on;b.on=p.t>=b.d&&p.t<b.d+b.h;end=Math.max(end,b.d+b.h);
    if(b.on&&!was){Snd.chime();for(let i=0;i<6;i++)fxAdd('mote',b.x+Math.random()*b.w,b.y,(Math.random()-.5)*20,-6-Math.random()*16,1.0,1.2)}
    if(was&&!b.on)Snd.creak(90,50,0.05,0.5);
    if(b.on)g.xs.push({x:b.x,y:b.y,w:b.w,h:10})}
   if(p.t>=end){p.st=0;p.t=0}}
 },
 drawBack(ctx,g,s){
  const vw=W/sc;
  for(const p of s){
   for(const b of p.b){
    if(b.x+b.w<g.camX-20||b.x>g.camX+vw+20)continue;
    if(b.on){const left=b.d+b.h-p.t,fl2=left<1.4?(0.5+0.5*Math.sin(g.time*26)):1;
     ctx.save();ctx.globalAlpha=0.55+0.45*fl2;ctx.fillStyle='#08090a';ctx.fillRect(b.x,b.y,b.w,10);
     ctx.fillStyle='rgba(190,198,200,0.32)';ctx.fillRect(b.x,b.y,b.w,1.2);ctx.fillStyle='rgba(190,198,200,0.16)';for(let x=b.x+6;x<b.x+b.w-3;x+=12)ctx.fillRect(x,b.y+4,1.4,1.4);ctx.restore()}
    else{const k=p.st===1?clamp(p.t/b.d,0,1):0,al=0.1+0.3*k;
     ctx.save();ctx.strokeStyle=`rgba(235,205,160,${al})`;ctx.lineWidth=1;ctx.setLineDash([4,4]);ctx.strokeRect(b.x+0.5,b.y+0.5,b.w-1,9);
     if(k>0){ctx.fillStyle=`rgba(235,205,160,${0.07*k})`;ctx.fillRect(b.x,b.y,b.w,10)}ctx.restore()}}
   // la piastra
   if(p.px<g.camX-30||p.px>g.camX+vw+30)continue;
   const fy=(p.py+1)*T,dn=p.st>0?1.5:0;
   ctx.save();ctx.fillStyle='#08090a';ctx.fillRect(p.px+2,fy-4+dn,p.pw-4,4-dn);
   ctx.fillStyle=p.st>0?'rgba(235,205,160,0.55)':'rgba(190,198,200,0.3)';ctx.fillRect(p.px+2,fy-4+dn,p.pw-4,1.2);
   if(p.st===0){const a=0.35+0.25*Math.sin(g.time*3);ctx.strokeStyle=`rgba(235,205,160,${a})`;ctx.lineWidth=1.2;const cx=p.px+p.pw/2,y2=fy-16+Math.sin(g.time*3)*1.5;ctx.beginPath();ctx.moveTo(cx-4,y2-3);ctx.lineTo(cx,y2+1);ctx.lineTo(cx+4,y2-3);ctx.stroke()}
   else{let mx=0;for(const b of p.b)mx=Math.max(mx,b.d+b.h);const cx=p.px+p.pw/2;ctx.strokeStyle='rgba(235,205,160,0.2)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,fy-14,6,0,6.2832);ctx.stroke();ctx.strokeStyle='rgba(235,205,160,0.9)';ctx.beginPath();ctx.arc(cx,fy-14,6,-1.5708,-1.5708+6.2832*clamp(p.t/mx,0,1));ctx.stroke()}
   ctx.restore()}
 }
});

// la stazione: tabelloni, panchine con chi aspetta, il grande orologio e, in fondo, un dormiente in piedi
registerMechanic('stazione',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{rx:d.rx*T,xd:d.xd*T,clock:d.clock*T,bench:d.bench,board:d.board,rev:0,ct:0}},
 update(g,dt,s){
  if(g.state==='cine'&&g.cine==='attesa'){s.ct=g.cineT;return}
  if(g.state==='collapse'&&s.rev===1)s.rev=0;
  if(g.state!=='play')return;
  const pc=g.P.x+6;
  if(s.rev===0&&pc>=s.rx&&pc<s.rx+60){s.rev=1;s.ct=0;startCine(g,'attesa')}
  if(s.rev===0&&pc>s.rx+60)s.rev=2;
 },
 drawBack(ctx,g,s){
  const t=g.time,fl=12*T,vw=W/sc,ord=s.rev>=2||(g.state==='cine'&&s.ct>9.6);
  const vis=x=>x>g.camX-90&&x<g.camX+vw+90;
  // tabelloni: partono tutti domani
  for(const bx of s.board){const x=bx*T;if(!vis(x))continue;
   ctx.save();ctx.strokeStyle='rgba(8,8,8,0.9)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x-26,3*T);ctx.lineTo(x-26,fl-124);ctx.moveTo(x+26,3*T);ctx.lineTo(x+26,fl-124);ctx.stroke();
   ctx.fillStyle='#070707';ctx.fillRect(x-34,fl-124,68,40);ctx.strokeStyle='rgba(190,198,200,0.2)';ctx.lineWidth=0.8;ctx.strokeRect(x-34.5,fl-124.5,69,41);
   ctx.font='600 6.5px "Cormorant Garamond",Georgia,serif';ctx.textAlign='left';ctx.fillStyle='rgba(235,205,160,0.5)';ctx.fillText(L('PARTENZE'),x-29,fl-115);
   for(let i=0;i<3;i++){const fk=ord?(0.55+0.45*Math.sin(t*12+i*2)):1,word=ord?(i===0?L('ORA'):L('ORA')):L('DOMANI');
    ctx.fillStyle=`rgba(255,196,120,${(ord?0.95:0.78)*fk})`;ctx.font='600 8px "Cormorant Garamond",Georgia,serif';ctx.fillText((8+i*2)+':'+(i?'40':'15'),x-29,fl-103+i*11);ctx.fillText(word,x+2,fl-103+i*11)}
   ctx.restore()}
  // panchine con chi aspetta
  s.bench.forEach((bx,i)=>{const x=bx*T;if(!vis(x))return;const k=i%4;
   ctx.save();ctx.translate(x,fl);ctx.fillStyle='#060606';
   ctx.fillRect(-20,-15,40,3.5);ctx.fillRect(-20,-34,3,20);ctx.fillRect(-18,-33,36,2.5);ctx.fillRect(-17,-12,2.5,12);ctx.fillRect(14,-12,2.5,12);
   ctx.strokeStyle='rgba(190,198,200,0.14)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(-20,-15);ctx.lineTo(20,-15);ctx.stroke();
   const br=Math.sin(t*1.1+i)*0.6;
   if(k===0){ctx.beginPath();ctx.arc(2,-34+br,5.5,0,6.2832);ctx.fill();ctx.fillRect(-4,-30+br,12,17);ctx.fillRect(-4,-17,22,4);ctx.fillRect(14,-17,4,17);
    ctx.font='italic 500 11px "Cormorant Garamond",Georgia,serif';ctx.textAlign='center';const ph=(t*0.3+i*0.37)%1;ctx.fillStyle=`rgba(210,214,214,${0.45*Math.sin(ph*3.14)})`;ctx.fillText('z',8+ph*10,-44-ph*18)}
   else if(k===1){ctx.beginPath();ctx.arc(-2,-35,5.2,0,6.2832);ctx.fill();ctx.fillRect(-8,-30,12,16);ctx.fillRect(-8,-17,22,4);ctx.fillRect(10,-17,4,17);ctx.fillRect(24,-13,13,13);ctx.strokeStyle='#060606';ctx.beginPath();ctx.moveTo(27,-13);ctx.lineTo(27,-18);ctx.lineTo(34,-18);ctx.lineTo(34,-13);ctx.stroke()}
   else if(k===2){ctx.beginPath();ctx.arc(-3,-35,5,0,6.2832);ctx.fill();ctx.fillRect(-9,-30,12,16);ctx.fillRect(-9,-17,22,4);ctx.fillRect(9,-17,4,17);
    ctx.fillStyle='#0b0b0b';ctx.fillRect(2,-36,14,18);ctx.strokeStyle='rgba(190,198,200,0.22)';ctx.strokeRect(2.5,-35.5,13,17)}
   else{ctx.fillRect(-10,-26,16,11);ctx.fillRect(-2,-30,2,5);ctx.fillRect(10,-24,12,9);}
   ctx.restore()});
  // l'orologio della stazione, lento
  {const cx=s.clock,cy=fl-150;if(vis(cx)){ctx.save();ctx.globalAlpha=0.9;const wild=g.state==='cine'&&g.cine==='attesa'?sstep(9.4,10.6,s.ct):(s.rev>=2?1:0);wallClock(ctx,cx,cy,22,t,0.35+wild*7,0,wild*0.5);ctx.restore()}}
  // il dormiente: in piedi, di spalle, con la valigia ai piedi. Aspetta il momento giusto
  if(s.rev===0||s.rev===1&&!(g.state==='cine'&&g.cine==='attesa')){const x=s.xd;if(vis(x)){
   ctx.save();ctx.fillStyle='#060606';ctx.fillRect(x+34,fl-14,17,14);ctx.strokeStyle='#060606';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x+39,fl-14);ctx.lineTo(x+39,fl-20);ctx.lineTo(x+46,fl-20);ctx.lineTo(x+46,fl-14);ctx.stroke();ctx.restore();
   dopoFig(ctx,g,x,1.45,1,dopoPose(g,0,false),1,0,true)}}
 },
 drawFront(ctx,g,s){
  if(g.state==='cine'&&g.cine==='attesa'){
   const ct=s.ct,turn=sstep(3.8,5.8,ct),dir=-Math.cos(turn*Math.PI),sc2=1.45;
   const o=dopoPose(g,0,false);o.closed=lerp(0.62,0,sstep(5,5.8,ct));o.headT=lerp(o.headT,0.0,sstep(5,6,ct));
   const x=s.xd;ctx.save();ctx.fillStyle='#060606';ctx.fillRect(x+34,12*T-14,17,14);ctx.restore();
   dopoFig(ctx,g,x,sc2,dir,o,1,0,dir<0.05);
   const ty=12*T-sc2*24-12;
   dopoLine(g,'domani parte.',x,ty,Math.min(1,(ct-1.2)*2)*Math.min(1,(3.6-ct)*2));
   dopoLine(g,'lo dicevo anch’io.',x,ty,Math.min(1,(ct-6.6)*2)*Math.min(1,(8.4-ct)*2));
   dopoLine(g,'corri.',x,ty,Math.min(1,(ct-10.3)*2))}
 }
});
CINE.attesa={len:12.2,
 step(g,t,dt){const cw=g.cw||(g.cw={});g.T=Math.min(45,g.T+dt*2.4);
  const ev=(k,at,fn)=>{if(!cw[k]&&t>=at){cw[k]=1;fn()}};
  ev('s0',1.0,()=>Snd.creak(60,50,0.07,1.4));ev('b1',3.9,()=>Snd.beat(0.6));ev('b2',5.7,()=>{Snd.beat(1);Snd.boom(0.4)});
  ev('c1',5.9,()=>interCard('sei tu. tra molti domani.',2500,true));ev('c2',8.3,()=>interCard('aspetta ancora il momento giusto.',2500,true));
  ev('gong',9.6,()=>{Snd.chime();Snd.boom(0.9);g.jolt=Math.max(g.jolt||0,7)});
  ev('up',10.5,()=>{Snd.rumble();Snd.boom(1);g.jolt=Math.max(g.jolt||0,8)});
  if(t>9.6&&t<11.5)g.jolt=Math.max(g.jolt||0,2.5)},
 pose(g,t){const m=g.mech.find(q=>q.name==='stazione').s,o=Object.assign({},STAND);o.headT=0.1;o.lean=-0.04;o.chest=1+0.03*Math.sin(t*5);return{o,face:Math.sign(m.xd-(g.P.x+6))||-1}},
 end(g){const m=g.mech.find(q=>q.name==='stazione').s,c=g.mech.find(q=>q.name==='chase').s;m.rev=2;c.on=true;c.done=false;c.x=m.xd;c.t=0;c.pg=0;c.fin=-1;c.out=0;Snd.rumble()}};

// la fine del capitolo: il treno aspetta con le porte aperte. Sali, le porte si chiudono e parte, mentre un orologio enorme sorge come un sole
registerMechanic('trenoend',{
 contrib(){return{rate:0,expo:0}},
 init(g,d){return{x0:d.x0*T,gy:d.gy*T,dx:(d.x0+10)*T,tk:0}},
 update(g,dt,s){
  if(g.state!=='exit'){s.tk=0;g.hideP=0;return}
  const a=g.stT,pc=g.P.x+6;g.hideP=clamp((pc-s.dx)/12,0,1);
  if(!s.ch&&a>7.3){s.ch=1;Snd.chime()}if(!s.go&&a>8.2){s.go=1;Snd.rumble()}
  s.tk-=dt;if(a>2&&s.tk<=0){s.tk=lerp(1.0,0.16,sstep(2,10,a));Snd.clock(0.2+0.6*sstep(2,10,a))}},
 drawBack(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,vw=W/sc,k=sstep(0.4,6.5,a),t=g.time,gy=s.gy;
  // sole-orologio
  {const cx=g.camX+vw*0.8,cy=g.camY+H/sc*(0.9-0.5*k),r=60+46*k;
   ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(cx,cy,r*0.2,cx,cy,r*3.4);gl.addColorStop(0,`rgba(255,200,140,${0.55*k})`);gl.addColorStop(1,'rgba(255,170,110,0)');ctx.fillStyle=gl;ctx.fillRect(cx-r*3.5,cy-r*3.5,r*7,r*7);ctx.restore();
   ctx.save();ctx.globalAlpha=0.35+0.55*k;wallClock(ctx,cx,cy,r,t,1+a*0.5,0,0);ctx.restore()}
  // il treno: parte dopo che sei salito
  const dep=Math.max(0,a-8.2),off=0.5*140*dep*dep,xL=s.x0-4*T+off,xR=s.x0+46*T+off;
  ctx.save();ctx.fillStyle='#07080a';ctx.fillRect(xL,gy-64,xR-xL,56);
  ctx.fillStyle='#050607';ctx.fillRect(xL,gy-12,xR-xL,6);
  ctx.fillStyle='rgba(190,198,200,0.22)';ctx.fillRect(xL,gy-64,xR-xL,1.2);
  // finestre calde
  for(let x=xL+14;x<xR-20;x+=34){const dxx=x+off*0,wx=x;if(wx>g.camX-40&&wx<g.camX+vw+40&&(Math.abs(wx-s.dx)>30||a<7.3)){const fk=0.8+0.2*Math.sin(t*3+x);ctx.fillStyle=`rgba(255,200,130,${0.55*fk})`;ctx.fillRect(wx,gy-52,22,16);ctx.fillStyle='rgba(7,8,10,0.9)';ctx.fillRect(wx+10.5,gy-52,1.2,16)}}
  // ruote
  ctx.fillStyle='#030404';for(let x=xL+20;x<xR-10;x+=34){ctx.beginPath();ctx.arc(x,gy-6,5,0,6.2832);ctx.fill()}
  // porta: luce che si versa fuori, poi le ante si chiudono
  {const dx=s.dx+off,cl=sstep(7.3,8.1,a),pw=22*(1-cl*0.5);const gr=ctx.createLinearGradient(0,gy-64,0,gy);gr.addColorStop(0,'rgba(255,205,140,0.95)');gr.addColorStop(1,'rgba(255,170,100,0.8)');
   ctx.fillStyle=gr;ctx.fillRect(dx-12,gy-56,24,50);
   ctx.fillStyle='#07080a';ctx.fillRect(dx-12,gy-56,12*cl,50);ctx.fillRect(dx+12-12*cl,gy-56,12*cl,50);
   if(a<7.4){ctx.save();ctx.globalCompositeOperation='lighter';const lg=ctx.createLinearGradient(dx-12,0,dx-70,0);lg.addColorStop(0,'rgba(255,190,120,0.28)');lg.addColorStop(1,'rgba(255,190,120,0)');ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(dx-12,gy-56);ctx.lineTo(dx-90,gy-6);ctx.lineTo(dx-12,gy-6);ctx.closePath();ctx.fill();ctx.restore()}}
  // fanale rosso in coda
  ctx.fillStyle='rgba(235,60,40,0.8)';ctx.fillRect(xL+2,gy-30,2,5);
  ctx.restore();
 },
 drawFront(ctx,g,s){
  if(g.state!=='exit')return;const a=g.stT,vw=W/sc,k=sstep(1,8,a)*0.28;if(k<0.01)return;
  ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createLinearGradient(g.camX+vw*0.3,0,g.camX+vw,0);gr.addColorStop(0,'rgba(255,170,100,0)');gr.addColorStop(1,`rgba(255,170,100,${k})`);ctx.fillStyle=gr;ctx.fillRect(g.camX,g.camY-4,vw,H/sc+8);ctx.restore()}
});

function extendChapter(id,W2,opts,fn){const d=CHAPTERS[id-1],ob=d.build;
 d.build=function(){const o=ob(),L0=o.L,L=new Level(W2,L0.h);
  for(let j=0;j<L0.h;j++)for(let i=0;i<L0.w;i++)L.g[j*W2+i]=L0.g[j*L0.w+i];
  if(!opts.noCeil)L.ceil(L0.w,W2,3);L.floor(L0.w,W2,opts.floorTop||12);
  o.L=L;for(const k of['boxes','plates','levers','doors','lifts','lamps','keys','hints','cps'])o[k]=o[k]||[];o.mech=o.mech||{};
  fn(o,L);return o}}
const gateKeys=(o,L,x,g,top)=>{top=top||12;L.solid(x-2,3,5,top-7);o.doors.push({id:'gate'+g,x,y:top-4,w:1,h:4,keys:{g,n:3}})};
// I · Rumore — il cantiere
extendChapter(1,378,{},(o,L)=>{
 o.mech.drop=[{t:308,x:312}];   // blocco che cade (innesco invisibile)
 o.cps.push({x:228,y:12},{x:266,y:12},{x:284,y:12});
 o.lifts.push({id:'LH1',x:232,y:12,ty:6,w:2,speed:40,loop:true});
 L.solid(234,6,16,1);o.keys.push({x:248,y:6,g:'A'});
 L.solid(256,3,5,5);o.keys.push({x:262,y:12,g:'A'});
 L.clear(270,12,7,3);L.solid(277,8,4,4);o.keys.push({x:279,y:8,g:'A'});
 o.mech.crumble=(o.mech.crumble||[]).concat([{x:271,y:11},{x:273,y:10},{x:275,y:9}]);
 o.mech.noise.push(nz(240,6,5,.4,0,1),nz(246,6,5,.4,2.5,1),nz(263,8,5,.35,1,.9));
 gateKeys(o,L,296,'A');L.clear(302,12,2,3);L.solid(306,10,2,2);
 o.lamps.push({x:241,y:6},{x:300,y:12},{x:318,y:12},{x:322,y:12},{x:372,y:12});o.cps.push({x:324,y:12});
 L.solid(336,11,1,1);L.solid(342,10,1,2);L.solid(347,11,1,1);L.solid(353,10,1,2);L.solid(358,11,1,1);L.solid(363,10,1,2);o.mech.chase={x0:328,x1:368,speed:116,lead:5,kind:'noise'};o.exit={x:374,y:12};
 o.hints.push({x:229,t:'tre frammenti aprono il cancello.'});
});
// II · Sguardi — la galleria degli sguardi
extendChapter(2,392,{},(o,L)=>{
 o.cps.push({x:216,y:12},{x:268,y:12},{x:288,y:12});
 L.solid(222,3,24,3);L.solid(231,10,1,2);L.solid(239,10,1,2);o.keys.push({x:235,y:12,g:'B'});
 const lowEye=(x,ph)=>({x,y:6.3,dir:Math.PI/2,sw:0.8,sp:0.8,ph,fov:0.12,range:7});
 o.mech.eyes.push(lowEye(228,0),lowEye(236,2),lowEye(243,4));
 L.solid(252,8,3,4);o.levers.push({id:'lE',x:253,y:8});o.keys.push({x:261,y:12,g:'B'});L.solid(265,10,2,2);
 o.mech.eyes.push({x:264.4,y:11.3,dir:Math.PI,sw:0.03,sp:1,ph:0,fov:0.5,range:18,stalk:false,lever:'lE',gain:0.42,up:2.2});
 L.clear(272,12,12,3);o.lifts.push({id:'LB3',x:272,y:12,tx:282,w:2,speed:45,loop:true});o.keys.push({x:277,y:11.6,g:'B'});
 o.mech.eyes.push(ce(278,0.6,0.7,1));
 gateKeys(o,L,298,'B');o.lamps.push({x:226,y:12},{x:270,y:12},{x:318,y:12},{x:384,y:12});
 // la sala dell'occhio: quattro casse inchiodate per nascondersi, la leva dietro l'ultima (a 9 tile dall'occhio). In fondo il muro con l'occhio.
 o.boxes.push({x:324,y:11,fix:true},{x:341,y:11,fix:true},{x:353,y:11,fix:true},{x:366,y:11,fix:true});
 o.levers.push({id:'lBoss',x:363,y:12});
 L.solid(372,3,4,9);
 o.mech.boss=[{x:372,y:12,arena:312,lever:'lBoss',wall:4}];
 o.hints.push({x:314,t:'non farti vedere.',late:1});
 o.exit={x:386,y:12};

});
// III · Ritorno — la stanza dei rimandi (il loop aiuta a tornare indietro)
extendChapter(3,360,{},(o,L)=>{
 // la lancetta insegue lungo tutto il binario: ostacoli e buchi
 for(const [x,h] of[[184,1],[192,2],[200,1],[217,1],[225,2],[233,1],[250,2],[258,1],[273,1],[281,2],[289,1]]){L.solid(x,12-h,1,h)}
 for(const x of[208,241,265])L.clear(x,12,2,3);
 o.cps.push({x:176,y:12},{x:212,y:12},{x:245,y:12},{x:278,y:12});
 o.lamps.push({x:301,y:12},{x:322,y:12});
 o.mech.chase={x0:168,x1:298,speed:104,lead:5,kind:'lancetta'};
});
// IV · Scadenza — la sala degli ingranaggi (il muro si è fermato)
extendChapter(4,376,{},(o,L)=>{
 o.cps.push({x:228,y:12},{x:262,y:12});
 L.solid(218,5,8,7);o.mech.ladder=[{x:217,top:5,bot:12,dir:1}];   // muro alto: si sale con la scala (si scende saltando)
 o.hints.push({x:212,t:'sulla scala: tieni premuto salto per salire, giù per scendere.'});
 L.solid(242,6,2,6);o.keys.push({x:243,y:6,g:'D'});
 o.levers.push({id:'lD',x:252,y:12,timer:6});o.lifts.push({id:'LD',x:254,y:12,ty:6,w:2,speed:40,levers:['lD']});L.solid(256,6,4,1);o.keys.push({x:258,y:6,g:'D'});
 L.clear(266,12,10,3);o.keys.push({x:271,y:10.6,g:'D'});
 const cr=[{x:236,y:11},{x:238,y:10},{x:240,y:9}];for(let i=266;i<276;i++)cr.push({x:i,y:12});o.mech.crumble=o.mech.crumble.concat(cr);
 gateKeys(o,L,284,'D');o.lamps.length=0;o.lamps.push({x:232,y:12},{x:362,y:9});
 // oltre il cancello: un corridoio con due ripari in alto e, in fondo, una scala da cui scende il masso
 o.cps.push({x:298,y:12},{x:330,y:12});
 L.solid(309,10,2,2);L.solid(311,8,6,1);          // gradino + riparo 1
 L.solid(321,10,2,2);L.solid(323,8,6,1);          // gradino + riparo 2
 for(let k=0;k<3;k++)L.solid(334+2*k,11-k,2,1+k);L.solid(340,9,36,3);   // scala e altopiano
 o.mech.boulder=[{x:354,y:9,trig:305,r:33,end:280,rep:6.5,until:331}];
 o.exit={x:368,y:9};
 L.clear(230,12,2,3);   // un salto subito dopo l'ingresso nella sala degli ingranaggi

});
// V · Eco — le porte che si rispondono
extendChapter(5,420,{},(o,L)=>{
 o.mech.drop=[{t:257,x:261}];
 o.cps.push({x:206,y:12},{x:234,y:12},{x:270,y:12});
 o.mech.echo.zones[o.mech.echo.zones.length-1].x1=338;
 o.plates.push({id:'pE1',x:212,y:12,w:1});L.solid(214,3,5,5);L.solid(220,3,5,5);
 o.doors.push({id:'dEa',x:216,y:8,w:1,h:4,plates:['pE1'],inv:true},{id:'dEb',x:222,y:8,w:1,h:4,plates:['pE1']});o.keys.push({x:228,y:12,g:'E'});
 L.solid(238,10,2,2);L.solid(240,8,2,4);L.solid(242,7,25,1);o.keys.push({x:244,y:12,g:'E'});o.lamps.push({x:252,y:12});
 gateKeys(o,L,284,'E');o.doors[o.doors.length-1].keys.n=2;o.lamps.push({x:294,y:12});o.cps.push({x:298,y:12});
 L.solid(302,3,30,7);o.mech.swarm={x0:304,x1:330,n:4};o.lamps.push({x:334,y:12});
 // il Gemello: una sala lunga con qualche salto (lui li rifà), un cancello che si apre solo se lo sciogli respirando
 o.cps.push({x:342,y:12},{x:381,y:12});L.solid(356,11,2,1);L.clear(366,12,2,3);L.solid(376,10,2,2);L.clear(388,12,2,3);
 L.solid(400,3,5,5);o.doors.push({id:'dT',x:402,y:8,w:1,h:4,twin:true});o.lamps.push({x:397,y:12},{x:414,y:12});o.mech.twin={x0:346,x1:405,delay:7,need:2.2};o.exit={x:412,y:12};
 o.hints.push({x:207,t:'una porta si chiude quando l\'altra si apre.',late:1},{x:300,t:'se ti bloccano, fermati e respira.',late:1},{x:350,t:'qualcosa ti segue, qualche secondo dopo.'},{x:392,t:'fermati. respira. lascia che arrivi.'});
});
// VI · Gabbia — ciò che ricresce
extendChapter(6,444,{},(o,L)=>{
 o.mech.drop=[{t:355,x:359}];
 o.mech.press=[{x:224,per:3.2,ph:0},{x:227,per:3.2,ph:1.6}];   // pistoni schiaccia
 L.solid(274,3,8,8);o.hints.push({x:270,t:'un cunicolo basso: ci si striscia dentro.'});   // cunicolo: una sola riga libera, si striscia da soli
 o.cps.push({x:212,y:12},{x:232,y:12},{x:252,y:12});
 o.plates.push({id:'pG2',x:236,y:12,w:1});L.solid(242,3,5,5);o.doors.push({id:'dG2',x:244,y:8,w:1,h:4,plates:['pG2'],inv:true});o.keys.push({x:248,y:12,g:'G'});
 o.keys.push({x:251,y:12,g:'G'});o.doors.push({id:'cage',x:251,y:11,w:1,h:1,levers:['lG3']});o.boxes.push({x:264,y:11});o.levers.push({id:'lG3',x:270,y:12});
 o.mech.fear.push({x:236,y:12,once:true},{x:266,y:12});
 gateKeys(o,L,284,'G');o.doors[o.doors.length-1].keys.n=2;o.lamps.push({x:258,y:12},{x:306,y:12},{x:350,y:12});
 // oltre il cancello: due baratri. Gli alberi quasi caduti, spinti, fanno da ponte (il secondo ha un isolotto a metà)
 o.cps.push({x:295,y:12},{x:309,y:12},{x:326,y:12},{x:341,y:12});
 L.clear(298,12,7,3);L.clear(318,12,18,3);L.solid(325,12,4,3);
 o.mech.tree=[{x:298,w:7},{x:318,w:7},{x:329,w:7}];
 o.hints.push({x:292,t:"quell'albero pende sul vuoto. spingilo.",late:1},{x:320,t:'un albero per ogni baratro.',late:1});
 o.cps.push({x:366,y:12});o.lamps.push({x:364,y:12},{x:414,y:12});
 L.solid(220,11,1,1);L.solid(230,10,1,2);L.solid(352,11,1,1);L.solid(355,10,1,2);L.solid(380,11,1,1);L.solid(386,10,1,2);L.solid(391,11,1,1);L.solid(397,10,1,2);L.solid(402,11,1,1);L.solid(407,10,1,2);o.mech.chase={x0:372,x1:410,speed:116,lead:5,kind:'keeper'};o.exit={x:436,y:12};

});
// VII · Marea — l'acqua pesante
extendChapter(7,406,{floorTop:9},(o,L)=>{
 // rive rialzate: l'acqua che sale resta dentro la vasca
 L.solid(184,7,2,2);L.solid(256,7,2,2);
 // nessuna fossa senza uscita: chiudo il pozzo tra i gradini e metto un gradino nella vasca dell'onda
 L.solid(205,6,1,6);
 o.cps.push({x:224,y:9},{x:242,y:9},{x:254,y:9});
 L.clear(231,9,7,3);L.solid(233,3,3,7);o.keys.push({x:234,y:11.6,g:'T'});
 L.clear(246,9,6,3);L.solid(250,11,1,1);o.boxes.push({x:247,y:11});o.levers.push({id:'lT2',x:244,y:9});o.keys.push({x:248.6,y:6.4,g:'T'});
 L.clear(258,9,12,3);L.solid(270,5,3,4);L.solid(258,10,1,2);o.keys.push({x:271,y:5,g:'T'});
 o.mech.tide.push({x0:231,x1:238,lo:9.05,hi:9.05,heavy:true},{x0:246,x1:252,lo:11.6,hi:9.05,levers:['lT2']},{x0:258,x1:270,lo:11.8,hi:7.6,wave:1,per:10});
 gateKeys(o,L,284,'T',9);o.lamps.push({x:242,y:9},{x:289,y:9},{x:334,y:9},{x:394,y:9});
 // il mare aperto: troppo profondo per nuotare. Al molo è legata una barca.
 o.cps.push({x:288,y:9});
 L.clear(292,9,34,6);o.mech.tide.push({x0:292,x1:326,lo:9.35,hi:9.35,abyss:true});
 o.lifts.push({id:'boat',x:292,y:9.2,w:2.8,boat:true});o.boat={to:323.2,land:327,ly:9,cpi:9};
 // l'altro molo: ciò che nuotava sotto la barca esce dall'acqua e insegue
 o.cps.push({x:327,y:9});o.levers.push({id:'lM',x:369,y:9,timer:2});o.mech.monster={x:320,y:9,wake:330,trapX:362,lever:'lM',rise:true};
 L.solid(382,3,5,2);o.doors.push({id:'dM',x:384,y:5,w:1,h:4,mon:true});o.exit={x:398,y:9};
 o.hints.push({x:228,t:"quest'acqua è pesante. trattieni il fiato.",late:1});
});
// VIII · Respiro — le tre luci
extendChapter(8,300,{noCeil:true},(o,L)=>{
 L=deepen(o,30);L.wells.push({x0:198,x1:210});{const W=L;
  W.clear(199,12,4,16);W.clear(206,12,4,16);W.clear(203,27,3,1);   // due pozzi e, in fondo, un cunicolo basso
  o.mech.ladder=[];   // nessuna scala: in fondo c'è una lanterna, e la sua luce costruisce i gradini per risalire
  o.mech.lantern.push({x:206,y:28,key:'L',tiles:[[208,26,2],[206,24,2],[208,22,2],[206,20,2],[208,18,2],[206,16,2],[208,14,2]]});
  o.hints.push({x:194,t:'scendi nel buio. laggiù c\'è una luce.'});}
 o.cps.push({x:212,y:12},{x:244,y:12});
 L.clear(224,12,4,3);
 o.mech.lantern.push({x:218,y:12,key:'L',tiles:[[224,12,4]]});
 L.solid(234,7,3,5);L.solid(237,10,1,2);o.lifts.push({id:'LL2',x:232,y:12,ty:7,w:2,speed:40,loop:true});o.mech.lantern.push({x:235,y:7,key:'L'});o.mech.noise.push(nz(236,7,5,.3,0,.4));
 o.mech.fear=[{x:248,y:12}];o.mech.lantern.push({x:252,y:12,key:'L'});
 gateKeys(o,L,264,'L');o.doors[o.doors.length-1].keys.n=4;
 L.solid(280,6,14,6);o.mech.wind={x:271,w:9,top:6,bot:12};o.cps.push({x:268,y:12});o.exit={x:290,y:6};
 o.hints.push({x:213,t:"quattro luci aprono l'ultima porta."},{x:267,t:'i palloncini salgono. lasciati portare, poi vai a destra.',late:1});
});
// Dopo l'uscita il mondo continua: un tratto piano che il personaggio percorre da solo verso il capitolo successivo
function extendExit(id,add){const d=CHAPTERS[id-1],ob=d.build;
 d.build=function(){const o=ob(),L0=o.L,fy=o.exit.y,W2=L0.w+add,L=new Level(W2,L0.h);
  L.g.set(L0.g.subarray(0,0));for(let j=0;j<L0.h;j++)for(let i=0;i<L0.w;i++)L.g[j*W2+i]=L0.g[j*L0.w+i];
  const ex=o.exit.x+1;L.clear(ex,3,W2-ex,Math.max(0,fy-3));L.floor(ex,W2,fy);L.ceil(L0.w,W2,3);L.wells=L0.wells;
  o.L=L;o.exitWalk=add;if(id===2){o.mech=o.mech||{};o.mech.house={x:o.exit.x+19,gy:fy}}if(id===1){o.mech=o.mech||{};o.mech.watchers={x0:o.exit.x,gy:fy}}if(id===3){o.mech=o.mech||{};o.mech.trenoend={x0:o.exit.x,gy:fy}}if(id===4){o.mech=o.mech||{};o.mech.stilltime={x0:o.exit.x,gy:fy}}if(id===5){o.mech=o.mech||{};o.mech.cagein={x0:o.exit.x,gy:fy}}if(id===6){o.mech=o.mech||{};o.mech.floodin={x0:o.exit.x,gy:fy}}return o}}
for(let i=1;i<=7;i++)extendExit(i,30);
// pochi checkpoint per capitolo (4): il primo, l'ultimo e due distribuiti lungo il percorso
CHAPTERS.forEach(d=>{if(!d||!d.build)return;const ob=d.build;d.build=function(){const o=ob(),c=o.cps,n=c.length;
 if(n>4){const pick=[0,1,2,3].map(i=>Math.round(i*(n-1)/3));o.cps=pick.map(i=>c[i])}return o}});

/* ===== Particelle (polvere, cenere, frammenti, fumo, respiro) ===== */
function fxAdd(type,x,y,vx,vy,life,size){G.fx.push({type,x,y,vx,vy,life,max:life,size,r:Math.random()*6.28,vr:(Math.random()-.5)*8})}
function fxStep(dt){
 const a=G.fx;
 for(let i=a.length-1;i>=0;i--){
  const p=a[i];p.life-=dt;if(p.life<=0){a.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
  if(p.type==='frag')p.vy+=700*dt;
  else if(p.type==='ash'){p.vy+=36*dt;p.vx*=0.99}
  else if(p.type==='smoke'){p.vy-=14*dt;p.size+=dt*5}
  else if(p.type==='dust'){p.vx*=0.94;p.vy*=0.94;p.size+=dt*7}
 }
 if(a.length>420)a.splice(0,a.length-420);
}
function drawFx(g){
 for(const p of g.fx){
  const f=p.life/p.max;
  if(p.type==='frag'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle='#050606';ctx.fillRect(-p.size/2,-p.size/3,p.size,p.size*0.66);ctx.restore();continue}
  ctx.globalAlpha=(p.type==='smoke'?0.55:p.type==='dust'?0.3:p.type==='mote'?0.85:0.9)*f;
  ctx.fillStyle=p.type==='smoke'?'#050606':p.type==='ash'?'#cfd0c8':p.type==='mote'?'#f0dca8':'#aeb3b3';
  ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,6.2832);ctx.fill();
 }
 ctx.globalAlpha=1;
}
function dust(P,n){for(let i=0;i<n;i++)fxAdd('dust',P.x+6+(Math.random()-.5)*10,P.y+P.h-1,(Math.random()-.5)*44,-Math.random()*14,0.5+Math.random()*0.3,1.3)}
function deathFx(g){
 const D=g.death,P=g.P,cx=P.x+6,cy=P.y+13;
 if(D.done)return;
 if(D.type==='panic'&&D.t>1.35){D.done=true;for(let i=0;i<30;i++)fxAdd('smoke',cx+(Math.random()-.5)*14,P.y+P.h-4-Math.random()*8,(Math.random()-.5)*14,-8-Math.random()*16,1.1+Math.random()*0.8,1.6+Math.random()*2)}
 else if(D.type==='noise'&&D.t>1.0){D.done=true;D.hide=true;Snd.crack();
  for(let i=0;i<38;i++)fxAdd('frag',cx+(Math.random()-.5)*10,cy+(Math.random()-.5)*20,(Math.random()-.5)*190,-40-Math.random()*150,1.3+Math.random()*0.6,1.5+Math.random()*3)}
 else if(D.type==='crush'&&D.t>0.08){D.done=true;Snd.crack();Snd.boom(0.9);g.jolt=Math.max(g.jolt||0,7);for(let i=0;i<22;i++)fxAdd('dust',cx+(Math.random()-.5)*20,P.y+P.h-2,(Math.random()-.5)*110,-Math.random()*40,0.6+Math.random()*0.5,2);for(let i=0;i<8;i++)fxAdd('frag',cx+(Math.random()-.5)*10,cy,(Math.random()-.5)*120,-30-Math.random()*90,1+Math.random()*0.5,1.4+Math.random()*2)}
 else if(D.type==='gaze'&&D.t>1.0){D.done=true;D.hide=true;
  for(let i=0;i<48;i++)fxAdd('ash',cx+(Math.random()-.5)*12,P.y+Math.random()*P.h,(Math.random()-.5)*22,-10-Math.random()*20,1.3+Math.random()*0.9,0.8+Math.random()*1.4)}
}

/* ===== Stato di animazione (molle e fusioni) ===== */
function animStep(g,dt){
 const P=g.P,an=g.an,sp=Math.abs(P.vx)/SPEED;
 an.run+=(sp-an.run)*Math.min(1,dt*10);
 const t1=-an.run*0.45-clamp(P.vy,-600,600)*0.0004;an.swv+=((t1-an.sw)*110-an.swv*10)*dt;an.sw+=an.swv*dt;
 const t2=-an.run*0.85-clamp(P.vy,-600,600)*0.001;an.hdv+=((t2-an.hd)*60-an.hdv*7)*dt;an.hd+=an.hdv*dt;
 an.br+=((g.guided?1:0)-an.br)*Math.min(1,dt*(g.guided?3.5:4));
 an.push+=((P.pushing?1:0)-an.push)*Math.min(1,dt*8);
 an.air+=((P.on||P.mode!=='normal'?0:1)-an.air)*Math.min(1,dt*14);
 an.land=Math.max(0,an.land-dt*6);an.lad+=((P.mode==='ladder'?1:0)-an.lad)*Math.min(1,dt*13);
 if(g.guided&&Math.random()<dt*18){
  const a=Math.random()*6.28,cx=P.x+6,cy=P.y+11;
  if(g.bph<0.4)fxAdd('mote',cx+Math.cos(a)*34,cy+Math.sin(a)*34,-Math.cos(a)*30,-Math.sin(a)*30,1.0,0.9);
  else fxAdd('mote',cx+Math.cos(a)*7,cy+Math.sin(a)*7,Math.cos(a)*22,Math.sin(a)*22,1.0,0.9);
 }
}

/* ===== Rig del personaggio: bambino con cappuccio troppo grande ===== */
function ik(ax,ay,tx,ty,l1,l2,bend){
 let dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy);const m=l1+l2-0.01;
 if(d>m){dx*=m/d;dy*=m/d;d=m}if(d<0.05)d=0.05;
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),mx=ax+dx*a/d,my=ay+dy*a/d;
 return[mx+bend*(-dy/d)*h,my+bend*(dx/d)*h,ax+dx,ay+dy];
}
function limb(x0,y0,x1,y1,x2,y2,w){ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function lerpPose(a,b,t){const o={};for(const k in a)o[k]=lerp(a[k],b[k]!=null?b[k]:a[k],t);for(const k in b)if(!(k in a))o[k]=lerp(0,b[k],t);return o}
function groundPose(g){
 const P=g.P,an=g.an,k=g.k,ph=P.walk,run=an.run,t=g.time,idle=1-run,o={};
 const br=Math.sin(t*(1.6+2.5*k))*0.5;
 o.hipY=-8.4-Math.abs(Math.sin(ph))*1.1*run+br*0.25*idle+1.5*k;
 const eff=an.push*(1-sstep(0.2,2.0,g.pushDur||0));   // all'inizio la cassa è pesante: il bambino fa fatica
 o.lean=0.04+0.2*run+0.22*k+an.push*(0.34+0.07*Math.sin(ph*2))+eff*(0.38+Math.sin(t*9)*0.05);o.hipY+=an.push*1.5+eff*(2.4+Math.sin(t*38)*0.7);
 for(let i=0;i<2;i++){
  const s=Math.sin(ph+i*Math.PI),c=Math.cos(ph+i*Math.PI),st=5.8*run*(1-0.4*an.push);
  o['fx'+i]=s*st+(i?1.5:-1.3)*idle*(1-0.5*k)+(i?-1:1)*eff*-3.2;o['fy'+i]=-Math.max(0,c)*3.4*run*(1-eff)-(i&&eff>0.3?Math.max(0,Math.sin(t*7))*1.5:0);
 }
 const shy=o.hipY-8;
 for(let i=0;i<2;i++){
  const a=Math.sin(ph+(1-i)*Math.PI)*run;let hx=1+a*5.5,hy=shy+6.6-Math.abs(a)*0.8;
  hx=lerp(hx,3.2,k*0.8);hy=lerp(hy,shy+4,k*0.8);hx=lerp(hx,7.2+eff*1.4,an.push);hy=lerp(hy,shy+1.2+eff*1.2,an.push);
  o['hx'+i]=hx;o['hy'+i]=hy;
 }
 o.headT=0.05+0.28*k+Math.sin(t*0.7)*0.04*idle+eff*(0.35+Math.sin(t*12)*0.06);o.chest=1+0.025*br+eff*0.05*Math.sin(t*14);
 return o;
}
function airPose(g){
 const P=g.P,up=P.vy<0,o={},shy=-17.6;
 o.hipY=-9.6;o.lean=up?0.1:-0.05;
 o.fx0=up?-3.8:-2.2;o.fy0=up?-2.5:-1;o.fx1=up?3:2.8;o.fy1=up?-6:-2.5;
 o.hx0=up?3:5.5;o.hy0=up?shy-4.5:shy+0.5;o.hx1=up?-1.5:-4;o.hy1=up?shy-5:shy+1;
 o.headT=up?-0.1:0.08;o.chest=1;return o;
}
function breathPose(g){
 const ba=g.ba,o={};o.hipY=-5-0.4*ba;o.lean=0.24-0.1*ba;o.fx0=-1.6;o.fy0=0;o.fx1=2.8;o.fy1=0;
 const shy=o.hipY-8;o.hx0=3;o.hy0=shy+4.2-0.3*ba;o.hx1=2.4;o.hy1=shy+4.8;o.headT=0.12+0.32*(1-ba);o.chest=1+0.14*ba;return o;
}
function shoulderOf(o){return[0.4*Math.cos(o.lean)+7.6*Math.sin(o.lean),o.hipY+0.4*Math.sin(o.lean)-7.6*Math.cos(o.lean)]}
function hangPose(g){
 const P=g.P,t=g.time,c=P.mode==='climb'?Math.min(1,P.ct):0,o={};
 // bordo della sporgenza nello spazio locale del personaggio (resta fermo nel mondo durante la salita)
 const lx=(P.lx-(P.x+6))*P.face,ly=P.top-(P.y+P.h);
 const rel=sstep(0.3,0.62,c),fin=sstep(0.7,1,c),s=sstep(0.15,0.6,c);
 o.hipY=lerp(-16.5,-8.4,sstep(0.25,0.9,c));o.lean=lerp(0.1,0.12,c);
 const sw=Math.sin(t*1.7)*0.8*(1-c);
 o.fx0=lerp(-1.4+sw,-1.2,fin);o.fy0=lerp(o.hipY+8.2,0,fin);
 o.fx1=lerp(1.4-sw,lerp(4.6,1.5,fin),s);o.fy1=lerp(o.hipY+8.2,lerp(ly+1.5,0,fin),s);
 const shy=o.hipY-8,g0x=lx+0.9,g0y=ly-1.1,g1x=lx+3.4,g1y=ly-1.0;
 o.hx0=lerp(g0x,1,rel);o.hy0=lerp(g0y,shy+6.6,rel);o.hx1=lerp(g1x,-0.4,rel);o.hy1=lerp(g1y,shy+6.6,rel);
 const sh=shoulderOf(o),d=Math.hypot(g0x-sh[0],g0y-sh[1]);
 o.armK=lerp(clamp(d/7.3,1,1.5),1,rel);o.grip=1-rel;
 o.headT=lerp(-0.3,0.05,c);o.chest=1;return o;
}
function ladderPose(g){
 const P=g.P,ph=P.lph||0,s=Math.sin(ph),c=Math.cos(ph),o={},mv=Math.min(1,Math.abs(P.vy)/50),sl=P.vy>5?1:0,t=g.time;
 const reach=1-sstep(0,0.3,P.lt||0);   // appena afferrata la scala: le braccia partono dall'alto
 o.hipY=-12.2+0.45*Math.abs(c)*mv-0.4*sl+Math.sin(t*1.5)*0.12*(1-mv);
 o.lean=0.04+0.05*s*mv*(1-sl);
 // piedi: appoggiano sui pioli a turno; in discesa veloce penzolano
 o.fx0=2.6-0.8*sl;o.fy0=-2.2-3.4*Math.max(0,s)*(1-0.65*sl)+sl*1.2;o.fx1=3.2+0.6*sl;o.fy1=-2.2-3.4*Math.max(0,-s)*(1-0.65*sl)+sl*0.6;
 const shy=o.hipY-8,hs=3.2*(1-0.85*sl);
 o.hx0=5.2;o.hy0=shy-3-hs*s-3.2*reach;o.hx1=5.6;o.hy1=shy-3+hs*s-3.2*reach*0.6;
 o.headT=-0.3+0.1*s*mv+0.12*sl;o.chest=1+0.02*Math.sin(t*1.6);return o;
}
function crawlPose(g){
 const P=g.P,ph=P.walk,s=Math.sin(ph),c=Math.cos(ph),run=Math.min(1,Math.abs(P.vx)/50),o={},t=g.time;
 o.hipY=-5.4+0.55*Math.abs(c)*run+Math.sin(t*1.7)*0.1*(1-run);o.lean=0.95+0.05*s*run;
 o.fx0=-4+s*2.4*run;o.fy0=-Math.max(0,c)*1.4*run;o.fx1=-1.2-s*2.4*run;o.fy1=-Math.max(0,-c)*1.4*run;
 o.hx0=8+s*1.8*run;o.hy0=-1.4-Math.max(0,-s)*1.5*run;o.hx1=6.2-s*1.8*run;o.hy1=-1.8-Math.max(0,s)*1.5*run;
 o.headT=0.5-0.1*Math.abs(s)*run+Math.sin(t*0.8)*0.04*(1-run);o.chest=1.05+0.02*Math.sin(t*2.2);return o;
}
function panicPose(g,t){
 const o={},j=Math.sin(t*38)*0.5*(t<0.7?1:0.3);
 o.hipY=-4.6+j*0.3;o.lean=0.38;o.fx0=-1.8;o.fy0=0;o.fx1=2.6;o.fy1=0;
 o.hx0=1+j;o.hy0=-19;o.hx1=3.8;o.hy1=-17.5;o.headT=0.4;o.chest=1.05;return o;
}
function noisePose(g,t){
 const o={},j=Math.sin(t*55);o.hipY=-7.2+j*0.3;o.lean=0.14;o.fx0=-2.4;o.fy0=0;o.fx1=2.6;o.fy1=0;
 o.hx0=0.2;o.hy0=-19.6;o.hx1=2.8;o.hy1=-19.8;o.headT=0.2+j*0.05;o.chest=1;return o;
}
function stiffPose(g){
 const o={};o.hipY=-8.4;o.lean=-0.04;o.fx0=-1.3;o.fy0=0;o.fx1=1.5;o.fy1=0;o.hx0=1;o.hy0=-9.4;o.hx1=0.4;o.hy1=-9.4;o.headT=-0.22;o.chest=1;return o;
}
function fallPose(g){
 const t=g.time,o={};o.hipY=-9.4;o.lean=0.1;o.fx0=-3+Math.sin(t*15)*1.5;o.fy0=-3;o.fx1=3+Math.cos(t*13)*1.5;o.fy1=-5;
 o.hx0=3;o.hy0=-24+Math.sin(t*17)*3;o.hx1=-2;o.hy1=-23+Math.cos(t*14)*3;o.headT=0.2;o.chest=1;return o;
}
const SKIN='#dcd3c2',SKINB='#8c847a';
function drawRig(o,col,back,rim,an,fx){
 const hip=o.hipY,ak=o.armK||1,grip=o.grip||0,t=fx.t,k=fx.k;ctx.lineCap='round';ctx.lineJoin='round';
 const sk0=fx.gaze?col:SKIN,sk1=fx.gaze?back:SKINB;
 const sh=shoulderOf(o),sx=sh[0],sy=sh[1];
 const leg=i=>{const kn=ik(0,hip,o['fx'+i],o['fy'+i],4.5,4.4,-1);limb(0,hip,kn[0],kn[1],kn[2],kn[3],2.5);ctx.beginPath();ctx.ellipse(kn[2]+0.9,kn[3]-0.3,2.1,1.1,0,0,6.2832);ctx.fill()};
 const hand=(x,y,sk,front)=>{ctx.fillStyle=sk;
  if(grip>0.5){
   // mano aggrappata: palmo sopra il bordo, pollice sulla parete
   ctx.beginPath();ctx.ellipse(x+0.5,y+0.1,2.0,1.25,0,0,6.2832);ctx.fill();
   ctx.beginPath();ctx.arc(x-0.8,y+1.4,0.8,0,6.2832);ctx.fill();
   ctx.strokeStyle='rgba(20,16,14,0.55)';ctx.lineWidth=0.25;ctx.beginPath();for(const fx2 of[0.9,1.6]){ctx.moveTo(x+fx2,y-0.6);ctx.lineTo(x+fx2+0.3,y+0.9)}ctx.stroke();
   if(front){ctx.strokeStyle='rgba(255,246,226,0.6)';ctx.lineWidth=0.4;ctx.beginPath();ctx.ellipse(x+0.5,y+0.1,2.0,1.25,0,3.5,6.0);ctx.stroke()}
  }else{ctx.beginPath();ctx.arc(x,y,1.3,0,6.2832);ctx.fill()}};
 const arm=(i,sk,front)=>{const e=ik(sx,sy,o['hx'+i],o['hy'+i],3.9*ak,3.7*ak,1);limb(sx,sy,e[0],e[1],e[2],e[3],2.1);hand(e[2],e[3],sk,front)};
 ctx.strokeStyle=back;ctx.fillStyle=back;leg(1);arm(1,sk1,false);
 ctx.strokeStyle=col;ctx.fillStyle=col;
 ctx.save();ctx.translate(0,hip);ctx.rotate(o.lean);const sw=0,ch=o.chest;
 // cappotto
 ctx.beginPath();ctx.moveTo(-3.2*ch,-8.4);ctx.quadraticCurveTo(-5.6+sw*3,-2,-5.8+sw*7,3);ctx.quadraticCurveTo(0,4.2,5.4+sw*2,2.6);ctx.quadraticCurveTo(5.4*ch,-3,3.8*ch,-8.4);ctx.closePath();ctx.fill();
 ctx.strokeStyle=rim;ctx.lineWidth=0.6;ctx.beginPath();ctx.moveTo(3.8*ch,-8.4);ctx.quadraticCurveTo(5.4*ch,-3,5.4+sw*2,2.6);ctx.stroke();
 // collo
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-1.1,-7.6);ctx.lineTo(-0.5,-11.2);ctx.lineTo(2.1,-11.2);ctx.lineTo(2.7,-7.6);ctx.closePath();ctx.fill();
 // testa
 ctx.save();ctx.translate(0.7,-9.8);ctx.rotate(o.headT);
 const hd=an.hd;
 ctx.beginPath();ctx.ellipse(0.2,-5.2,5.3,6.3,0,0,6.2832);ctx.fill();
 if(!fx.back){
 // viso
 if(fx.gaze)ctx.fillStyle=col;else{const fg=ctx.createRadialGradient(2.8,-4.6,0.3,1.8,-3.6,5.4);fg.addColorStop(0,'rgba(232,225,210,0.97)');fg.addColorStop(1,'rgba(128,120,108,0.95)');ctx.fillStyle=fg}
 ctx.beginPath();ctx.ellipse(1.8,-3.9,3.6,4.5,0.05,0,6.2832);ctx.fill();
 if(!fx.gaze){const bg=ctx.createRadialGradient(3.9,-1.9,0,3.9,-1.9,1.6);bg.addColorStop(0,'rgba(200,110,100,0.22)');bg.addColorStop(1,'rgba(200,110,100,0)');ctx.fillStyle=bg;ctx.fillRect(2.2,-3.6,3.4,3.4)}
 // frangia
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-3.2,-9.6);ctx.quadraticCurveTo(2,-12.4,5.6,-7.2);ctx.lineTo(5.0,-6.2);ctx.lineTo(4.1,-6.9);ctx.lineTo(3.1,-5.8);ctx.lineTo(2.0,-6.7);ctx.lineTo(0.9,-5.9);ctx.lineTo(-0.3,-6.9);ctx.lineTo(-1.5,-6.1);ctx.lineTo(-2.4,-7.4);ctx.closePath();ctx.fill();
 // occhi
 let bl=((t+0.7)%4.7)<0.13?0.12:1;if(o.closed)bl=lerp(bl,0.08,clamp(o.closed,0,1));const ew=1+0.22*k;
 [[0.7,1],[3.6,0.85]].forEach(([ex,es])=>{ctx.fillStyle='#070606';ctx.beginPath();ctx.ellipse(ex,-3.7,0.95*ew*es,1.45*bl,0,0,6.2832);ctx.fill();
  if(bl>0.5){ctx.fillStyle=k>0.6?'rgba(255,175,155,0.95)':'rgba(255,250,236,0.95)';ctx.beginPath();ctx.arc(ex+0.3,-4.1,0.36+0.12*k,0,6.2832);ctx.fill()}});
 // bocca
 ctx.strokeStyle='#0a0808';ctx.fillStyle='#0a0808';ctx.lineWidth=0.45;ctx.beginPath();
 if(o.yawn>0.03){ctx.ellipse(2.4,-1.1,0.8+0.7*o.yawn,0.25+1.7*o.yawn,0,0,6.2832);ctx.fill()}
 else if(k<0.45){ctx.moveTo(1.6,-0.9);ctx.quadraticCurveTo(2.3,-0.7,3.0,-1.0);ctx.stroke()}
 else{ctx.ellipse(2.3,-0.8,0.55,0.35+0.6*k,0,0,6.2832);ctx.fill()}
 }
 ctx.strokeStyle=rim;ctx.lineWidth=0.6;ctx.beginPath();ctx.ellipse(0.2,-5.2,5.3,6.3,0,-2.2,-0.9);ctx.stroke();
 ctx.restore();ctx.restore();
 ctx.strokeStyle=col;ctx.fillStyle=col;leg(0);arm(0,sk0,true);
}
function drawPlayer(g){
 const P=g.P,an=g.an,D=g.death;if(D&&D.hide)return;
 ctx.save();
 const tr=g.k>0.5?(g.k-0.5)*0.9:0;
 ctx.translate(P.x+6+(Math.random()-.5)*tr,P.y+P.h+(Math.random()-.5)*tr*0.5);ctx.scale(P.face,1);
 let o,col='#050606',alpha=1,ghosts=1;
 if(D){
  const t=D.t;
  if(D.type==='fall'){ctx.translate(0,-11);ctx.rotate(D.spin);ctx.translate(0,11);o=fallPose(g)}
  else if(D.type==='panic'){o=panicPose(g,t);if(t>0.7){const a=Math.min(1,(t-0.7)/0.5);ctx.rotate(a*a*1.45)}alpha=1-clamp((t-1.35)/0.55,0,1)}
  else if(D.type==='noise'){o=noisePose(g,t);ghosts=3}
  else if(D.type==='crush'){o=stiffPose(g);if(D.pin!=null)ctx.translate(0,D.pin-(P.y+P.h));if(D.sqS==null&&(!D.wait||D.wait()))D.sqS=t;const q=D.sqS==null?-1:t-D.sqS,a=sstep(0,0.1,q);ctx.scale(1+0.6*a,1-0.88*a);alpha=1-clamp((q-1.0)/0.6,0,1)}
  else{o=stiffPose(g);const f=Math.round(5+175*clamp(t/0.95,0,1));col='rgb('+f+','+f+','+(f-4)+')'}
 }else if(g.state==='cine'){const c=CINE[g.cine].pose(g,g.cineT);o=c.o;if(c.face)ctx.scale(c.face,1);if(c.rot){ctx.translate(0,-6);ctx.rotate(c.rot);ctx.translate(0,6)}}
 else if(P.mode==='ladder')o=lerpPose(groundPose(g),ladderPose(g),an.lad);
 else if(P.mode!=='normal')o=hangPose(g);
 else{o=groundPose(g);if(an.air>0.02)o=lerpPose(o,airPose(g),an.air);if(an.br>0.02)o=lerpPose(o,breathPose(g),an.br);if(P.cr>0.02)o=lerpPose(o,crawlPose(g),Math.min(1,P.cr));if(an.lad>0.02)o=lerpPose(o,ladderPose(g),an.lad)}
 if(g.state==='ending'){const e=g.endT,up=sstep(8.6,10,e)*(1-sstep(17,19,e)),hand=sstep(8.4,9.2,e)*(1-sstep(12.5,14,e));o=Object.assign({},o);o.headT=lerp(o.headT,-0.38,up);o.lean=lerp(o.lean,-0.02,up);o.hx1=lerp(o.hx1,1.5,hand);o.hy1=lerp(o.hy1,o.hipY-19,hand)}
 if(!D&&g.pullT>0&&g.pullL&&P.mode==='normal'&&g.state==='play'){const l=g.pullL,a=l.a==null?1:l.a,ang=a*0.65,e=0.95-g.pullT,tx=l.x+18*Math.sin(ang),ty=l.y-5.6-18*Math.cos(ang),mx=l.x+9*Math.sin(ang),my=l.y-5.6-9*Math.cos(ang),k=sstep(0,0.18,e)*(1-sstep(0,0.2,0.2-g.pullT)),rel=(l.on?1:-1)*P.face;
  o=Object.assign({},o);
  // due mani sull'asta: una in alto, una più in basso. Il corpo si carica nella direzione in cui spinge la leva.
  o.hx0=lerp(o.hx0,(tx-(P.x+6))*P.face,k);o.hy0=lerp(o.hy0,ty-(P.y+P.h)+1,k);o.hx1=lerp(o.hx1,(mx-(P.x+6))*P.face,k*0.9);o.hy1=lerp(o.hy1,my-(P.y+P.h)+1,k*0.9);
  const eff=Math.sin(clamp(e/0.8,0,1)*3.14);o.lean=lerp(o.lean,0.06+0.34*rel*eff,k);o.headT=lerp(o.headT,0.3,k);o.hipY=lerp(o.hipY,o.hipY+1.6*eff,k)}
 if(!D)g.lastPose=o;
 if(!D||D.type==='panic'){ctx.scale(1+0.12*an.land,1-0.16*an.land)}
 ctx.globalAlpha=alpha*(g.state==="exit"&&g.hideP?1-g.hideP:1);
 const back=D&&D.type==='gaze'?col:'#030404',rim=D&&D.type==='gaze'?'rgba(255,255,255,0.1)':'rgba(210,222,228,0.22)';
 const fx={t:g.time,k:g.k,gaze:!!(D&&D.type==='gaze')};
 for(let i=0;i<ghosts;i++){
  if(ghosts>1&&i<ghosts-1){ctx.save();const a=1+3*D.t;ctx.translate((Math.random()-.5)*a,(Math.random()-.5)*a*0.5);ctx.globalAlpha=0.45;drawRig(o,col,back,rim,an,fx);ctx.restore()}
  else drawRig(o,col,back,rim,an,fx);
 }
 ctx.restore();
}

/* ===== Sfondi: citta a strati (pre-renderizzata) ===== */
const RES=1.4;
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function layerCanvas(wid){
 const c=document.createElement('canvas');c.width=Math.ceil(wid*RES);c.height=Math.ceil(360*RES);
 const x=c.getContext('2d');x.scale(RES,RES);return{cv:c,x,w:wid,h:360};
}
function building(x,px,w,h,cfg,r,blink){
 const base=314,top=base-h;
 x.fillStyle=cfg.col;x.fillRect(px,top,w,h+40);
 const gr=x.createLinearGradient(px,0,px+w,0);gr.addColorStop(0,'rgba(255,255,255,'+cfg.edge+')');gr.addColorStop(0.18,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,0.2)');
 x.fillStyle=gr;x.fillRect(px,top,w,h+40);
 x.fillStyle=cfg.col2;x.fillRect(px-1,top,w+2,2.6);
 const cols=Math.max(1,Math.floor((w-6)/cfg.cw)),rows=Math.floor((h-12)/cfg.ch),ox=px+(w-cols*cfg.cw)/2+(cfg.cw-cfg.ww)/2;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const wx=ox+i*cfg.cw,wy=top+8+j*cfg.ch,q=r();
  if(q<cfg.lit){
   x.fillStyle=cfg.litCol;x.fillRect(wx,wy,cfg.ww,cfg.wh);
   if(cfg.glow&&r()<0.4){const g2=x.createRadialGradient(wx+2,wy+3,0,wx+2,wy+3,10);g2.addColorStop(0,'rgba(255,196,120,0.28)');g2.addColorStop(1,'rgba(255,196,120,0)');x.fillStyle=g2;x.fillRect(wx-9,wy-9,20,20)}
  }else if(q<0.96){x.fillStyle=cfg.win;x.fillRect(wx,wy,cfg.ww,cfg.wh);if(cfg.glow&&r()<0.25){x.fillStyle=cfg.col;x.fillRect(wx,wy,cfg.ww,1.4)}}
 }
 const k=r();x.fillStyle=cfg.col2;x.strokeStyle=cfg.col2;x.lineWidth=1;
 if(k<0.2){const tx=px+w*0.25+r()*w*0.4;x.fillRect(tx-5,top-12,10,9);x.fillRect(tx-6,top-14,12,2);x.fillRect(tx-4,top-3,1.2,3);x.fillRect(tx+3,top-3,1.2,3)}
 else if(k<0.42){const ax=px+w*(0.2+r()*0.6),hh=16+r()*18;x.fillRect(ax,top-hh,1.1,hh);x.fillRect(ax-4,top-hh+4,9,1);x.fillRect(ax-3,top-hh+9,7,1);blink.push({x:ax,y:top-hh})}
 else if(k<0.55){x.fillRect(px+4,top-6,10,6);x.fillRect(px+w-16,top-9,6,9)}
 else if(k<0.65&&cfg.big){const cx=px+w*0.7;x.fillRect(cx,top-55,2,55);x.fillRect(cx-26,top-55,52,1.6);x.fillRect(cx+16,top-55,1,16);x.fillRect(cx-24,top-54,1,7);blink.push({x:cx,y:top-56})}
 else if(k<0.78){x.beginPath();x.moveTo(px-1,top);x.lineTo(px+w/2,top-14);x.lineTo(px+w+1,top);x.closePath();x.fill()}
 if(cfg.escape&&r()<0.6){
  x.strokeStyle='rgba(8,11,13,0.75)';x.lineWidth=0.9;
  const ex=px+3,fw=Math.min(w-6,22);let fy=top+16;
  while(fy<base-30){x.beginPath();x.moveTo(ex,fy);x.lineTo(ex+fw,fy);x.moveTo(ex,fy-6);x.lineTo(ex+fw,fy-6);x.moveTo(ex+fw,fy);x.lineTo(ex+2,fy+cfg.ch*2-6);x.stroke();fy+=cfg.ch*2}
 }
 if(cfg.escape&&r()<0.3){x.fillStyle=cfg.col2;x.fillRect(px+w+0.5,top+10,1.6,h);}
}
function cityLayer(lw,par,cfg,seed){
 const wid=lw*par+1900,L=layerCanvas(wid),x=L.x,r=rng(seed),blink=[];
 let px=-30;
 while(px<wid){
  const w=cfg.wmin+r()*(cfg.wmax-cfg.wmin),h=cfg.hmin+r()*(cfg.hmax-cfg.hmin);
  building(x,px,w,h,cfg,r,blink);
  px+=w+(r()<0.28?r()*cfg.gap:-r()*8);
 }
 if(cfg.wires){x.strokeStyle='rgba(6,9,10,0.6)';x.lineWidth=0.8;
  for(let i=0;i<wid/140;i++){const x0=i*140+r()*60,x1=x0+90+r()*110,y0=70+r()*90,y1=y0+r()*18,sag=10+r()*14;
   x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+sag,x1,y1);x.stroke();
   x.beginPath();x.moveTo(x0,y0+4);x.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+sag+4,x1,y1+4);x.stroke()}}
 if(cfg.street){
  x.fillStyle=cfg.col2;
  for(let sx=60;sx<wid;sx+=170+r()*180){
   const t=r();
   if(t<0.45){x.fillRect(sx,222,2,92);x.fillRect(sx-6,222,14,2.4);
    const lg=x.createRadialGradient(sx-4,226,0,sx-4,226,46);lg.addColorStop(0,'rgba(255,214,150,0.35)');lg.addColorStop(1,'rgba(255,214,150,0)');x.fillStyle=lg;x.fillRect(sx-52,180,96,96);
    x.fillStyle='#f0d9a8';x.fillRect(sx-8,224,6,2.4);x.fillStyle=cfg.col2}
   else if(t<0.75){x.fillRect(sx,294,46,18);x.fillRect(sx+8,284,26,11);x.fillStyle=cfg.win;x.fillRect(sx+11,286,9,7);x.fillRect(sx+22,286,9,7);x.fillStyle=cfg.col2;x.beginPath();x.arc(sx+10,312,5,0,6.3);x.arc(sx+37,312,5,0,6.3);x.fill()}
   else{x.fillRect(sx,296,26,16);x.fillRect(sx-2,293,30,3)}
  }
  x.fillRect(0,300,wid,20);
 }
 x.globalCompositeOperation='source-atop';
 const hz=x.createLinearGradient(0,40,0,330);hz.addColorStop(0,'rgba(150,165,172,0)');hz.addColorStop(1,'rgba(150,165,172,'+cfg.haze+')');x.fillStyle=hz;x.fillRect(0,0,wid,360);
 x.globalCompositeOperation='source-over';
 return{par,cv:L.cv,w:wid,h:360,blink};
}
function cityLayers(lw){
 const base={edge:0.06,gap:40,big:false,escape:false,wires:false,street:false,glow:false,cw:9,ch:12,ww:4,wh:6,litCol:'rgba(255,214,150,0.55)'};
 const c=o=>Object.assign({},base,o);
 return[
  cityLayer(lw,0.1,c({col:'#8794a0',col2:'#7c8a95',win:'#7a8893',lit:0.02,hmin:140,hmax:310,wmin:34,wmax:60,haze:0.4,big:true}),11),
  cityLayer(lw,0.22,c({col:'#5f6d78',col2:'#566470',win:'#4e5c67',lit:0.05,hmin:110,hmax:260,wmin:40,wmax:78,haze:0.3,big:true,litCol:'rgba(255,214,150,0.6)'}),23),
  cityLayer(lw,0.42,c({col:'#37434c',col2:'#2d3840',win:'#2b363e',lit:0.13,hmin:95,hmax:215,wmin:46,wmax:92,haze:0.16,escape:true,wires:true,glow:true,cw:10,ch:13,ww:5,wh:7,edge:0.09,litCol:'rgba(255,208,140,0.8)'}),37),
  cityLayer(lw,0.7,c({col:'#151c20',col2:'#0f1417',win:'#0e1316',lit:0.06,hmin:72,hmax:150,wmin:52,wmax:100,haze:0.05,street:true,escape:true,cw:11,ch:14,ww:5,wh:8,edge:0.05,litCol:'rgba(255,200,130,0.85)'}),53)
 ];
}

/* ===== Sfondi: sala del giudizio e folla ===== */
function hallLayer(lw){
 const wid=lw*0.15+1900,L=layerCanvas(wid),x=L.x,r=rng(7);
 for(let px=-20;px<wid;px+=150+r()*30){
  x.fillStyle='#4a443d';x.fillRect(px,0,30,330);
  x.fillStyle='#564f47';x.fillRect(px-4,0,38,14);x.fillRect(px-4,296,38,22);
  x.fillStyle='rgba(0,0,0,0.28)';x.fillRect(px+21,0,9,330);
  x.fillStyle='#3a352f';x.beginPath();x.moveTo(px+30,80);x.quadraticCurveTo(px+90,-34,px+150,80);x.lineTo(px+150,0);x.lineTo(px+30,0);x.fill();
 }
 x.globalCompositeOperation='lighter';
 for(let i=0;i<wid/230;i++){const sx=i*230+r()*140,g=x.createLinearGradient(sx,0,sx+90,330);
  g.addColorStop(0,'rgba(255,236,200,0.14)');g.addColorStop(1,'rgba(255,236,200,0)');x.fillStyle=g;
  x.beginPath();x.moveTo(sx,0);x.lineTo(sx+26,0);x.lineTo(sx+140,330);x.lineTo(sx+76,330);x.fill()}
 x.globalCompositeOperation='source-atop';
 const hz=x.createLinearGradient(0,60,0,340);hz.addColorStop(0,'rgba(150,140,128,0)');hz.addColorStop(1,'rgba(150,140,128,0.38)');x.fillStyle=hz;x.fillRect(0,0,wid,360);
 x.globalCompositeOperation='source-over';
 return{par:0.15,cv:L.cv,w:wid,h:360};
}
function crowdLayer(lw,par,sc,sp0,sp1,mode,seed,fog){
 const r=rng(seed),items=[],len=lw*par+1900;let x=-60;
 while(x<len){items.push({x,s:sc*(0.9+r()*0.25),sd:r(),m:Math.floor(r()*4),hat:Math.floor(r()*5),neck:r(),hair:r()<0.5});x+=sp0+r()*sp1}
 return{par,crowd:true,mode,items,fog};
}
function roomWall(lw){
 const par=0.25,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,PD=240;
 x.fillStyle='#6a6155';x.fillRect(0,0,wid,360);
 for(let sx=0;sx<wid;sx+=10){x.fillStyle='rgba(40,30,20,0.07)';x.fillRect(sx,0,4,360)}
 for(let px=0;px<wid;px+=PD){
  // finestra sulla notte
  x.fillStyle='#4f483f';x.fillRect(px+30,90,56,80);
  const wg=x.createLinearGradient(0,93,0,167);wg.addColorStop(0,'#2b3540');wg.addColorStop(1,'#141920');x.fillStyle=wg;x.fillRect(px+33,93,50,74);
  for(let i=0;i<7;i++){x.fillStyle='rgba(255,210,140,0.5)';x.fillRect(px+36+((i*13)%44),138+((i*7)%24),2,2)}
  x.fillStyle='#4f483f';x.fillRect(px+56.5,93,3,74);x.fillRect(px+33,128,50,3);x.fillStyle='#5b5349';x.fillRect(px+26,168,64,6);
  x.fillStyle='rgba(58,38,34,0.9)';x.beginPath();x.moveTo(px+18,84);x.lineTo(px+30,84);x.quadraticCurveTo(px+38,130,px+29,180);x.lineTo(px+18,180);x.fill();
  // porta chiusa con la luce sotto
  x.fillStyle='#3d362f';x.fillRect(px+128,148,48,145);x.fillStyle='#2a251f';x.fillRect(px+133,153,38,140);
  x.fillStyle='#c9b48a';x.beginPath();x.arc(px+165,226,2,0,6.3);x.fill();
  x.fillStyle='rgba(255,220,160,0.45)';x.fillRect(px+133,284,38,3);
  // orologio fermo: sempre 11:59
  x.fillStyle='#3f3830';x.beginPath();x.arc(px+106,108,13,0,6.3);x.fill();x.fillStyle='#d8ccb4';x.beginPath();x.arc(px+106,108,11,0,6.3);x.fill();
  x.strokeStyle='#2a241e';x.lineWidth=1.2;x.beginPath();x.moveTo(px+106,108);x.lineTo(px+105,99);x.moveTo(px+106,108);x.lineTo(px+102,104);x.stroke();
  // quadro
  x.fillStyle='#3a332b';x.fillRect(px+194,112,28,36);x.fillStyle='#7c7262';x.fillRect(px+197,115,22,30);x.fillStyle='#5f564a';x.beginPath();x.arc(px+208,128,6,0,6.3);x.fill();
 }
 x.fillStyle='#3b342c';x.fillRect(0,282,wid,80);x.fillStyle='#4a4238';x.fillRect(0,279,wid,4);
 x.globalCompositeOperation='source-atop';const hz=x.createLinearGradient(0,60,0,300);hz.addColorStop(0,'rgba(140,128,112,0)');hz.addColorStop(1,'rgba(140,128,112,0.3)');x.fillStyle=hz;x.fillRect(0,0,wid,360);x.globalCompositeOperation='source-over';
 return{par,cv:L.cv,w:wid,h:360};
}
function stationFar(lw){
 const par=0.5,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(31),B=288,c='#26211c';
 // travi del tetto e pilastri in ghisa, ogni tanto un lampione a sospensione e un segnale ferroviario
 x.fillStyle=c;x.fillRect(0,56,wid,5);
 for(let px=30;px<wid;px+=170+r()*40){
  x.fillStyle=c;x.fillRect(px,56,9,B-56);x.fillRect(px-5,B-14,19,14);x.fillRect(px-4,52,17,8);
  x.beginPath();x.moveTo(px+9,60);x.quadraticCurveTo(px+60,60,px+88,98);x.lineTo(px+84,100);x.quadraticCurveTo(px+56,66,px+9,66);x.fill();
  x.beginPath();x.moveTo(px,60);x.quadraticCurveTo(px-50,60,px-78,98);x.lineTo(px-74,100);x.quadraticCurveTo(px-46,66,px,66);x.fill()}
 for(let px=110;px<wid;px+=230+r()*120){
  x.fillStyle=c;x.fillRect(px,61,1.4,34);x.beginPath();x.moveTo(px-9,104);x.lineTo(px+10,104);x.lineTo(px+6,95);x.lineTo(px-5,95);x.closePath();x.fill();
  const lg=x.createRadialGradient(px,102,0,px,102,60);lg.addColorStop(0,'rgba(255,200,130,0.3)');lg.addColorStop(1,'rgba(255,200,130,0)');x.fillStyle=lg;x.fillRect(px-62,60,124,130)}
 for(let px=60;px<wid;px+=300+r()*160){
  x.fillStyle=c;x.fillRect(px,B-96,3,96);x.fillRect(px-6,B-100,15,22);
  x.fillStyle='rgba(235,60,40,0.55)';x.beginPath();x.arc(px+1.5,B-93,3,0,6.3);x.fill();
  x.fillStyle='rgba(120,200,140,0.35)';x.beginPath();x.arc(px+1.5,B-84,3,0,6.3);x.fill()}
 // cartelli e orologi piccoli sui pilastri
 for(let px=210;px<wid;px+=170+r()*60){x.fillStyle='#2e2822';x.fillRect(px-12,B-130,34,14);x.fillStyle='rgba(235,205,160,0.22)';x.fillRect(px-8,B-126,26,1.5);x.fillRect(px-8,B-122,18,1.5)}
 return{par,cv:L.cv,w:wid,h:360};
}
function roomFurn(lw){
 const par=0.5,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(77),B=288,c='#26211c';
 for(let px=20;px<wid;px+=90+r()*110){
  const k=r();x.fillStyle=c;
  if(k<0.25){x.fillRect(px,B-24,36,24);x.fillRect(px,B-46,9,46);x.fillRect(px+30,B-34,8,34);x.beginPath();x.arc(px+4.5,B-46,4.5,0,6.3);x.fill()}
  else if(k<0.5){x.fillRect(px+2,B-26,2,26);x.fillRect(px+18,B-26,2,26);x.fillRect(px,B-28,22,3);x.fillRect(px+10,B-48,2,20);
   x.beginPath();x.moveTo(px+3,B-48);x.lineTo(px+19,B-48);x.lineTo(px+15,B-60);x.lineTo(px+7,B-60);x.closePath();x.fill();
   const lg=x.createRadialGradient(px+11,B-46,0,px+11,B-46,44);lg.addColorStop(0,'rgba(255,200,130,0.22)');lg.addColorStop(1,'rgba(255,200,130,0)');x.fillStyle=lg;x.fillRect(px-34,B-90,90,90)}
  else if(k<0.78){let y=B,n=3+Math.floor(r()*5);for(let i=0;i<n;i++){const w=18+r()*14,h=5+r()*8;x.fillStyle=i%2?'#2c2621':c;x.fillRect(px+(r()-.5)*5,y-h,w,h);y-=h}}
  else{x.fillRect(px,B-22,40,22);x.fillRect(px+4,B-46,32,22);x.fillStyle='rgba(120,160,210,0.25)';x.fillRect(px+7,B-43,26,16)}
 }
 return{par,cv:L.cv,w:wid,h:360};
}
function gearPath(x,cx,cy,r,n){x.beginPath();for(let i=0;i<n*2;i++){const a0=i/(n*2)*6.2832,a1=(i+1)/(n*2)*6.2832,rr=i%2?r:r*1.14;x.arc(cx,cy,rr,a0,a1)}x.closePath()}
function clockTowers(lw){
 const par=0.12,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(41);
 for(let px=-20;px<wid;px+=90+r()*120){const w=36+r()*36,h=140+r()*150,top=314-h;
  x.fillStyle='#6a4a3e';x.fillRect(px,top,w,h+40);x.beginPath();x.moveTo(px-3,top);x.lineTo(px+w/2,top-20-r()*30);x.lineTo(px+w+3,top);x.fill();
  const cr=w*0.32,cy=top+cr+8;x.fillStyle='#8e705d';x.beginPath();x.arc(px+w/2,cy,cr,0,6.3);x.fill();
  x.strokeStyle='#6a4a3e';x.lineWidth=1.2;const a=r()*6.28;x.beginPath();x.moveTo(px+w/2,cy);x.lineTo(px+w/2+Math.cos(a)*cr*0.8,cy+Math.sin(a)*cr*0.8);x.moveTo(px+w/2,cy);x.lineTo(px+w/2+Math.cos(a*3)*cr*0.5,cy+Math.sin(a*3)*cr*0.5);x.stroke()}
 x.globalCompositeOperation='source-atop';const hz=x.createLinearGradient(0,40,0,330);hz.addColorStop(0,'rgba(190,130,100,0)');hz.addColorStop(1,'rgba(190,130,100,0.4)');x.fillStyle=hz;x.fillRect(0,0,wid,360);x.globalCompositeOperation='source-over';
 return{par,cv:L.cv,w:wid,h:360};
}
function gearLayer(lw){
 const par=0.3,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(59);
 for(let px=0;px<wid;px+=50+r()*90){const rr=22+r()*60,cy=140+r()*170;
  x.fillStyle='#45302a';gearPath(x,px,cy,rr,8+Math.floor(rr/7));x.fill();
  x.globalCompositeOperation='destination-out';x.beginPath();x.arc(px,cy,rr*0.25,0,6.3);x.fill();
  for(let i=0;i<5;i++){const a=i/5*6.28;x.beginPath();x.arc(px+Math.cos(a)*rr*0.6,cy+Math.sin(a)*rr*0.6,rr*0.16,0,6.3);x.fill()}
  x.globalCompositeOperation='source-over'}
 x.globalCompositeOperation='source-atop';const hz=x.createLinearGradient(0,80,0,330);hz.addColorStop(0,'rgba(170,110,85,0)');hz.addColorStop(1,'rgba(170,110,85,0.25)');x.fillStyle=hz;x.fillRect(0,0,wid,360);x.globalCompositeOperation='source-over';
 return{par,cv:L.cv,w:wid,h:360};
}
function clockFaces(){
 return{par:0.45,draw(g,ly){
  const x0=g.camX*ly.par-120,x1=x0+W/sc+240,sp=1+3*g.k;
  for(let i=Math.floor(x0/300);i*300<x1;i++){
   const cx=i*300+130,cy=150+((i*53)%3+3)%3*30,r=34+((i*7)%3+3)%3*8,m=g.time*1.2*sp+i*1.7,h=m/12;
   ctx.fillStyle='#24160f';ctx.beginPath();ctx.arc(cx,cy,r+4,0,6.2832);ctx.fill();
   ctx.fillStyle='rgba(214,190,160,0.5)';ctx.beginPath();ctx.arc(cx,cy,r,0,6.2832);ctx.fill();
   ctx.strokeStyle='#2a1a12';ctx.lineCap='round';
   for(let q=0;q<12;q++){const a=q/12*6.2832,l=q%3?0.88:0.8;ctx.lineWidth=q%3?1:2;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r*l,cy+Math.sin(a)*r*l);ctx.lineTo(cx+Math.cos(a)*r*0.95,cy+Math.sin(a)*r*0.95);ctx.stroke()}
   ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(h-1.57)*r*0.5,cy+Math.sin(h-1.57)*r*0.5);ctx.stroke();
   ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(m-1.57)*r*0.82,cy+Math.sin(m-1.57)*r*0.82);ctx.stroke();
   const sa=Math.floor(g.time*sp*2)/60*6.2832;ctx.strokeStyle='rgba(150,30,20,0.8)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(sa-1.57)*r*0.9,cy+Math.sin(sa-1.57)*r*0.9);ctx.stroke();
   ctx.fillStyle='#2a1a12';ctx.beginPath();ctx.arc(cx,cy,2.2,0,6.2832);ctx.fill();
   ctx.fillStyle='#24160f';ctx.fillRect(cx-1.5,cy+r+4,3,320-cy-r);
  }
 }};
}
/* ===== Sfondi: caverna dell'eco ===== */
function caveFar(lw){const par=0.15,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(81);
 x.fillStyle='#4a4b60';x.fillRect(0,0,wid,360);
 for(let px=-40;px<wid;px+=150+r()*80){const w=70+r()*60,top=110+r()*60;
  x.fillStyle='#2c2d3d';x.beginPath();x.moveTo(px,330);x.lineTo(px,top+w*0.5);x.quadraticCurveTo(px,top,px+w/2,top);x.quadraticCurveTo(px+w,top,px+w,top+w*0.5);x.lineTo(px+w,330);x.fill();
  for(let k=1;k<4;k++){const sc2=1-k*0.22,cx=px+w/2,ww=w*sc2,tt=top+(330-top)*(1-sc2)*0.5;x.strokeStyle=`rgba(160,158,210,${0.2-k*0.045})`;x.lineWidth=1.2;
   x.beginPath();x.moveTo(cx-ww/2,330);x.lineTo(cx-ww/2,tt+ww*0.5);x.quadraticCurveTo(cx-ww/2,tt,cx,tt);x.quadraticCurveTo(cx+ww/2,tt,cx+ww/2,tt+ww*0.5);x.lineTo(cx+ww/2,330);x.stroke()}}
 x.fillStyle='#3a3b4e';x.fillRect(0,0,wid,64);for(let px=0;px<wid;px+=6+r()*14){const h=10+r()*50;x.beginPath();x.moveTo(px,62);x.lineTo(px+3+r()*4,62+h);x.lineTo(px+8,62);x.fill()}
 x.globalCompositeOperation='source-atop';const hz=x.createLinearGradient(0,60,0,330);hz.addColorStop(0,'rgba(120,120,160,0)');hz.addColorStop(1,'rgba(120,120,160,0.3)');x.fillStyle=hz;x.fillRect(0,0,wid,360);x.globalCompositeOperation='source-over';
 return{par,cv:L.cv,w:wid,h:360}}
function caveMid(lw){const par=0.42,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(83);
 for(let px=0;px<wid;px+=70+r()*110){const w=12+r()*20;x.fillStyle='#1d1e2b';x.fillRect(px,60,w,270);x.beginPath();x.moveTo(px-6,330);x.quadraticCurveTo(px+w/2,280,px+w+6,330);x.fill();
  x.fillStyle='rgba(180,170,240,0.22)';for(let k=0;k<3;k++)x.fillRect(px+r()*w,120+r()*150,1.2,4+r()*8);
  if(r()<0.4){x.strokeStyle='#1d1e2b';x.lineWidth=1;x.beginPath();x.moveTo(px+w+20,60);x.lineTo(px+w+20,110+r()*60);x.stroke()}}
 return{par,cv:L.cv,w:wid,h:360}}
/* ===== Sfondi: gabbie ===== */
function cageFar(lw){const par=0.12,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(91);
 for(let px=40;px<wid;px+=200+r()*80){const R=70+r()*50,cx=px,base=330,hh=R*1.9;x.strokeStyle='#3c4a41';x.lineWidth=2.2;
  for(let i=-6;i<=6;i++){const bx=cx+i*R/6;x.beginPath();x.moveTo(bx,base);x.lineTo(bx,base-hh*0.55);x.quadraticCurveTo(bx,base-hh,cx,base-hh-6);x.stroke()}
  for(let k=1;k<4;k++){x.beginPath();x.ellipse(cx,base-hh*0.18*k,R,5,0,0,6.3);x.stroke()}
  x.lineWidth=3;x.beginPath();x.moveTo(cx,base-hh-6);x.lineTo(cx,0);x.stroke();x.beginPath();x.arc(cx,base-hh-14,6,0,6.3);x.stroke()}
 x.globalCompositeOperation='source-atop';const hz=x.createLinearGradient(0,40,0,330);hz.addColorStop(0,'rgba(140,160,145,0)');hz.addColorStop(1,'rgba(140,160,145,0.35)');x.fillStyle=hz;x.fillRect(0,0,wid,360);x.globalCompositeOperation='source-over';
 return{par,cv:L.cv,w:wid,h:360}}
// il mostro passa dietro le inferriate, lontano nel buio (una volta sola, verso la fine del capitolo)
function cageGlimpse(){return{par:0.3,draw(g,ly){
 const P=g.P;if(!g.glimpse&&g.state==='play'&&P.x>131*T){g.glimpse={t0:g.time,x0:g.camX*ly.par+W/sc*0.95};Snd.tone(66,40,0.22,2.4,'sawtooth');g.T=Math.min(99,g.T+14)}
 const gl=g.glimpse;g.glimpseS=null;if(!gl)return;const a=g.time-gl.t0;if(a>7)return;
 const vis=sstep(0,1.2,a)*(1-sstep(5.5,7,a));
 const m=gl.m||(gl.m={state:'chase',gy:312,rise:1,t:0,fixFace:-1});m.x=g.camX*ly.par+W/sc*0.95-a*30;m.wp=a*2.2*0.9;m.alpha=vis*0.9;
 drawMonster(ctx,g,m);g.glimpseS={m,tr:ctx.getTransform?ctx.getTransform():null}}}}
function cageMid(lw){const par=0.4,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(93);x.fillStyle='#1d2621';
 for(let px=0;px<wid;px+=9){const top=200+Math.sin(px*0.01)*16;x.fillRect(px,top,2.2,130);x.beginPath();x.moveTo(px-2,top);x.lineTo(px+1.1,top-8);x.lineTo(px+4.2,top);x.fill()}
 x.fillRect(0,236,wid,3);x.fillRect(0,300,wid,4);
 for(let px=30;px<wid;px+=40+r()*60){x.beginPath();x.arc(px,250+r()*40,6+r()*10,0,6.3);x.fill()}
 return{par,cv:L.cv,w:wid,h:360}}
/* ===== Sfondi: mare di notte e faro ===== */
function seaFar(lw){const par=0.08,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(97);
 const sg=x.createLinearGradient(0,0,0,230);sg.addColorStop(0,'#2f434d');sg.addColorStop(1,'#59707a');x.fillStyle=sg;x.fillRect(0,0,wid,230);
 for(let i=0;i<40;i++){x.fillStyle='rgba(30,44,52,0.45)';x.beginPath();x.ellipse(r()*wid,40+r()*110,60+r()*90,10+r()*14,0,0,6.3);x.fill()}
 x.fillStyle='#24343c';for(let px=-50;px<wid;px+=260+r()*200){const w=120+r()*140,h=30+r()*50;x.beginPath();x.moveTo(px,232);x.quadraticCurveTo(px+w*0.3,232-h,px+w*0.5,232-h*0.8);x.quadraticCurveTo(px+w*0.8,232-h*1.1,px+w,232);x.fill()}
 const wg=x.createLinearGradient(0,230,0,360);wg.addColorStop(0,'#2c4049');wg.addColorStop(1,'#0e1a1f');x.fillStyle=wg;x.fillRect(0,230,wid,130);
 x.fillStyle='rgba(190,215,220,0.12)';for(let i=0;i<300;i++)x.fillRect(r()*wid,236+r()*110,6+r()*20,0.8);
 return{par,cv:L.cv,w:wid,h:360}}
function seaDyn(){return{par:0.1,draw(g,ly){
 const x0=g.camX*ly.par-200,x1=x0+W/sc+400,t=g.time;
 for(let i=Math.floor(x0/700);i*700<x1;i++){const lx=i*700+300,ty=150;ctx.fillStyle='#1b272d';ctx.beginPath();ctx.moveTo(lx-7,232);ctx.lineTo(lx-4,ty);ctx.lineTo(lx+4,ty);ctx.lineTo(lx+7,232);ctx.fill();ctx.fillRect(lx-6,ty-8,12,8);
  const a=t*0.7+i,dir=Math.cos(a),len=260;ctx.save();ctx.globalCompositeOperation='lighter';const bg=ctx.createLinearGradient(lx,0,lx+dir*len,0);bg.addColorStop(0,'rgba(255,240,200,0.35)');bg.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=bg;
  ctx.beginPath();ctx.moveTo(lx,ty-4);ctx.lineTo(lx+dir*len,ty-4-28*Math.abs(dir));ctx.lineTo(lx+dir*len,ty-4+28*Math.abs(dir));ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,240,200,0.9)';ctx.beginPath();ctx.arc(lx,ty-4,2.5,0,6.2832);ctx.fill();ctx.restore()}
 ctx.strokeStyle='rgba(200,225,230,0.18)';ctx.lineWidth=1;for(let k=0;k<6;k++){const y=244+k*14;ctx.beginPath();for(let x=x0;x<x1;x+=12)ctx.lineTo(x,y+Math.sin(x*0.03+t*(0.8+k*0.2)+k)*2);ctx.stroke()}}}}
function seaMid(lw){const par=0.38,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(99);x.fillStyle='#132027';
 for(let px=0;px<wid;px+=80+r()*140){if(r()<0.5){const w=40+r()*60,h=30+r()*60;x.beginPath();x.moveTo(px,330);x.lineTo(px+w*0.2,330-h);x.lineTo(px+w*0.5,330-h*0.7);x.lineTo(px+w*0.7,330-h*1.1);x.lineTo(px+w,330);x.fill()}
  else{for(let k=0;k<4;k++)x.fillRect(px+k*14,250+r()*30,3,90);x.fillRect(px-4,252,60,3)}}
 return{par,cv:L.cv,w:wid,h:360}}
/* ===== Sfondi: alba ===== */
function dawnSky(){return{par:0,draw(g,ly){
 const p=clamp((g.P.x)/(g.L.w*T),0,1),vw=W/sc,sx=vw*0.7,sy=Math.max(118,280-200*p-60*(g.endGlow||0));
 ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(sx,sy,0,sx,sy,260);gl.addColorStop(0,`rgba(255,210,150,${(0.25+0.35*p)*(1-0.9*(g.endGlow||0))})`);gl.addColorStop(1,'rgba(255,190,130,0)');ctx.fillStyle=gl;ctx.fillRect(sx-260,sy-260,520,520);
 ctx.restore();ctx.fillStyle=`rgba(255,${Math.round(214+20*p)},${Math.round(160+30*p)},${0.75+0.25*p})`;ctx.beginPath();ctx.arc(sx,sy,18,0,6.2832);ctx.fill();
 if(g.endGlow){ctx.save();ctx.globalCompositeOperation='lighter';const sg=ctx.createRadialGradient(sx,sy,10,sx,sy,90);sg.addColorStop(0,`rgba(255,220,160,${0.55*g.endGlow})`);sg.addColorStop(1,'rgba(255,200,140,0)');ctx.fillStyle=sg;ctx.fillRect(sx-90,sy-90,180,180);ctx.restore()}
 ctx.strokeStyle='rgba(40,30,28,0.5)';ctx.lineWidth=1;for(let i=0;i<5;i++){const bx=((g.time*12+i*90)%(vw+100))-50,by=110+i*13+Math.sin(g.time+i)*6;ctx.beginPath();ctx.moveTo(bx-4,by-2);ctx.quadraticCurveTo(bx-2,by-4,bx,by);ctx.quadraticCurveTo(bx+2,by-4,bx+4,by-2);ctx.stroke()}}}}
function dawnHills(lw){const par=0.15,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x;
 [['#93b27e',200,0.006,22],['#73a062',236,0.011,18],['#4f7f47',270,0.017,14]].forEach(([c,b,f,a],k)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,360);for(let px=0;px<=wid;px+=8)x.lineTo(px,b+Math.sin(px*f+k)*a+Math.sin(px*f*2.7)*a*0.4);x.lineTo(wid,360);x.fill()});
 return{par,cv:L.cv,w:wid,h:360}}
function dawnMid(lw){const par=0.42,wid=Math.ceil(lw*par+1900),L=layerCanvas(wid),x=L.x,r=rng(101);x.fillStyle='#2f4f2d';
 for(let px=0;px<wid;px+=60+r()*120){const h=50+r()*60;x.fillRect(px,320-h,4,h);for(let k=0;k<5;k++){x.beginPath();x.arc(px+2+(r()-.5)*30,320-h-r()*30,12+r()*14,0,6.3);x.fill()}}
 for(let px=0;px<wid;px+=3){const h=4+r()*10;x.fillRect(px,300-h,1,h+30)}
 x.fillStyle='rgba(230,190,150,0.5)';for(let i=0;i<wid/12;i++){x.beginPath();x.arc(r()*wid,292+r()*8,1.3,0,6.3);x.fill()}
 return{par,cv:L.cv,w:wid,h:360}}
/* ===== Effetto dipinto =====
   Tre trame generate una volta sola: pennellate (terreno), carta/tela (tutto lo schermo),
   e una "velatura" per gli sfondi (macchie di colore, pennellate leggere, sfocatura). */
const PAINT={};
function paintTex(){
 if(PAINT.ok)return PAINT;const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};const r=rng(4242);
 // pennellate: tratti corti e curvi, chiari e scuri, in direzioni simili (come un pennello piatto)
 const st=mk(256,256),x=st.getContext('2d');
 for(let i=0;i<900;i++){const px=r()*256,py=r()*256,len=8+r()*22,a=-0.35+r()*0.7+(r()<0.25?1.4:0),w=1.2+r()*3.2,light=r()<0.5;
  x.strokeStyle=light?`rgba(255,248,235,${0.09+r()*0.18})`:`rgba(0,0,0,${0.12+r()*0.22})`;x.lineWidth=w;x.lineCap='round';
  for(const ox of[0,256,-256])for(const oy of[0,256,-256]){x.beginPath();x.moveTo(px+ox,py+oy);x.quadraticCurveTo(px+ox+Math.cos(a)*len*0.5,py+oy+Math.sin(a)*len*0.5+(r()-.5)*4,px+ox+Math.cos(a)*len,py+oy+Math.sin(a)*len);x.stroke()}}
 PAINT.strokes=st;
 // carta e tela: fibre, trama incrociata e qualche macchia
 const pp=mk(512,512),y=pp.getContext('2d');y.fillStyle='rgb(128,128,128)';y.fillRect(0,0,512,512);
 try{const d=y.getImageData(0,0,512,512);for(let i=0;i<d.data.length;i+=4){const px=(i/4)%512,py=Math.floor(i/4/512),weave=(Math.sin(px*1.3)+Math.sin(py*1.3))*5,v=128+(r()-.5)*38+weave;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}y.putImageData(d,0,0)}catch(e){}
 for(let i=0;i<260;i++){const px=r()*512,py=r()*512,len=10+r()*40,a=r()*6.28;y.strokeStyle=r()<0.5?'rgba(255,255,255,0.18)':'rgba(0,0,0,0.16)';y.lineWidth=0.6;y.beginPath();y.moveTo(px,py);y.quadraticCurveTo(px+Math.cos(a+0.6)*len*0.5,py+Math.sin(a+0.6)*len*0.5,px+Math.cos(a)*len,py+Math.sin(a)*len);y.stroke()}
 for(let i=0;i<26;i++){const px=r()*512,py=r()*512,rr=30+r()*90,gg=y.createRadialGradient(px,py,0,px,py,rr),c=r()<0.5?'255,255,255':'0,0,0';gg.addColorStop(0,`rgba(${c},0.12)`);gg.addColorStop(1,`rgba(${c},0)`);y.fillStyle=gg;y.fillRect(px-rr,py-rr,rr*2,rr*2)}
 PAINT.paper=pp;PAINT.ok=true;return PAINT}
// velatura degli sfondi: macchie di colore e pennellate solo dove c'è già colore, poi una sfocatura morbida
function paintify(cv,seed){
 if(!cv||!cv.getContext)return cv;const P=paintTex(),x=cv.getContext('2d'),r=rng(seed||7),w=cv.width,h=cv.height;
 x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';
 for(let i=0;i<w/90;i++){const px=r()*w,py=r()*h,rr=40+r()*160,gg=x.createRadialGradient(px,py,0,px,py,rr),c=r()<0.5?'255,240,220':'0,0,0';
  gg.addColorStop(0,`rgba(${c},${0.08+r()*0.1})`);gg.addColorStop(1,`rgba(${c},0)`);x.fillStyle=gg;x.fillRect(px-rr,py-rr,rr*2,rr*2)}
 x.globalAlpha=0.55;x.fillStyle=x.createPattern(P.strokes,'repeat');x.fillRect(0,0,w,h);x.restore();
 try{const b=document.createElement('canvas');b.width=w;b.height=h;const bx=b.getContext('2d');bx.filter='blur(1.1px)';bx.drawImage(cv,0,0);if(bx.filter&&bx.filter!=='none')return b}catch(e){}
 return cv}

/* ===== Stile Limbo: bianco e nero, nebbia, sagome nere in primo piano ===== */
// trasforma uno sfondo colorato in una sagoma grigia avvolta dalla nebbia (più è lontano, più è chiaro)
function limboLayer(cv,par){
 try{const w=cv.width,h=cv.height,x=cv.getContext('2d'),d=x.getImageData(0,0,w,h),a=d.data;
  const fog=clamp(0.82-par*0.95,0.18,0.78),fg=150,dark=0.55*(1-fog);
  for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const L=0.3*a[i]+0.59*a[i+1]+0.11*a[i+2],v=fg*fog+L*dark;a[i]=v;a[i+1]=v;a[i+2]=v*0.97}
  x.putImageData(d,0,0);
  const c=document.createElement('canvas');c.width=w;c.height=h;const y=c.getContext('2d');if('filter' in y)y.filter='blur('+(fog*3).toFixed(1)+'px)';y.drawImage(cv,0,0);return c;
 }catch(e){}
 return cv;
}
// cielo: foschia chiara al centro, buio in alto e in basso
function limboSky(g){
 const th=g.def.theme,hx=th.top.replace('#',''),lum=(0.3*parseInt(hx.slice(0,2),16)+0.59*parseInt(hx.slice(2,4),16)+0.11*parseInt(hx.slice(4,6),16))/150,b=clamp(lum,0.55,1.25)*0.86;
 const s=v=>{const c=Math.round(clamp(v*b,0,255));return`rgb(${c},${c},${Math.round(c*0.97)})`};
 const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,s(38));gr.addColorStop(0.45,s(112));gr.addColorStop(0.7,s(128));gr.addColorStop(1,s(46));return gr;
}
// toglie il colore: amt 1 = bianco e nero pieno
function desat(amt){if(amt<=0.01)return;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='saturation';ctx.globalAlpha=amt;ctx.fillStyle='#808080';ctx.fillRect(0,0,W,H);ctx.restore()}
// i codici colore di leve, pedane, porte e piattaforme restano leggibili
function drawAccents(g){
 for(const l of g.levers)if(l.col){ctx.fillStyle=l.col;ctx.globalAlpha=0.7;ctx.fillRect(l.x-3,l.y-3.6,6,1.6)}
 for(const p of g.plates)if(p.col){ctx.globalAlpha=p.on?0.85:0.35;ctx.fillStyle=p.col;ctx.fillRect(p.x+2,p.y+0.6,p.w-4,1.3)}
 for(const d of g.doors)if(d.col){const h=d.h*T*(1-d.open);if(h<1)continue;ctx.globalAlpha=0.65;ctx.fillStyle=d.col;ctx.fillRect(d.x*T+1,d.y*T+h-2.4,d.w*T-2,1.3)}
 for(const l of g.lifts)if(l.col&&!l.boat){ctx.globalAlpha=0.5;ctx.fillStyle=l.col;ctx.fillRect(l.x+2,l.y+1,l.w-4,1.2)}
 ctx.globalAlpha=1;
}
// raggi di luce che filtrano dall'alto
function limboRays(g,amt){
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='screen';
 for(let i=0;i<3;i++){const h=hash(g.def.id*17+i),cx=((h*1.6-g.camX*sc*0.0006*(1+i)/sc*sc)%1.3+1.3)%1.3*W-W*0.15,sw=W*(0.06+0.05*hash(i+g.def.id)),a=amt*(0.05+0.03*Math.sin(g.time*0.4+i*2));
  const gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(235,235,228,${a})`);gr.addColorStop(1,'rgba(235,235,228,0)');ctx.fillStyle=gr;
  ctx.beginPath();ctx.moveTo(cx,0);ctx.lineTo(cx+sw,0);ctx.lineTo(cx+sw*2.6+W*0.12,H);ctx.lineTo(cx+W*0.12,H);ctx.closePath();ctx.fill()}
 ctx.restore();
}
function makePar(kind,lw){
 if(kind==='cave')return[caveFar(lw),caveMid(lw)];
 if(kind==='cage')return[cageFar(lw),cageGlimpse(),cageMid(lw)];
 if(kind==='sea')return[seaFar(lw),seaDyn(),seaMid(lw)];
 if(kind==='dawn')return[dawnSky(),dawnHills(lw),dawnMid(lw)];
 if(kind==='rooms')return[roomWall(lw),roomFurn(lw)];
 if(kind==='station')return[roomWall(lw),stationFar(lw)];
 if(kind==='clocks')return[clockTowers(lw),gearLayer(lw),clockFaces()];
 if(kind==='city')return cityLayers(lw);
 if(kind==='hall')return[hallLayer(lw),crowdLayer(lw,0.3,0.62,22,26,'far',5,0.2),crowdLayer(lw,0.55,0.95,50,70,'mid',9,0.12),crowdLayer(lw,0.82,1.35,150,190,'near',13,0.05)];
 return[];
}
function drawHumanTo(c,it,ly,g){
 const s=it.s,far=ly.mode==='far',near=ly.mode==='near',t=g.time,k=g.k;
 const dx=(g.P.x+6)-it.x-g.camX*(1-ly.par),dir=dx>0?1:-1,prox=clamp(1-Math.abs(dx)/420,0,1);
 const sway=Math.sin(t*0.5+it.sd*20)*0.7*s,col=near?'#080706':'#0c0a09';
 const nk=(far?4:4+it.neck*5)*s,shY=-62*s;
 c.save();c.translate(it.x+sway,302);c.fillStyle=col;c.strokeStyle=col;c.lineCap='round';
 c.fillRect(-6.5*s,-38*s,5*s,38*s);c.fillRect(1.5*s,-38*s,5*s,38*s);
 c.beginPath();c.moveTo(-10.5*s,-24*s);c.lineTo(-9*s,shY+3*s);c.quadraticCurveTo(-8.4*s,shY-0.6*s,-2.6*s,shY-0.8*s);c.lineTo(2.6*s,shY-0.8*s);c.quadraticCurveTo(8.4*s,shY-0.6*s,9*s,shY+3*s);c.lineTo(10.5*s,-24*s);c.closePath();c.fill();
 const al=(30+8*prox)*s;c.lineWidth=3.2*s;
 for(const sd of[-1,1]){
  const hx=sd*10.5*s+Math.sin(t*0.6+it.sd*9+sd)*1.5*s;
  c.lineWidth=3.2*s;c.beginPath();c.moveTo(sd*8*s,shY+2*s);c.quadraticCurveTo(sd*13.5*s,shY+al*0.5,hx,shY+al);c.stroke();
  if(!far){c.lineWidth=0.9*s;for(let f=0;f<4;f++){c.beginPath();c.moveTo(hx,shY+al);c.lineTo(hx+(f-1.5)*1.4*s,shY+al+(5+(f%2)*1.6)*s);c.stroke()}}
 }
 const tilt=clamp(dir*(0.1+0.3*prox),-0.45,0.45)+Math.sin(t*0.4+it.sd*13)*0.05;
 // collo affusolato che si piega un poco; la testa ruota attorno alla sua cima (un unico tracciato, niente sovrapposizioni)
 c.save();c.translate(0,shY);c.rotate(tilt*0.35);
 c.beginPath();c.moveTo(-2.6*s,0.4*s);c.quadraticCurveTo(-1.7*s,-nk*0.45,-1.9*s,-nk-1.4*s);c.lineTo(1.9*s,-nk-1.4*s);c.quadraticCurveTo(1.7*s,-nk*0.45,2.6*s,0.4*s);c.closePath();
 c.translate(0,-nk);c.rotate(tilt*0.65);c.translate(0,-6*s);
 c.moveTo(5.4*s,0);c.ellipse(0,0,5.4*s,7.2*s,0,0,6.3);c.fillStyle=col;c.fill();
 if(far){
  c.fillStyle='rgba(240,235,220,0.55)';c.fillRect(-2.6*s+dir*0.5*s,-1.6*s,1.3*s,1.2*s);c.fillRect(1.3*s+dir*0.5*s,-1.6*s,1.3*s,1.2*s);
 }else{
  const fa=near?0.82:0.58,fg=c.createRadialGradient(dir*1.2*s,-1.5*s,0.5*s,0,0,7.5*s);
  fg.addColorStop(0,'rgba(224,218,202,'+fa+')');fg.addColorStop(1,'rgba(116,108,96,'+fa*0.55+')');
  c.fillStyle=fg;c.beginPath();c.ellipse(0,0.4*s,4.5*s,6.4*s,0,0,6.3);c.fill();
  const ex=dir*0.9*s*(0.5+prox);
  for(const sd of[-1,1]){
   c.fillStyle='#050404';c.beginPath();c.ellipse(sd*2.1*s+ex*0.5,-1.4*s,1.5*s*(1+0.25*k),2.5*s,0,0,6.3);c.fill();
   c.fillStyle=k>0.6?'rgba(255,170,150,0.95)':'rgba(255,250,235,0.95)';c.beginPath();c.arc(sd*2.1*s+ex,-1.1*s,0.55*s+0.25*s*k,0,6.3);c.fill();
  }
  c.strokeStyle='#0a0808';c.lineWidth=0.75*s;c.beginPath();
  if(it.m===0){c.moveTo(-2*s,3.8*s);c.lineTo(2*s,3.8*s)}
  else if(it.m===1){c.arc(0,1.4*s,3.9*s,0.22,Math.PI-0.22)}
  else if(it.m===2){c.ellipse(0,4.2*s,1.2*s,2*s,0,0,6.3);c.fillStyle='#050404';c.fill()}
  else{c.moveTo(-3*s,3.8*s);c.lineTo(3*s,3.8*s);for(let i=-2;i<=2;i++){c.moveTo(i*1.2*s,2.8*s);c.lineTo(i*1.2*s,4.9*s)}}
  c.stroke();
  c.fillStyle=col;
  if(it.hair){c.beginPath();c.arc(0,-1*s,5.9*s,Math.PI,0);c.lineTo(5.9*s,16*s);c.lineTo(4.2*s,16*s);c.lineTo(4.4*s,-1*s);c.lineTo(-4.4*s,-1*s);c.lineTo(-4.2*s,16*s);c.lineTo(-5.9*s,16*s);c.closePath();c.fill()}
  else if(it.hat===0){c.beginPath();c.ellipse(0,-5.2*s,8.5*s,1.5*s,0,0,6.3);c.fill();c.beginPath();c.ellipse(0,-7.4*s,4.4*s,3.2*s,0,0,6.3);c.fill()}
  else{c.beginPath();c.arc(0,-1.2*s,5.8*s,Math.PI,0);c.lineTo(5.8*s,-2.6*s);c.lineTo(-5.8*s,-2.6*s);c.fill()}
 }
 c.restore();c.restore();
}
// Ogni persona viene disegnata intera e opaca su un foglio a parte, poi appoggiata con la sua trasparenza:
// così gambe, braccia e collo non si vedono attraverso il corpo.
const HB={cv:null,c:null};
function drawHuman(it,ly,g,alpha){
 const far=ly.mode==='far',a=(alpha==null?1:alpha)*(far?0.6:ly.mode==='near'?1:0.88);if(a<=0.01)return;
 const m=ctx.getTransform(),k=m.a,s=it.s;
 const bw=Math.ceil(56*s*k)+8,bh=Math.ceil(130*s*k)+8,sx=k*it.x+m.e,sy=k*302+m.f,bx=Math.floor(sx-bw/2),by=Math.floor(sy-bh+6);
 if(!HB.cv){HB.cv=document.createElement('canvas');HB.c=HB.cv.getContext('2d')}
 if(HB.cv.width<bw||HB.cv.height<bh){HB.cv.width=Math.max(HB.cv.width,bw);HB.cv.height=Math.max(HB.cv.height,bh)}
 const c=HB.c;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,bw,bh);c.setTransform(k,0,0,k,m.e-bx,m.f-by);
 drawHumanTo(c,it,ly,g);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha*=a;ctx.drawImage(HB.cv,0,0,bw,bh,bx,by,bw,bh);ctx.restore();
}
function drawPar(g,ox,oy){
 for(const ly of g.par){
  ctx.setTransform(sc,0,0,sc,-g.camX*ly.par*sc+ox,-g.camY*sc+oy);
  if(ly.cv){
   ctx.drawImage(ly.cv,0,0,ly.w,ly.h);
   {const cp=Math.min(1,(g.colP||0)*1.1+(g.endGlow||0));if(ly.cv0&&cp>0.01){ctx.globalAlpha=cp;ctx.drawImage(ly.cv0,0,0,ly.w,ly.h);ctx.globalAlpha=1}}
   if(ly.blink)for(const b of ly.blink)if(Math.sin(g.time*2.2+b.x*0.37)>0.55){ctx.fillStyle='rgba(255,90,70,0.85)';ctx.fillRect(b.x-0.8,b.y-1,1.8,1.8)}
  }else if(ly.crowd){
   const x0=g.camX*ly.par-100,x1=x0+W/sc+200;
   for(const it of ly.items)if(it.x>=x0&&it.x<=x1)drawHuman(it,ly,g);
   ctx.setTransform(1,0,0,1,0,0);
   const fg=ctx.createLinearGradient(0,H*0.25,0,H*0.9);fg.addColorStop(0,'rgba(120,108,96,0)');fg.addColorStop(1,'rgba(120,108,96,'+ly.fog+')');
   ctx.fillStyle=fg;ctx.fillRect(0,0,W,H);
  }else if(ly.draw)ly.draw(g,ly);
 }
}

/* ===== Rendering ===== */
const cv=$('c'),ctx=cv.getContext('2d');
let maxDpr=2,W=1,H=1,dpr=1,sc=1,baseSc=1,zoomK=1,bgGrad=null,grain=null,lowFx=false,quality=0;
function resize(){
 dpr=Math.min(maxDpr,window.devicePixelRatio||1);W=cv.width=Math.max(1,Math.floor(innerWidth*dpr));H=cv.height=Math.max(1,Math.floor(innerHeight*dpr));
 baseSc=Math.min(H/VH,W/300);sc=baseSc*zoomK;bgGrad=null;
}
// livelli di qualità: 0 pieno, 1 risoluzione ridotta, 2 niente effetti a schermo intero e audio leggero, 3 risoluzione ancora più bassa.
// Scende da solo se i frame sono lenti (telefoni vecchi); parte già più in basso se il dispositivo dichiara poca memoria. ?q=0..3 lo forza.
function setQuality(q){quality=Math.max(0,Math.min(3,q));maxDpr=[2,1.5,1,0.75][quality];lowFx=quality>=2;Snd.setLite(quality>=2);resize()}
function makeGrain(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),d=x.createImageData(128,128);
 for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);grain=ctx.createPattern(c,'repeat')}
/* ===== Terreni: un materiale diverso per ogni mondo =====
   fill: colore della massa; tex: dettagli dentro ogni blocco; top: bordo calpestabile; under: lato inferiore (soffitti). */
const TERRAIN={
 1:{fill:'#171d21',deep:'#0d1013',  // città: asfalto e cemento
  tex(c,x,y,i,j,h){c.fillStyle='rgba(255,255,255,0.05)';c.fillRect(x,y+T*0.55,T,1);if(h>0.7){c.fillStyle='rgba(0,0,0,0.35)';c.fillRect(x+h*14,y+4,1,T-8)}},
  top(c,x,y,i,h){c.fillStyle='#262e33';c.fillRect(x,y,T,3);c.fillStyle='rgba(200,215,225,0.28)';c.fillRect(x,y,T,0.9);if(i%3===0){c.fillStyle='rgba(0,0,0,0.5)';c.fillRect(x,y,1,3)}
   if(h>0.82){c.fillStyle='#171d21';c.fillRect(x+h*16,y-2,3,2)}},
  under(c,x,y,i,h){c.fillStyle='#1d2327';c.fillRect(x,y-4,T,1.6);if(h>0.6){c.fillStyle='rgba(10,12,14,0.9)';c.fillRect(x+6,y-1,2,4+h*6)}}},
 2:{fill:'#221b15',deep:'#130f0b',  // sala: marmo scuro
  tex(c,x,y,i,j,h){c.strokeStyle='rgba(255,240,220,0.09)';c.lineWidth=0.8;c.beginPath();c.moveTo(x+h*T,y);c.quadraticCurveTo(x+T*0.5,y+T*h,x+T*(1-h),y+T);c.stroke();
   if(hash(i*7+j*3)>0.72){c.fillStyle='rgba(0,0,0,0.22)';c.fillRect(x+hash(i)*T,y,0.8,T)}},
  top(c,x,y,i,h){c.fillStyle='#352c24';c.fillRect(x,y,T,2.2);c.fillStyle='rgba(255,236,210,0.3)';c.fillRect(x,y,T,0.8)},
  under(c,x,y,i,h){c.fillStyle='#2a231d';c.fillRect(x,y-5,T,3);c.fillStyle='rgba(255,236,210,0.12)';c.fillRect(x,y-2,T,0.8)}},
 3:{fill:'#26190f',deep:'#140d08',  // stanze: assi di legno
  tex(c,x,y,i,j,h){c.fillStyle='rgba(0,0,0,0.3)';for(let k=6;k<T;k+=6)c.fillRect(x,y+k,T,0.8);c.fillRect(x+((i+j)%2?6:16),y,0.8,T);
   c.fillStyle='rgba(255,210,160,0.06)';c.fillRect(x,y+2,T,1.4)},
  top(c,x,y,i,h){c.fillStyle='#2d2018';c.fillRect(x,y,T,3);c.fillStyle='rgba(255,215,165,0.2)';c.fillRect(x,y,T,0.8)},
  under(c,x,y,i,h){c.fillStyle='#2a241f';c.fillRect(x,y-5,T,5);c.fillStyle='rgba(255,236,210,0.08)';c.fillRect(x,y-5,T,1)}},
 4:{fill:'#24150f',deep:'#120a07',  // orologi: lastre di metallo
  tex(c,x,y,i,j,h){c.fillStyle='rgba(0,0,0,0.4)';if(j%2===0)c.fillRect(x,y,T,1);if(i%3===0)c.fillRect(x,y,1,T);c.fillStyle='rgba(225,165,120,0.3)';
   if(i%3===0&&j%2===0)for(const[a,b]of[[3,3],[3,T-4]]){c.beginPath();c.arc(x+a,y+b,0.9,0,6.2832);c.fill()}
   if(h>0.8){c.fillStyle='rgba(120,60,30,0.18)';c.beginPath();c.ellipse(x+h*T,y+T*0.6,5,3,0,0,6.2832);c.fill()}},
  top(c,x,y,i,h){c.fillStyle='#4a2f1e';c.fillRect(x,y,T,2.4);c.fillStyle='rgba(255,200,150,0.35)';c.fillRect(x,y,T,0.8)},
  under(c,x,y,i,h){c.fillStyle='#2b1c14';c.fillRect(x,y-3,T,3);if(i%4===0){c.fillStyle='#120b08';c.fillRect(x+10,y-1,3,7)}}},
 5:{fill:'#1a1829',deep:'#0d0c16',  // caverna: roccia
  tex(c,x,y,i,j,h){c.strokeStyle='rgba(185,175,240,0.11)';c.lineWidth=0.7;c.beginPath();c.moveTo(x+h*T,y+2);c.lineTo(x+T*0.5,y+T*0.5);c.lineTo(x+T*(0.2+h*0.6),y+T-2);c.stroke()},
  top(c,x,y,i,h){c.fillStyle='#1a1829';c.beginPath();c.moveTo(x,y);for(let k=0;k<=4;k++)c.lineTo(x+k*T/4,y-1.5-hash(i*5+k)*3.5);c.lineTo(x+T,y+1);c.lineTo(x,y+1);c.fill();
   c.fillStyle='rgba(190,185,240,0.14)';c.fillRect(x,y,T,0.8)},
  under(c,x,y,i,h){c.fillStyle='#1a1829';for(let k=0;k<2;k++){const sx=x+4+k*11+h*3,ln=4+hash(i*3+k)*12;c.beginPath();c.moveTo(sx,y-1);c.lineTo(sx+2.2,y+ln);c.lineTo(sx+4.4,y-1);c.fill()}}},
 6:{fill:'#13211a',deep:'#09110d',  // gabbia: terra e radici
  tex(c,x,y,i,j,h){c.strokeStyle='rgba(150,190,160,0.1)';c.lineWidth=0.9;c.beginPath();c.moveTo(x+h*T,y);c.quadraticCurveTo(x+T*0.3,y+T*0.6,x+T*0.8,y+T);c.stroke()},
  top(c,x,y,i,h){c.fillStyle='#1f2c23';for(let k=0;k<4;k++){c.beginPath();c.arc(x+3+k*6+hash(i+k)*2,y,2.2+hash(i*3+k)*1.6,Math.PI,0);c.fill()}
   c.fillStyle='rgba(170,210,170,0.14)';c.fillRect(x,y-0.5,T,0.8)},
  under(c,x,y,i,h){c.fillStyle='#0b0f0d';if(i%2===0)c.fillRect(x+8,y-1,1.6,8+h*12)}},
 7:{fill:'#0f1e24',deep:'#081114',  // mare: pietra bagnata
  tex(c,x,y,i,j,h){c.fillStyle='rgba(200,225,230,0.1)';for(let k=0;k<3;k++){c.beginPath();c.arc(x+hash(i*7+j+k)*T,y+hash(j*5+i+k)*T,0.9,0,6.2832);c.fill()}
   c.fillStyle='rgba(120,170,180,0.04)';c.fillRect(x,y,T,T*0.3)},
  top(c,x,y,i,h){c.fillStyle='#2b3537';c.fillRect(x,y,T,2.2);c.fillStyle='rgba(210,220,200,0.2)';c.fillRect(x,y,T,0.8);
   if(h>0.55){c.strokeStyle='rgba(30,70,55,0.9)';c.lineWidth=1.2;c.beginPath();c.moveTo(x+8+h*6,y);c.quadraticCurveTo(x+6+h*6,y-5,x+9+h*6,y-9);c.stroke()}},
  under(c,x,y,i,h){c.fillStyle='rgba(10,20,24,0.9)';if(h>0.5)c.fillRect(x+12,y-1,1.2,3+h*8)}},
 8:{fill:'#231a12',deep:'#120d09',  // alba: terra ed erba
  tex(c,x,y,i,j,h){c.fillStyle='rgba(255,220,180,0.07)';c.fillRect(x+h*20,y+hash(j+i*3)*20,1.4,1.4)},
  top(c,x,y,i,h){c.fillStyle='#231a12';for(let b=0;b<7;b++){const hh=2+hash(i*13+b)*6;c.fillRect(x+b*3.5,y-hh,1.3,hh+1)}
   if(h>0.75){c.fillStyle='rgba(240,200,150,0.55)';c.beginPath();c.arc(x+h*20,y-6,1.3,0,6.2832);c.fill()}},
  under(c,x,y,i,h){if(h<0.6)return;c.strokeStyle='rgba(20,15,12,0.9)';c.lineWidth=0.8;c.beginPath();c.moveTo(x+6,y);c.quadraticCurveTo(x+4,y+6,x+8,y+4+h*8);c.stroke()}}
};
// stile Limbo: il terreno è una sagoma quasi nera in ogni mondo
for(const k in TERRAIN){TERRAIN[k].fill='#0b0b0a';TERRAIN[k].deep='#050505'}
/* ===== Terreno organico =====
   La griglia serve solo alle collisioni: qui il terreno si disegna con spigoli arrotondati,
   raccordi negli angoli interni, bordi irregolari, oggetti sparsi e un primo piano scuro. */
function tileShape(L,i,j,R){
 const x=i*T,y=j*T,u=!L.at(i,j-1),d=j<L.h-1&&!L.at(i,j+1),l=!L.at(i-1,j),r=!L.at(i+1,j),e=0.6;
 const tl=u&&l?R:0,tr=u&&r?R:0,br=d&&r?R*0.7:0,bl=d&&l?R*0.7:0;
 ctx.moveTo(x+tl-e,y-e);ctx.lineTo(x+T-tr+e,y-e);if(tr)ctx.quadraticCurveTo(x+T+e,y-e,x+T+e,y+tr);
 ctx.lineTo(x+T+e,y+T-br+e);if(br)ctx.quadraticCurveTo(x+T+e,y+T+e,x+T-br,y+T+e);
 ctx.lineTo(x+bl-e,y+T+e);if(bl)ctx.quadraticCurveTo(x-e,y+T+e,x-e,y+T-bl);
 ctx.lineTo(x-e,y+tl);if(tl)ctx.quadraticCurveTo(x-e,y-e,x+tl,y-e);ctx.closePath();
}
function drawOrganicTiles(g,x0,x1,j0,j1){
 const L=g.L,TS=TERRAIN[g.def.id]||TERRAIN[1],R=10;
 ctx.fillStyle=TS.fill;ctx.beginPath();
 for(let j=j0;j<=j1;j++)for(let i=x0;i<=x1;i++)if(L.at(i,j))tileShape(L,i,j,R);
 // raccordi negli angoli interni (dove un muro incontra il pavimento o il soffitto)
 for(let j=j0;j<=j1;j++)for(let i=x0;i<=x1;i++){if(L.at(i,j))continue;const x=i*T,y=j*T,r=5;
  const S=(a,b)=>!!L.at(a,b);
  if(S(i-1,j)&&S(i,j+1)&&S(i-1,j+1)){ctx.moveTo(x,y+T);ctx.lineTo(x,y+T-r);ctx.arc(x+r,y+T-r,r,Math.PI,Math.PI/2,true);ctx.closePath()}
  if(S(i+1,j)&&S(i,j+1)&&S(i+1,j+1)){ctx.moveTo(x+T,y+T);ctx.lineTo(x+T-r,y+T);ctx.arc(x+T-r,y+T-r,r,Math.PI/2,0,true);ctx.closePath()}
  if(S(i-1,j)&&S(i,j-1)&&S(i-1,j-1)){ctx.moveTo(x,y);ctx.lineTo(x+r,y);ctx.arc(x+r,y+r,r,-Math.PI/2,Math.PI,true);ctx.closePath()}
  if(S(i+1,j)&&S(i,j-1)&&S(i+1,j-1)){ctx.moveTo(x+T,y);ctx.lineTo(x+T,y+r);ctx.arc(x+T-r,y+r,r,0,-Math.PI/2,true);ctx.closePath()}}
 ctx.fill();
 // bordi irregolari: gobbe e sassi sul bordo superiore, scaglie sulle pareti
 ctx.fillStyle=TS.fill;
 for(let i=x0;i<=x1;i++)for(let j=j0;j<=j1;j++){if(!L.at(i,j))continue;const x=i*T,y=j*T;
  if(j>0&&!L.at(i,j-1)){ctx.beginPath();ctx.moveTo(x,y+1);for(let k=0;k<=6;k++){const h=hash(i*37+k*11+j)*1.8;ctx.lineTo(x+k*T/6,y-h)}ctx.lineTo(x+T,y+1);ctx.fill();
   if(hash(i*5+j)>0.7){const px=x+4+hash(i*3+j)*16,pr=1.5+hash(i+j*9)*2;ctx.beginPath();ctx.ellipse(px,y-pr*0.4,pr*1.4,pr,0,Math.PI,0);ctx.fill()}}
  for(const side of[-1,1]){if(L.at(i+side,j))continue;const ex=side<0?x:x+T;ctx.beginPath();ctx.moveTo(ex,y);
   for(let k=1;k<=4;k++){const yy=y+k*T/5,o=hash(i*13+j*7+k+(side>0?40:0))*3.2;ctx.lineTo(ex+side*o,yy)}ctx.lineTo(ex,y+T);ctx.fill()}}
}
// oggetti sparsi: solo decorazione, lontani da leve, porte, piastre e frammenti.
// Contano solo le posizioni di partenza di casse e ascensori (non quelle di adesso), altrimenti i dettagli sparirebbero mentre li sposti.
function propFree(g,i){const X=i*T+12,near=(x,r)=>Math.abs(x-X)<r;
 return!(g.levers.some(l=>near(l.x,40))||g.plates.some(p=>X>p.x-30&&X<p.x+p.w+30)||g.doors.some(d=>near(d.x*T+12,40))||g.lamps.some(l=>near(l.x,20))||g.keys.some(k=>near(k.x,30))||
  g.boxes.some(b=>near(b.ox+11,40))||g.lifts.some(l=>X>Math.min(l.ax,l.bx)-20&&X<Math.max(l.ax,l.bx)+l.w+20)||near(g.exit.x*T,60)||(g.gbal&&near(g.gbal.x,40)))}


// cancello a saracinesca: telaio di pietra con guide laterali, sbarre con borchie, traverse che scivolano verso l'alto, punte in basso,
// catene e una puleggia che gira. Quando si apre il cancello sale e sparisce dentro l'architrave; trema un poco mentre si muove.
function drawGate(c,d,g){
 const x=d.x*T,y=d.y*T,w=d.w*T,H=d.h*T,h=H*(1-d.open),moving=d.open>0.02&&d.open<0.98,jit=moving?Math.sin(g.time*55)*0.5:0,off=d.open*H;
 const D='#050606',LT='rgba(205,210,220,0.16)';c.save();c.lineCap='round';
 // telaio: due montanti con le guide e l'architrave
 c.fillStyle=D;c.fillRect(x-8,y-13,8,H+13);c.fillRect(x+w,y-13,8,H+13);c.fillRect(x-10,y-15,w+20,15);
 c.fillStyle=LT;c.fillRect(x-10,y-15,w+20,1.2);c.fillRect(x-10,y-1,w+20,0.8);c.fillRect(x-7,y,1,H);c.fillRect(x+w+6,y,1,H);
 // pietre dell'architrave
 c.fillStyle='rgba(255,255,255,0.05)';for(let q=x-8;q<x+w+8;q+=9)c.fillRect(q,y-13.5,0.8,12);for(let q=y+8;q<y+H;q+=11){c.fillRect(x-7,q,6,0.7);c.fillRect(x+w+1,q,6,0.7)}
 // guide scure dove scorre il cancello
 c.fillStyle='rgba(0,0,0,0.9)';c.fillRect(x-1.6,y,1.6,H);c.fillRect(x+w,y,1.6,H);
 // puleggia sopra l'architrave, con la catena
 const px=x+w/2,py=y-22,rot=d.open*H/9;c.strokeStyle=D;c.fillStyle=D;c.lineWidth=1.6;
 c.beginPath();c.arc(px,py,5.2,0,6.2832);c.stroke();for(let q=0;q<4;q++){const a=rot+q*Math.PI/2;c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a)*5,py+Math.sin(a)*5);c.stroke()}
 c.fillRect(px-1.2,py-1.2,2.4,2.4);c.fillRect(px-7,y-16.5,14,1.8);
 c.lineWidth=1;for(const sd of[-1,1]){const cx=px+sd*5.2;c.strokeStyle=D;c.beginPath();c.moveTo(cx,py);c.lineTo(cx,y-15);c.stroke();for(let q=py;q<y-16;q+=3){c.beginPath();c.ellipse(cx,q+1,1,1.5,0,0,6.2832);c.stroke()}}
 if(h>=1){
  c.beginPath();c.rect(x-1,y,w+2,h+8);c.clip();
  const top=y-off+jit,bot=top+H; // la griglia intera, spostata verso l'alto
  c.fillStyle=D;
  // sbarre verticali
  for(let i=1.5;i<w;i+=6){c.fillRect(x+i,top,2.8,H);c.fillStyle=LT;c.fillRect(x+i,top,0.8,H);c.fillStyle=D}
  // traverse orizzontali con borchie
  const rails=[0.07,0.52,0.93];
  for(const r of rails){const ry=top+H*r;c.fillStyle=D;c.fillRect(x-1,ry,w+2,3);c.fillStyle=LT;c.fillRect(x-1,ry,w+2,0.8);c.fillStyle='rgba(215,205,185,0.3)';for(let i=1.5;i<w;i+=6)c.fillRect(x+i+0.9,ry+1.1,1,1)}
  // punte in basso
  c.fillStyle=D;for(let i=1.5;i<w;i+=6){c.beginPath();c.moveTo(x+i-0.6,bot);c.lineTo(x+i+1.4,bot+7);c.lineTo(x+i+3.4,bot);c.fill()}
  c.restore();c.save();
  // ombra proiettata sul terreno dalla punta
  if(d.open<0.98){c.fillStyle='rgba(0,0,0,0.35)';c.fillRect(x,y+h+6,w,2)}
  // colore del cancello (stessa chiave delle leve): un nastrino sulla traversa bassa
  if(d.col){c.globalAlpha=0.75;c.fillStyle=d.col;c.fillRect(x+1,y+h-2.4,w-2,1.3);c.globalAlpha=1}
 }
 c.restore();
}
// oggetti di scena per ogni mondo: undici sagome a testa, solo decorazione (nessuna collisione)
const PROPS={
 2:[ // sala: sedie, microfono, faro, treppiede
  (c,F,B,S)=>{F(-5,-6,10,1.6);F(-5,-16,1.6,10);F(-5,-4.4,1.4,4.4);F(3.6,-4.4,1.4,4.4)},
  (c,F,B,S)=>{for(let q=0;q<3;q++){F(-5,-6-q*3,10,1.4)}F(-5,-16,1.6,10);F(-5,-4.4,1.4,4.4);F(3.6,-4.4,1.4,4.4)},
  (c,F,B,S,lt)=>{F(-0.7,-24,1.4,24);F(-5,-1.5,10,1.5);B(()=>c.ellipse(0,-26,2.6,3.4,0,0,6.2832));S(()=>{c.moveTo(0,-23);c.lineTo(5,-20)})},
  (c,F,B,S,lt)=>{B(()=>{c.moveTo(-7,0);c.lineTo(-5,-17);c.lineTo(5,-17);c.lineTo(7,0)});F(-7,-19,14,2.4)},
  (c,F,B,S,lt)=>{S(()=>{c.moveTo(0,-14);c.lineTo(-5,0);c.moveTo(0,-14);c.lineTo(5,0);c.moveTo(0,-14);c.lineTo(0,0)});B(()=>{c.moveTo(-3,-17);c.lineTo(4,-22);c.lineTo(7,-16);c.lineTo(0,-12)})},
  (c,F,B,S,lt)=>{B(()=>c.ellipse(0,0,9,5,0,Math.PI,0));B(()=>c.ellipse(-4,-3,5,6,0,Math.PI,0));c.fillStyle=lt;F(-8,-1,16,0.8)},
  (c,F,B,S,lt)=>{S(()=>{c.moveTo(0,-13);c.lineTo(-6,0);c.moveTo(0,-13);c.lineTo(6,0);c.moveTo(0,-13);c.lineTo(1,0)});F(-5,-20,10,7);c.fillStyle=lt;F(-5,-20,10,0.8)},
  (c,F,B,S)=>{F(-12,-7,24,1.6);for(const q of[-11,-1,9])F(q,-5.4,1.6,5.4)},
  (c,F,B,S,lt)=>{F(-4,-6,8,6);for(let q=0;q<5;q++){B(()=>{c.moveTo(0,-6);c.quadraticCurveTo(-8+q*4,-13-q%2*3,-9+q*4.5,-19+q%2*3);c.lineTo(-7.6+q*4.5,-19+q%2*3);c.quadraticCurveTo(-6+q*4,-12,0.6,-6)})}},
  (c,F,B,S,lt)=>{F(-6,-1.6,10,1.6);F(-4,-3.2,10,1.6);c.fillStyle=lt;F(-4,-3.2,10,0.6);c.fillStyle='#050606';F(6,-8,5,8)},
  (c,F,B,S,lt)=>{B(()=>{c.moveTo(-3,0);c.lineTo(-3,-6);c.lineTo(7,-12);c.lineTo(7,6)});F(-6,-8,3,8)}],
 3:[ // stazione: valigie, carrello, orologio, orario, ombrello
  (c,F,B,S,lt)=>{F(-8,-10,16,10);S(()=>{c.moveTo(-3,-10);c.lineTo(-3,-13);c.lineTo(3,-13);c.lineTo(3,-10)});c.fillStyle=lt;F(-8,-7,16,0.8)},
  (c,F,B,S,lt)=>{F(-9,-8,18,8);F(-6,-14,12,6);S(()=>{c.moveTo(-2,-14);c.lineTo(-2,-16);c.lineTo(2,-16);c.lineTo(2,-14)})},
  (c,F,B,S)=>{F(-9,-9,18,1.4);S(()=>{c.moveTo(-9,-9);c.lineTo(-11,-18);c.moveTo(-9,-9);c.lineTo(-8,-1)});B(()=>c.arc(-8,-2,2,0,6.2832));B(()=>c.arc(7,-2,2,0,6.2832));F(-7,-16,12,7)},
  (c,F,B,S)=>{F(-11,-8,22,1.8);F(-11,-15,1.6,7);F(-11,-15,22,1.4);F(-9.5,-6,1.6,6);F(8,-6,1.6,6)},
  (c,F,B,S,lt)=>{F(-0.8,-30,1.6,30);B(()=>c.arc(0,-35,6,0,6.2832));c.strokeStyle=lt;c.lineWidth=0.8;S(()=>{c.moveTo(0,-35);c.lineTo(0,-39);c.moveTo(0,-35);c.lineTo(3.2,-33)});c.strokeStyle='#050606'},
  (c,F,B,S,lt)=>{F(-0.8,-26,1.6,26);F(-8,-34,16,10);c.fillStyle=lt;for(let q=0;q<3;q++)F(-6,-32+q*3,9,0.8)},
  (c,F,B,S)=>{S(()=>{c.moveTo(0,0);c.lineTo(0,-16)});B(()=>{c.moveTo(-8,-16);c.quadraticCurveTo(0,-26,8,-16);c.quadraticCurveTo(4,-18,0,-16);c.quadraticCurveTo(-4,-18,-8,-16)})},
  (c,F,B,S,lt)=>{F(-4.5,-11,9,11);F(-5.5,-13,11,2);c.fillStyle=lt;F(-2.6,-9,0.8,7);F(0.6,-9,0.8,7);c.fillStyle='#050606'},
  (c,F,B,S)=>{B(()=>c.ellipse(0,-6,7,2.2,0,0,6.2832));B(()=>c.ellipse(0,-8,3.6,3,0,Math.PI,0));F(-1,-6,2,6);F(-4,-1,8,1)},
  (c,F,B,S,lt)=>{F(-3,-5,6,5);F(3,-4,1.6,1.6);c.fillStyle=lt;F(-3,-5,6,0.8);c.fillStyle='#050606';B(()=>c.ellipse(9,-0.6,5,1.6,0,0,6.2832))},
  (c,F,B,S)=>{B(()=>c.ellipse(0,-4,10,4,0,0,6.2832));B(()=>c.ellipse(-8,-4,2,4,0,0,6.2832));B(()=>c.ellipse(8,-4,2,4,0,0,6.2832))}],
 4:[ // officina del tempo: ingranaggi, orologi, clessidra
  (c,F,B,S,lt,dk,t)=>{c.save();c.translate(0,-8);c.rotate(t*0.25);gearPath(c,0,0,7,10);c.fill();c.restore()},
  (c,F,B,S,lt,dk,t)=>{c.save();c.translate(-5,-6);gearPath(c,0,0,5.5,8);c.fill();c.restore();c.save();c.translate(6,-9);gearPath(c,0,0,4,6);c.fill();c.restore()},
  (c,F,B,S,lt)=>{F(-5,-1.5,10,1.5);F(-5,-17,10,1.5);B(()=>{c.moveTo(-4,-15.5);c.lineTo(4,-15.5);c.lineTo(0.8,-8.5);c.lineTo(4,-3);c.lineTo(-4,-3);c.lineTo(-0.8,-8.5)});c.fillStyle=lt;B(()=>{c.moveTo(-1.6,-4);c.lineTo(1.6,-4);c.lineTo(0,-7)});c.fillStyle='#050606'},
  (c,F,B,S,lt,dk,t)=>{F(-6,-34,12,34);c.fillStyle=lt;B(()=>c.arc(0,-28,3.8,0,6.2832));c.fillStyle='#050606';S(()=>{c.moveTo(0,-24);c.lineTo(Math.sin(t*3)*3,-12)});B(()=>c.arc(Math.sin(t*3)*3,-11,2,0,6.2832))},
  (c,F,B,S)=>{F(-12,-9,24,4);F(-5,-14,3,5);F(-12,-9,3,9);F(9,-9,3,9);B(()=>c.arc(-3.5,-15,3,0,6.2832))},
  (c,F,B,S)=>{for(let q=0;q<4;q++)F(-7+q*0.5,-3.2-q*3.4,14-q,3)},
  (c,F,B,S,lt)=>{B(()=>c.arc(0,-8,7,0,6.2832));F(-4,-17,8,2);B(()=>c.arc(-6,-14,2.6,0,6.2832));B(()=>c.arc(6,-14,2.6,0,6.2832));c.fillStyle=lt;B(()=>c.arc(0,-8,5,0,6.2832));c.fillStyle='#050606';S(()=>{c.moveTo(0,-8);c.lineTo(0,-12);c.moveTo(0,-8);c.lineTo(3,-8)})},
  (c,F,B,S)=>{S(()=>{c.moveTo(-6,0);for(let q=0;q<6;q++)c.lineTo(q%2?-6:6,-q*3-2)})},
  (c,F,B,S)=>{F(-1,-20,2,20);F(-6,-1.5,12,1.5);S(()=>{c.moveTo(0,-19);c.lineTo(7,-24)});B(()=>c.arc(8,-25,2.4,0,6.2832))},
  (c,F,B,S,lt)=>{F(-5,-12,10,12);c.fillStyle=lt;F(-5,-9,10,0.8);F(-5,-4,10,0.8);c.fillStyle='#050606'},
  (c,F,B,S)=>{B(()=>c.arc(0,-10,5,0,6.2832));S(()=>{c.moveTo(0,-15);c.lineTo(0,-19);c.quadraticCurveTo(8,-22,10,-10);c.quadraticCurveTo(10,-2,4,0)})}],
 5:[ // caverna: rocce, stalagmiti, cristalli, funghi
  (c,F,B,S)=>{B(()=>{c.moveTo(-9,0);c.lineTo(-6,-8);c.lineTo(0,-11);c.lineTo(6,-7);c.lineTo(9,0)})},
  (c,F,B,S)=>{B(()=>{c.moveTo(-4,0);c.lineTo(0,-22);c.lineTo(4,0)});B(()=>{c.moveTo(4,0);c.lineTo(8,-11);c.lineTo(11,0)})},
  (c,F,B,S,lt)=>{B(()=>{c.moveTo(-6,0);c.lineTo(-4,-14);c.lineTo(-1,0)});B(()=>{c.moveTo(-1,0);c.lineTo(3,-19);c.lineTo(6,0)});B(()=>{c.moveTo(5,0);c.lineTo(8,-10);c.lineTo(10,0)});c.fillStyle='rgba(190,180,250,0.4)';B(()=>{c.moveTo(3,-19);c.lineTo(4.4,-9);c.lineTo(3,-3)})},
  (c,F,B,S)=>{for(const[x,r]of[[-5,4],[1,5.5],[7,3.5]]){F(x-0.8,-r*1.6,1.6,r*1.6);B(()=>c.ellipse(x,-r*1.6,r,r*0.6,0,Math.PI,0))}},
  (c,F,B,S)=>{B(()=>c.ellipse(0,-2,8,3,0,0,6.2832));B(()=>c.ellipse(0,-6,6,3,0,0,6.2832));B(()=>c.ellipse(0.5,-10,4,2.6,0,0,6.2832))},
  (c,F,B,S,lt,dk,t)=>{c.fillStyle='rgba(180,190,240,0.18)';B(()=>c.ellipse(0,0.5,11,1.8,0,0,6.2832));c.strokeStyle='rgba(200,210,255,0.3)';c.lineWidth=0.7;S(()=>c.ellipse(0,0.5,4+(t*3%5),0.8+(t*3%5)*0.15,0,0,6.2832))},
  (c,F,B,S)=>{S(()=>{c.moveTo(0,0);c.quadraticCurveTo(-2,-8,4,-13);c.moveTo(0,0);c.quadraticCurveTo(5,-6,2,-12);c.moveTo(0,0);c.quadraticCurveTo(-6,-5,-8,-10)})},
  (c,F,B,S)=>{B(()=>{c.moveTo(-5,0);c.lineTo(-7,-12);c.lineTo(-2,-9);c.lineTo(1,-18);c.lineTo(4,-9);c.lineTo(8,-13);c.lineTo(6,0)})},
  (c,F,B,S)=>{B(()=>c.ellipse(0,0,13,9,0,Math.PI,0))},
  (c,F,B,S)=>{for(const[x,r]of[[-6,1.8],[-2,1.3],[3,2.2],[7,1.2],[0,1]]){B(()=>c.ellipse(x,-r*0.5,r*1.4,r,0,Math.PI,0))}},
  (c,F,B,S,lt)=>{F(-1,-12,2,12);F(-5,-1,10,1);c.fillStyle='rgba(190,180,250,0.5)';B(()=>c.arc(0,-14,2.4,0,6.2832))}],
 6:[ // gabbia: gabbie, catene, sbarre, trespoli
  (c,F,B,S)=>{B(()=>c.ellipse(0,-9,7,9,0,Math.PI,0));F(-7,-1.6,14,1.6);S(()=>{for(let q=-5;q<=5;q+=2.5){c.moveTo(q,-1.6);c.lineTo(q*0.9,-17)}});S(()=>c.arc(0,-19,2,Math.PI,0))},
  (c,F,B,S)=>{F(-7,-1.6,14,1.6);S(()=>{c.moveTo(-6,-1.6);c.lineTo(-6,-14);for(let q=-3.5;q<=5;q+=3.5){c.moveTo(q,-1.6);c.lineTo(q,-14)}c.moveTo(-6,-14);c.lineTo(7,-14)})},
  (c,F,B,S)=>{S(()=>{c.moveTo(-9,-1);for(let q=0;q<9;q++)c.lineTo(-9+q*2.2,q%2?-1:-4);})},
  (c,F,B,S)=>{B(()=>{c.moveTo(-5,0);c.quadraticCurveTo(-8,-8,-4,-11);c.lineTo(4,-11);c.quadraticCurveTo(8,-8,5,0)});F(-5.5,-13,11,2)},
  (c,F,B,S)=>{for(const[x,h]of[[-6,14],[-2,9],[2,16],[6,11]]){F(x-0.7,-h,1.4,h)}F(-7,-1,14,1)},
  (c,F,B,S)=>{F(-0.7,-16,1.4,16);F(-6,-16,12,1.2);B(()=>{c.moveTo(4,-14);c.quadraticCurveTo(10,-20,6,-12);c.closePath()})},
  (c,F,B,S)=>{S(()=>{for(let q=-1;q<=1;q++){c.moveTo(q*4,0);c.quadraticCurveTo(q*4-3,-7,q*4+2,-12)}})},
  (c,F,B,S)=>{B(()=>c.ellipse(0,-2,6,2.2,0,0,6.2832));B(()=>c.ellipse(0,-3.4,4.6,1.4,0,0,6.2832))},
  (c,F,B,S)=>{F(-4,-8,8,1.6);F(-3,-6.4,1.4,6.4);F(1.6,-6.4,1.4,6.4)},
  (c,F,B,S)=>{F(-0.7,-30,1.4,30);S(()=>{c.moveTo(0,-30);c.lineTo(8,-30);c.lineTo(8,-26)});B(()=>c.ellipse(8,-19,4.4,6,0,0,6.2832))},
  (c,F,B,S)=>{B(()=>c.ellipse(-4,-1.2,3.4,1.2,0,0,6.2832));B(()=>c.ellipse(3,-1,2.8,1,0.3,0,6.2832));B(()=>c.ellipse(8,-0.8,1.6,0.8,0,0,6.2832))}],
 7:[ // mare: ancora, boa, barile, legni, reti
  (c,F,B,S)=>{F(-0.8,-18,1.6,18);S(()=>{c.arc(0,-19.5,2,0,6.2832);c.moveTo(-7,-6);c.quadraticCurveTo(0,4,7,-6)});F(-4,-14,8,1.4)},
  (c,F,B,S,lt)=>{B(()=>c.arc(0,-8,7,0,6.2832));F(-1,-18,2,6);c.fillStyle=lt;F(-7,-9,14,1.8);c.fillStyle='#050606'},
  (c,F,B,S,lt)=>{B(()=>{c.moveTo(-5,0);c.quadraticCurveTo(-7,-7,-5,-14);c.lineTo(5,-14);c.quadraticCurveTo(7,-7,5,0)});c.fillStyle=lt;F(-6,-10,12,0.8);F(-6,-4,12,0.8);c.fillStyle='#050606'},
  (c,F,B,S)=>{B(()=>{c.moveTo(-12,0);c.lineTo(-10,-3);c.lineTo(-2,-4);c.lineTo(0,-8);c.lineTo(3,-4);c.lineTo(11,-3);c.lineTo(12,0)});S(()=>{c.moveTo(0,-7);c.lineTo(-3,-12)})},
  (c,F,B,S)=>{for(let q=0;q<3;q++){c.beginPath();c.ellipse(0,-2-q*2.4,7-q,2.2,0,0,6.2832);c.stroke()}},
  (c,F,B,S)=>{F(-8,-7,16,7);S(()=>{c.moveTo(-8,-7);c.lineTo(8,0);c.moveTo(8,-7);c.lineTo(-8,0)});F(-9,-13,5,6)},
  (c,F,B,S,lt)=>{c.fillStyle=lt;B(()=>c.ellipse(-4,-1.4,3,1.6,0,Math.PI,0));B(()=>c.ellipse(3,-1,2.2,1.4,0.2,Math.PI,0));c.fillStyle='#050606';B(()=>c.ellipse(7,-0.8,1.6,0.8,0,Math.PI,0))},
  (c,F,B,S)=>{F(-9,-18,1.6,18);F(7,-18,1.6,18);S(()=>{c.moveTo(-8,-17);c.quadraticCurveTo(0,-8,8,-17);c.moveTo(-8,-12);c.quadraticCurveTo(0,-4,8,-12)})},
  (c,F,B,S)=>{B(()=>{c.moveTo(-14,-6);c.quadraticCurveTo(0,6,14,-6);c.lineTo(11,-9);c.lineTo(-11,-9)});F(-1,-20,1.4,12)},
  (c,F,B,S,lt,dk,t)=>{c.strokeStyle='rgba(30,70,55,0.95)';c.lineWidth=1.3;for(let q=0;q<3;q++)S(()=>{c.moveTo(q*3-3,0);c.quadraticCurveTo(q*3-6+Math.sin(t+q)*2,-8,q*3-3,-16)})},
  (c,F,B,S,lt)=>{B(()=>c.ellipse(0,-4,2.8,4,0,0,6.2832));F(-1,-10,2,4);c.fillStyle=lt;F(-1.6,-5,1,5);c.fillStyle='#050606'},
  (c,F,B,S)=>{F(-9,-3,18,3);F(-1,-12,2,9);S(()=>{c.moveTo(1,-12);c.lineTo(8,-8)})}],
 8:[ // alba: fiori, cespugli, staccionata, cartello, ceppo
  (c,F,B,S,lt,dk,t)=>{for(const[x,h]of[[-5,10],[0,14],[5,9]]){S(()=>{c.moveTo(x,0);c.quadraticCurveTo(x+Math.sin(t*1.2+x)*1.5,-h/2,x,-h)});c.fillStyle=lt;B(()=>c.arc(x,-h-1,2.1,0,6.2832));c.fillStyle='#050606'}},
  (c,F,B,S)=>{B(()=>c.ellipse(0,-4,9,5,0,Math.PI,0));B(()=>c.ellipse(-6,-3,5,3.5,0,Math.PI,0));B(()=>c.ellipse(6,-3,5,3.5,0,Math.PI,0))},
  (c,F,B,S)=>{B(()=>{c.moveTo(-8,0);c.quadraticCurveTo(-8,-9,0,-9);c.quadraticCurveTo(8,-9,8,0)})},
  (c,F,B,S)=>{F(-12,-9,1.8,9);F(-3,-9,1.8,9);F(6,-9,1.8,9);F(-13,-7,24,1.4);F(-13,-3.5,24,1.4)},
  (c,F,B,S,lt)=>{F(-0.8,-24,1.6,24);B(()=>{c.moveTo(-9,-22);c.lineTo(5,-22);c.lineTo(9,-19);c.lineTo(5,-16);c.lineTo(-9,-16)})},
  (c,F,B,S,lt)=>{B(()=>{c.moveTo(-6,0);c.lineTo(-5,-8);c.lineTo(5,-8);c.lineTo(6,0)});c.fillStyle=lt;B(()=>c.ellipse(0,-8,5,1.4,0,0,6.2832));c.fillStyle='#050606'},
  (c,F,B,S,lt,dk,t)=>{S(()=>{for(let q=-3;q<=3;q++){c.moveTo(q*1.5,0);c.quadraticCurveTo(q*1.5+Math.sin(t*1.3+q)*1.2,-6,q*2.2+Math.sin(t*1.3+q)*2,-11-Math.abs(q))}})},
  (c,F,B,S,lt)=>{for(const[x,r]of[[-4,3],[3,4]]){F(x-0.7,-r*1.5,1.4,r*1.5);B(()=>c.ellipse(x,-r*1.5,r,r*0.55,0,Math.PI,0))}c.fillStyle=lt;B(()=>c.arc(-4,-4.4,0.8,0,6.2832))},
  (c,F,B,S)=>{F(-0.9,-14,1.8,14);F(-5,-24,10,7);S(()=>{c.moveTo(-5,-24);c.lineTo(0,-28);c.lineTo(5,-24)})},
  (c,F,B,S,lt)=>{F(-0.7,-12,1.4,12);c.fillStyle=lt;B(()=>c.ellipse(0,-14,3,4,0,0,6.2832));c.fillStyle='#050606';B(()=>c.ellipse(-3,-8,3,1.6,-0.5,0,6.2832));B(()=>c.ellipse(3.5,-6,3,1.6,0.5,0,6.2832))},
  (c,F,B,S)=>{for(const[x,r]of[[-4,3.2],[2,2.6],[-0.6,2]]){B(()=>c.ellipse(x,-r*0.4,r*1.5,r,0,Math.PI,0))}}]
};

// oggetti di scena per ogni mondo: sagome scure, con qualche tocco di luce. Solo decorazione.
function drawWorldProp(c,id,x,y,i,j,dark,lite,TS,t,fk){
 c.save();c.translate(x,y);const sc1=1.3;c.scale(sc1,sc1);c.lineWidth=1.3;c.lineCap='round';c.lineJoin='round';c.fillStyle=dark;c.strokeStyle=dark;
 const lt='rgba(200,205,215,0.2)',hv=hash(i*7+j*3+id),R=(a,b,w,h)=>c.fillRect(a,b,w,h),E=(a,b,rx,ry,s,e)=>{c.beginPath();c.ellipse(a,b,rx,ry,0,s||0,e==null?6.2832:e);c.fill()},L=(...pt)=>{c.beginPath();c.moveTo(pt[0],pt[1]);for(let q=2;q<pt.length;q+=2)c.lineTo(pt[q],pt[q+1]);c.stroke()};
 const P=(...pt)=>{c.beginPath();c.moveTo(pt[0],pt[1]);for(let q=2;q<pt.length;q+=2)c.lineTo(pt[q],pt[q+1]);c.closePath();c.fill()};
 const n={2:11,3:11,4:10,5:9,6:10,7:11,8:11}[id]||8,k=fk!=null?fk:Math.floor(hv*n);
 if({2:[4,8,10],3:[7,8,9,10],4:[1,4,7],5:[2,4,5,8],6:[3,6,7],7:[2,7],8:[1,4,5,6,10]}[id].includes(k))c.scale(1.5,1.5);
 if(id===2){ // sala degli sguardi: sedie, microfoni, riflettori, transenne
  if(k===0){R(-5,-9,10,1.6);R(-5,-9,1.4,9);R(3.6,-9,1.4,9);R(-5,-18,1.4,9);R(-5,-18,10,1.4)}                                    // sedia
  else if(k===1){for(let q=0;q<3;q++){R(-5,-9-q*3,10,1.5)}R(-5,-9,1.4,9);R(3.6,-9,1.4,9);R(-5,-18,1.4,9)}                       // sedie impilate
  else if(k===2){L(0,0,0,-24);L(-3,0,0,-5,3,0);E(0,-26,2.4,3.4);c.strokeStyle=lt;L(-1.5,-27,1.5,-27);c.strokeStyle=dark}      // asta con microfono
  else if(k===3){L(0,-8,-6,0);L(0,-8,6,0);L(0,-8,0,0);P(-4,-9,4,-9,6,-18,-6,-18);E(0,-9,4,1.2)}                                  // riflettore su treppiede
  else if(k===4){R(-4,-6,8,6);E(-3,-10,2.6,3);E(2,-11,3,4);E(0,-14,2.6,3.4)}                                                    // vaso con pianta
  else if(k===5){L(-9,-12,9,-12);R(-9.6,-14,2,14);R(7.6,-14,2,14);c.strokeStyle='rgba(120,30,30,0.55)';c.lineWidth=2;L(-8,-11,8,-11);c.strokeStyle=dark}  // transenna con cordone
  else if(k===6){P(-7,0,-5,-12,5,-12,7,0);c.fillStyle=lt;E(0,-6,2.2,2.2);c.fillStyle=dark}                                       // monitor da palco
  else if(k===7){L(0,0,0,-26);L(0,-26,-6,-22);L(0,-26,6,-22);L(0,-18,-5,-15);L(0,-18,5,-15);E(0,-27,1.4,1.4)}                    // appendiabiti
  else if(k===8){E(0,-5,6,5,Math.PI,0);R(-6,-5,12,5);R(-0.8,-12,1.6,7)}                                                         // sgabello
  else if(k===9){R(-6,-8,12,8);P(-6,-8,6,-8,3,-14,-3,-14);c.fillStyle=lt;R(-6,-8,12,0.9);c.fillStyle=dark}                      // cassa con tessuto
  else{c.fillStyle='rgba(180,190,200,0.12)';E(0,0.5,10,1.6);c.fillStyle=dark;R(-3,-7,1.6,7);R(2,-10,1.6,10)}                    // ombre e aste
 }
 else if(id===3){ // stazione: valigie, carrello, panchina, cartelli
  if(k===0){R(-8,-9,16,9);R(-6,-12,12,3);c.fillStyle=lt;R(-8,-9,16,0.9);c.fillStyle=dark;L(-2,-12,-2,-14,2,-14,2,-12)}          // valigia
  else if(k===1){R(-9,-8,13,8);R(-5,-14,12,6);R(-2,-19,8,5);c.fillStyle=lt;R(-9,-8,13,0.9);c.fillStyle=dark}                   // pila di valigie
  else if(k===2){R(-9,-7,18,1.6);L(-9,-7,-9,-20);L(-9,-20,-12,-20);E(-5,-2,2.4,2.4);E(6,-2,2.4,2.4);L(-9,-7,9,-7)}                // carrello bagagli
  else if(k===3){R(-9,-8,18,1.8);R(-8,-6,1.6,6);R(6.4,-6,1.6,6);R(-9,-14,1.6,6);R(-9,-14,18,1.4)}                               // panchina
  else if(k===4){R(-0.8,-32,1.6,32);R(-8,-32,16,9);c.fillStyle=lt;R(-6,-30,12,0.8);R(-6,-27,9,0.8);c.fillStyle=dark}            // tabellone
  else if(k===5){R(-0.8,-30,1.6,30);E(0,-34,6,6);c.strokeStyle=lt;L(0,-34,0,-37.5);L(0,-34,2.6,-34);c.strokeStyle=dark}          // orologio su palo
  else if(k===6){L(0,-18,0,-4);c.beginPath();c.arc(0,-18,8,Math.PI,0);c.fill();L(0,-4,2,-2,4,-3)}                                // ombrello
  else if(k===7){R(-4,-6,8,6);c.fillStyle=lt;R(-4,-6,8,0.9);c.fillStyle=dark;E(0,-8,2,1.2);R(4,-5,2.4,3)}                        // tazza su cassetta
  else if(k===8){R(-6,-12,12,12);R(-7,-14,14,2.4);c.fillStyle=lt;R(-3,-10,1,8);R(0,-10,1,8);R(3,-10,1,8);c.fillStyle=dark}       // cestino
  else if(k===9){R(-3,-12,6,12);E(0,-12,3,2.4,Math.PI,0);c.fillStyle='rgba(220,200,150,0.35)';R(-3,-1,6,1);c.fillStyle=dark}    // paletto
  else{R(-5,-8,10,8);R(-3,-12,6,4);L(-3,-12,-3,-15,3,-15,3,-12)}                                                                // borsone
 }
 else if(id===4){ // officina del tempo: ingranaggi, orologi, clessidre
  if(k===0){c.save();c.translate(-2,-6);gearPath(c,0,0,5.5,8);c.fill();c.restore();c.save();c.translate(8,-4);gearPath(c,0,0,3.4,6);c.fill();c.restore()}   // ingranaggi
  else if(k===1){R(-5,-9,10,9);c.fillStyle=lt;E(0,-5,3,3);c.fillStyle=dark;L(0,-5,0,-7);L(0,-5,2,-5)}                          // orologio a cassa
  else if(k===2){R(-5,-2,10,2);R(-5,-18,10,2);P(-4,-16,4,-16,0.8,-9,0.8,-8,4,-2,-4,-2,-0.8,-8,-0.8,-9);c.fillStyle='rgba(220,190,120,0.35)';P(-1.5,-3,1.5,-3,0,-6);c.fillStyle=dark}  // clessidra
  else if(k===3){L(0,0,0,-22);E(0,-24,6,6);c.strokeStyle=lt;L(0,-24,0,-28);L(0,-24,3,-23);c.strokeStyle=dark}                 // orologio su palo
  else if(k===4){c.lineWidth=1.2;for(let q=0;q<5;q++)E(q*2.4-5,-4,1.6,3.6,0,6.2832,true),c.stroke()}                           // molle
  else if(k===5){L(-6,0,-6,-10);L(6,0,6,-10);L(-6,-10,6,-10);L(0,-10,0,-20);E(0,-22,3,3);c.strokeStyle=lt;L(-6,-10,6,-10);c.strokeStyle=dark}  // cavalletto
  else if(k===6){R(-8,-6,16,6);E(-5,-2,2.6,2.6);E(5,-2,2.6,2.6);c.save();c.translate(0,-9);gearPath(c,0,0,4,7);c.fill();c.restore()}  // carretto con ingranaggio
  else if(k===7){L(-5,0,4,-14);E(5,-15,3,3);c.fillStyle='rgba(0,0,0,0)';L(5,-12,5,-18)}                                        // chiave inglese
  else if(k===8){R(-1,-18,2,18);R(-7,-18,14,3);R(-5,-24,10,6);c.fillStyle=lt;R(-5,-24,10,0.8);c.fillStyle=dark}                // leva a muro
  else{c.save();c.translate(0,-9);gearPath(c,0,0,8,10);c.fill();c.fillStyle='rgba(180,170,150,0.16)';E(0,0,2.6,2.6);c.restore()}  // grande ruota
 }
 else if(id===5){ // eco: caverna
  if(k===0){P(-5,0,-1,-22,2,-8,5,-17,8,0)}                                                                                      // stalagmite alta
  else if(k===1){P(-9,0,-6,-9,-3,-3,0,-13,4,-4,7,-8,10,0)}                                                                      // ammasso di punte
  else if(k===2){E(0,0,10,6,Math.PI,0);E(-9,0,5,3,Math.PI,0);c.fillStyle=lt;R(-4,-5,6,0.8);c.fillStyle=dark}                   // massi
  else if(k===3){c.fillStyle='rgba(185,175,245,0.55)';P(-3,0,-1,-14,1,0);P(1,0,4,-18,6,0);P(-6,0,-5,-8,-3,0);c.fillStyle=dark}  // cristalli
  else if(k===4){R(-0.8,-8,1.6,8);E(0,-8,5,2.6,Math.PI,0);R(5,-5,1,5);E(5.5,-5,2.6,1.4,Math.PI,0);c.fillStyle='rgba(190,180,250,0.4)';E(-2,-9,1,0.6);c.fillStyle=dark}  // funghi
  else if(k===5){E(0,0,7,3,Math.PI,0);E(0,-4,5,2.6,Math.PI,0);E(0,-8,3,2,Math.PI,0)}                                            // cumulo di sassi
  else if(k===6){P(-6,0,-3,-12,0,0);P(0,0,3,-17,6,0)}                                                                           // due punte
  else if(k===7){L(0,0,0,-14);L(0,-14,-5,-19);L(0,-9,5,-14);L(0,-6,-4,-9)}                                                      // radice secca
  else{c.fillStyle='rgba(180,190,230,0.12)';E(0,0.5,9,1.6);c.fillStyle=dark;E(-4,0,3,2,Math.PI,0);E(4,0,4,2.6,Math.PI,0)}      // pozza
 }
 else if(id===6){ // gabbie
  const cage=(w,h)=>{c.lineWidth=1;c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h+w);c.arc(0,-h+w,w,Math.PI,0);c.lineTo(w,0);c.stroke();for(let q=-w+w/2.5;q<w;q+=w/2.5){c.beginPath();c.moveTo(q,0);c.lineTo(q,-h+w-Math.sqrt(Math.max(0,w*w-q*q)));c.stroke()}c.beginPath();c.moveTo(-w,-4);c.lineTo(w,-4);c.stroke();E(0,-h-1.5,1.4,1.4)};
  if(k===0)cage(7,22);
  else if(k===1)cage(5,14);
  else if(k===2){cage(6,16);L(-6,-8,6,-8);c.save();c.translate(11,0);cage(4.5,11);c.restore()}
  else if(k===3){c.fillStyle='rgba(200,200,200,0.28)';for(let q=0;q<6;q++){E(-6+q*2.4,-1-(q%2),1.2,0.5)}c.fillStyle=dark;E(0,0,10,1.2)}   // piume
  else if(k===4){L(-8,0,-8,-16);L(8,0,8,-16);L(-8,-16,8,-16);L(-8,-9,8,-9);L(-4,-16,-4,-9);L(0,-16,0,-9);L(4,-16,4,-9)}          // pezzo di sbarre
  else if(k===5){c.lineWidth=1.2;L(-4,-18,-4,-6);for(let q=0;q<5;q++)E(-4,-6+q*0,0,0);for(let q=0;q<6;q++){c.beginPath();c.ellipse(-4+(q%2)*1.2,-17+q*2.2,1.3,0.9,0,0,6.2832);c.stroke()}E(0,-1,3.4,3.4)} // catena con palla
  else if(k===6){E(0,-3,5,3,0,0,Math.PI);c.fillStyle=lt;R(-4,-4.5,8,0.8);c.fillStyle=dark}                                     // ciotola
  else if(k===7){P(-6,0,-7,-8,-2,-12,3,-12,7,-8,6,0);c.fillStyle=lt;R(-2,-11,4,0.8);c.fillStyle=dark}                           // sacco di semi
  else if(k===8){L(-8,-14,8,-14);L(-8,-14,-8,0);L(8,-14,8,0);L(0,-14,0,-3);E(0,-3,2,1.6)}                                       // trespolo
  else{cage(8,30)}
 }
 else if(id===7){ // mare: ancore, barili, boe, reti
  if(k===0){L(0,-18,0,-3);L(-5,-14,5,-14);c.beginPath();c.arc(0,-8,7,0.3,Math.PI-0.3);c.stroke();E(0,-20,2,2,0,6.2832);c.stroke()}  // ancora
  else if(k===1){R(-5,-12,10,12);c.fillStyle=lt;R(-5,-9,10,0.8);R(-5,-4,10,0.8);c.fillStyle=dark}                               // barile
  else if(k===2){c.lineWidth=1.6;for(let q=0;q<3;q++){c.beginPath();c.ellipse(0,-2-q*2,7-q,2,0,0,6.2832);c.stroke()}}            // cima arrotolata
  else if(k===3){E(0,-9,6,6);c.fillStyle='rgba(190,70,60,0.5)';R(-6,-10,12,2.6);c.fillStyle=dark;L(0,-15,0,-24);E(0,-25,1.6,1.6)}  // boa
  else if(k===4){R(-8,-8,16,8);c.fillStyle=lt;R(-8,-8,16,0.8);R(-8,-4,16,0.6);c.fillStyle=dark;E(2,-9,3,1.2);E(-3,-10,2.4,1)}  // cassa del pesce
  else if(k===5){R(-1.2,-24,2.4,24);E(0,-25,2.6,1.6);c.lineWidth=1;L(-1.2,-20,6,-12,2,-4)}                                     // palo d'attracco con cima
  else if(k===6){c.lineWidth=2;L(-9,-3,-3,-8,2,-4,8,-9);L(-3,-8,-6,-12);L(2,-4,3,-9)}                                           // legno portato dal mare
  else if(k===7){c.fillStyle='rgba(215,225,225,0.35)';E(-3,-1,2.4,1.6,Math.PI,0);E(1,-1,2,1.4,Math.PI,0);E(4,-1,2.6,1.8,Math.PI,0);c.fillStyle=dark}  // conchiglie
  else if(k===8){c.beginPath();c.moveTo(-11,-5);c.quadraticCurveTo(0,4,11,-5);c.lineTo(8,-8);c.lineTo(-8,-8);c.closePath();c.fill();L(0,-8,0,-22);P(0,-22,0,-9,8,-9)}   // barca con vela
  else if(k===9){c.beginPath();c.arc(0,-8,6,0,6.2832);c.arc(0,-8,2.6,0,6.2832,true);c.fill('evenodd');c.fillStyle='rgba(215,220,220,0.3)';R(-6,-9,3,2);R(3,-9,3,2);c.fillStyle=dark}  // salvagente
  else{c.strokeStyle='rgba(30,70,55,0.95)';c.lineWidth=1.2;for(let q=0;q<4;q++){c.beginPath();c.moveTo(q*3-5,0);c.quadraticCurveTo(q*3-8+Math.sin(t+q)*2,-8,q*3-5,-14);c.stroke()}}  // alghe
 }
 else{ // alba: fiori, erba, cartelli, ceppi
  if(k===0){c.lineWidth=1;for(let q=0;q<7;q++){const a=-Math.PI/2+(q-3)*0.22+Math.sin(t*1.3+i+q)*0.06;L(0,0,Math.cos(a)*(11+hash(q+i)*5),Math.sin(a)*(11+hash(q+i)*5))}}
  else if(k===1){L(0,0,0,-14);E(0,-15,3.2,3.2);c.fillStyle='rgba(245,205,150,0.55)';E(0,-15,1.2,1.2);c.fillStyle=dark;L(0,-6,-3,-9);L(0,-9,3,-12)}   // fiore
  else if(k===2){R(-0.8,-24,1.6,24);P(-7,-24,7,-24,9,-19,7,-14,-7,-14);c.fillStyle=lt;R(-5,-21,9,0.8);c.fillStyle=dark}           // cartello di legno
  else if(k===3){R(-9,-6,18,6);E(-9,-3,2,3);E(9,-3,2,3);c.fillStyle=lt;E(9,-3,1.2,2);c.fillStyle=dark}                           // tronco abbattuto
  else if(k===4){E(0,-4,8,4,Math.PI,0);E(-8,0,4,2.6,Math.PI,0)}                                                                  // cespuglio
  else if(k===5){R(-1,-5,2,5);E(0,-5,4.4,2.4,Math.PI,0);R(5,-3,1,3);E(5.5,-3,2.6,1.4,Math.PI,0)}                                  // funghi
  else if(k===6){E(0,0,6,3.4,Math.PI,0);E(0,-4,4,2.6,Math.PI,0);E(0,-7.5,2.2,1.8,Math.PI,0)}                                      // cumulo di sassi
  else if(k===7){for(let q=0;q<4;q++){L(-9+q*6,0,-9+q*6,-12);}L(-9,-8,9,-8);L(-9,-3,9,-3)}                                       // staccionata
  else if(k===8){R(-0.8,-22,1.6,22);R(-5,-30,10,8);E(0,-30,5,2.6,Math.PI,0);c.fillStyle='rgba(0,0,0,0.9)';E(0,-26,1.6,1.6);c.fillStyle=dark}  // casetta per uccelli
  else if(k===9){R(-9,-8,18,1.8);R(-8,-6,1.6,6);R(6.4,-6,1.6,6);R(-9,-14,1.6,6);R(-9,-14,18,1.4)}                                // panchina
  else{L(0,0,0,-16);for(let q=0;q<4;q++){E(Math.sin(q*1.7)*4,-8-q*2.6,2.4,1.1)}c.fillStyle='rgba(250,215,160,0.5)';E(5,-12,1.2,1.2);c.fillStyle=dark}  // pianta con fiorellini
 }
 c.restore()
}
function drawProp1(c,x,y,k,sc1,dark){
 c.save();c.translate(x,y);c.scale(sc1,sc1);c.fillStyle=dark;c.strokeStyle=dark;c.lineCap='round';
 c.lineWidth=1.4;
   const lt='rgba(190,200,210,0.22)';
   if(k===0){c.beginPath();c.moveTo(-8,0);c.lineTo(-5,-4);c.lineTo(-1,-3);c.lineTo(2,-7);c.lineTo(6,-3);c.lineTo(9,0);c.fill()}                 // macerie
   else if(k===1){c.fillRect(-5,-12,10,12);c.fillStyle=lt;c.fillRect(-5,-12,10,1);c.fillRect(-5,-7,10,0.8);c.fillStyle=dark}                   // bidone
   else if(k===2){c.beginPath();c.moveTo(-5,0);c.lineTo(-1.5,-13);c.lineTo(1.5,-13);c.lineTo(5,0);c.fill();c.fillRect(-7,-1.5,14,1.5);c.fillStyle=lt;c.fillRect(-2.6,-8,5.2,1.2);c.fillStyle=dark} // cono
   else if(k===3){c.fillRect(-5,-11,10,11);c.fillRect(-6,-13,12,2.2);c.fillStyle=lt;c.fillRect(-3,-9,1,8);c.fillRect(0,-9,1,8);c.fillRect(3,-9,1,8);c.fillStyle=dark}  // cestino
   else if(k===4){c.fillRect(-0.8,-30,1.6,30);c.fillRect(-7,-30,14,8);c.fillStyle=lt;c.fillRect(-5.5,-28.5,11,0.8);c.fillStyle=dark}             // cartello
   else if(k===5){c.beginPath();c.arc(-8,-5,5,0,6.2832);c.stroke();c.beginPath();c.arc(8,-5,5,0,6.2832);c.stroke();c.beginPath();c.moveTo(-8,-5);c.lineTo(-2,-12);c.lineTo(5,-12);c.lineTo(8,-5);c.moveTo(-2,-12);c.lineTo(1,-5);c.lineTo(-8,-5);c.moveTo(5,-12);c.lineTo(6,-15);c.lineTo(9,-15);c.stroke()} // bici
   else if(k===6){c.fillRect(-0.9,-26,1.8,26);c.beginPath();c.moveTo(-3,-26);c.lineTo(-3,-32);c.lineTo(6,-37);c.lineTo(6,-21);c.lineTo(-3,-26);c.fill();c.strokeStyle=lt;c.lineWidth=0.8;for(let r=0;r<3;r++){c.beginPath();c.arc(6,-29,4+r*3.5,-0.9,0.9);c.stroke()}c.strokeStyle=dark} // megafono sul palo
   else if(k===7){c.fillRect(-8,-8,10,8);c.fillRect(1,-15,9,15);c.fillStyle=lt;c.fillRect(-8,-8,10,0.9);c.fillRect(1,-15,9,0.9);c.fillStyle=dark}  // casse impilate
   else if(k===8){c.fillRect(-9,-8,18,1.8);c.fillRect(-8,-6,1.6,6);c.fillRect(6.4,-6,1.6,6);c.fillRect(-9,-14,1.6,6);c.fillRect(-9,-14,18,1.4)}   // panchina
   else if(k===9){c.beginPath();c.ellipse(0,-14,4,3.4,0,Math.PI,0);c.fill();c.fillRect(-3.6,-14,7.2,13);c.fillRect(-5.5,-2,11,2);c.fillRect(-6.5,-10,3,2);c.fillRect(3.5,-10,3,2)}  // idrante
   else{c.fillStyle='rgba(160,180,195,0.14)';c.beginPath();c.ellipse(0,0.5,11,1.8,0,0,6.2832);c.fill();c.fillStyle=dark;c.fillRect(-6,-6,2,6);c.fillRect(2,-9,2,9);c.fillRect(-7,-6,10,1.4)}  // pozzanghera e transenna
   c.restore()
}

// Gli oggetti di scena stanno in piccole scene con un senso (una fermata, un cantiere, un banco di lavoro...), non sparsi a caso.
// Ogni scena è una lista [tipo di oggetto, spostamento in pixel]. Compaiono solo dove il terreno è piano e libero.
const VIGN={
 1:[[[4,-16],[8,4],[3,26]],                       // fermata: cartello, panchina, cestino
    [[10,-18],[2,2],[2,16],[0,32]],               // cantiere: transenna, coni, macerie
    [[6,-14],[7,6],[6,28]],                       // palco improvvisato: megafoni e casse
    [[9,-10],[3,10],[5,32]],                      // angolo: idrante, cestino, bici
    [[1,-8],[1,10],[7,28]]],                      // retro di un negozio: bidoni e casse
 2:[[[2,0],[8,18],[6,-18]],                       // palco: microfono, sgabello, monitor
    [[0,-16],[0,2],[0,20]],                       // platea: tre sedie in fila
    [[5,-16],[7,6],[4,28]],                       // ingresso: transenna, appendiabiti, vaso
    [[3,-12],[9,8],[1,28]]],                      // regia: riflettore, cassa, sedie impilate
 3:[[[3,-8],[8,16],[6,32]],                       // sala d'attesa: panchina, cestino, ombrello
    [[4,-10],[5,16]],                             // tabellone e orologio
    [[2,-12],[1,10],[0,28]],                      // bagagli: carrello e valigie
    [[9,-14],[7,4],[10,26]]],                     // bar: paletto, tazza, borsone
 4:[[[5,-8],[7,12],[4,28]],                       // banco di lavoro: cavalletto, chiave, molle
    [[6,-12],[0,12]],                             // deposito: carretto e ingranaggi
    [[1,-14],[2,2],[3,22]]],                      // orologeria
 5:[[[0,-10],[1,10],[2,30]],                      // stalagmiti e massi
    [[3,0],[3,14],[4,28]],                        // cristalli e funghi
    [[5,-8],[8,10],[7,30]],                       // pozza con sassi e radice
    [[2,-8],[4,14]]],
 6:[[[1,-14],[6,2],[7,18]],                       // gabbia con ciotola e sacco di semi
    [[0,0],[3,18]],                               // gabbia grande con piume
    [[5,-10],[4,8]],                              // catena e sbarre rotte
    [[8,-8],[2,16]]],                             // trespolo e gabbie
 7:[[[5,-10],[2,4],[1,22]],                       // molo: palo d'ormeggio, cima, barile
    [[4,-8],[4,8],[3,26]],                        // casse del pesce e boa
    [[0,0],[6,20]],                               // ancora e legno
    [[8,0],[7,22]],                               // barca e conchiglie
    [[9,-10],[10,12]]],
 8:[[[2,-14],[1,4],[1,16]],                       // cartello e fiori
    [[3,-8],[5,14]],                              // tronco e funghi
    [[9,-10],[10,16],[8,32]],                     // panchina, pianta, casetta per uccelli
    [[7,0],[4,24]],                               // staccionata e cespuglio
    [[6,-8],[1,8],[0,24]]]                        // sassi, fiore, erba
};
function drawProps(g){
 const L=g.L,id=g.def.id,TS=TERRAIN[id]||TERRAIN[1],dark=mixHex(TS.fill,'#000000',0.35),lite=mixHex(TS.fill,'#d8d0c4',0.12),V=VIGN[id];if(!V)return;
 const B=15,b0=Math.floor((g.camX/T-6)/B),b1=Math.floor(((g.camX+W/sc)/T+6)/B),c=ctx;
 for(let bk=b0;bk<=b1;bk++){
  if(hash(bk*31+id*7)>0.78)continue;                               // ogni tanto uno spazio vuoto
  const v=V[Math.floor(hash(bk*53+id)*V.length)%V.length],ia=bk*B+2+Math.floor(hash(bk*13+id)*(B-5));
  if(ia<2||ia>L.w-3)continue;
  const xs=v.map(q=>q[1]),lo=Math.floor((Math.min(...xs)-14)/T),hi=Math.ceil((Math.max(...xs)+14)/T);
  // trova il pavimento sotto l'ancora
  let j=-1;for(let q=4;q<L.h;q++)if(L.at(ia,q)&&!L.at(ia,q-1)&&!L.at(ia,q-2)){j=q;break}
  if(j<0)continue;let ok=true;
  for(let t=ia+lo;t<=ia+hi&&ok;t++)if(t<1||t>=L.w-1||!L.at(t,j)||L.at(t,j-1)||L.at(t,j-2)||!propFree(g,t))ok=false;
  if(!ok)continue;
  const ax=ia*T+12,y=j*T;
  for(const[k,dx]of v){
   if(id===1)drawProp1(c,ax+dx,y,k,1.3*([0,2,3,10].includes(k)?1.5:1),dark);
   else drawWorldProp(c,id,ax+dx,y,ia,j,dark,lite,TS,g.time,k)}
 }
}
// pareti vestite: qualcosa pende dai bordi e copre gli spigoli dritti
function drawWallDressing(g){
 const L=g.L,id=g.def.id,TS=TERRAIN[id]||TERRAIN[1],x0=Math.max(1,Math.floor(g.camX/T)-1),x1=Math.min(L.w-2,Math.ceil((g.camX+W/sc)/T)+1),dark=mixHex(TS.fill,'#000000',0.45),t=g.time;
 for(let i=x0;i<=x1;i++)for(let j=4;j<L.h;j++){if(!L.at(i,j)||L.at(i,j-1))continue;
  for(const side of[-1,1]){if(L.at(i+side,j)||hash(i*29+j*5+(side>0?3:0))>0.5)continue;
   const ex=side<0?i*T:(i+1)*T,y=j*T,len=14+hash(i*7+j)*26,c=ctx;c.strokeStyle=dark;c.fillStyle=dark;c.lineCap='round';
   if(id===6||id===8){c.lineWidth=1;c.beginPath();c.moveTo(ex,y);for(let k=1;k<=6;k++){const yy=y+k*len/6;c.lineTo(ex+side*(1+Math.sin(k*1.7+i+t*0.6)*2.5),yy)}c.stroke();
    for(let k=1;k<5;k++){const yy=y+k*len/5;c.beginPath();c.ellipse(ex+side*(3+Math.sin(k+i)*1.5),yy,2.2,1.1,side*0.6,0,6.2832);c.fill()}}
   else if(id===1){c.lineWidth=0.9;c.beginPath();c.moveTo(ex-side*2,y+2);c.quadraticCurveTo(ex+side*7,y+len*0.6,ex+side*3,y+len);c.stroke()}
   else if(id===2){c.strokeStyle='rgba(0,0,0,0.45)';c.lineWidth=0.7;c.beginPath();c.moveTo(ex-side*1,y+3);c.lineTo(ex-side*5,y+9);c.lineTo(ex-side*3,y+15);c.lineTo(ex-side*7,y+21);c.stroke()}
   else if(id===3){c.beginPath();c.moveTo(ex-side*2,y);c.lineTo(ex+side*6,y);c.quadraticCurveTo(ex+side*8,y+len*0.7,ex+side*4+Math.sin(t+i)*1.5,y+len);c.lineTo(ex+side*1,y+len*0.9);c.quadraticCurveTo(ex+side*2,y+len*0.5,ex-side*2,y+4);c.fill()}
   else if(id===4){c.lineWidth=1;for(let k=0;k<len;k+=4){c.beginPath();c.ellipse(ex+side*2,y+k+2,1.3,2,0,0,6.2832);c.stroke()}}
   else if(id===5){c.fillStyle='rgba(170,160,235,0.28)';for(let k=0;k<3;k++){const yy=y+6+k*7;c.beginPath();c.moveTo(ex,yy);c.lineTo(ex+side*(5+k*2),yy-2);c.lineTo(ex,yy+3);c.fill()}}
   else if(id===7){c.strokeStyle='rgba(30,70,55,0.95)';c.lineWidth=1.3;for(let k=0;k<2;k++){c.beginPath();c.moveTo(ex,y+2+k*4);c.quadraticCurveTo(ex+side*(5+k*2)+Math.sin(t*0.9+i+k)*2,y+len*0.5,ex+side*(2+k),y+len*(0.8+k*0.2));c.stroke()}}
  }}
}
// primo piano scuro in basso: sagome che scorrono più veloci, per dare profondità
function drawForeground(g){
 const id=g.def.id,par=1.35,vw=W/sc,off=g.camX*par,base=H/sc,i0=Math.floor(off/46)-1,i1=Math.ceil((off+vw)/46)+1;
 ctx.setTransform(sc,0,0,sc,0,0);ctx.fillStyle='#010101';ctx.strokeStyle='#010101';ctx.lineCap='round';
 for(let i=i0;i<=i1;i++){const h=hash(i*19+id*7);if(h<0.45)continue;const x=i*46-off+hash(i*3)*30,s=0.6+hash(i*5)*0.8;
  if(id===2||id===4){ctx.beginPath();ctx.ellipse(x,base+4,18*s,10*s,0,0,6.2832);ctx.fill()}
  else if(id===3){ctx.fillRect(x-14*s,base-10*s,28*s,14*s);ctx.fillRect(x-12*s,base-14*s,4*s,6*s)}
  else{ctx.beginPath();ctx.ellipse(x,base+6,22*s,12*s,0,0,6.2832);ctx.fill();ctx.lineWidth=1.6;
   for(let k=0;k<9;k++){const a=-Math.PI/2+(k-4)*0.2+Math.sin(g.time*0.9+i+k)*0.05,l=(14+hash(i+k)*16)*s;ctx.beginPath();ctx.moveTo(x+(k-4)*3*s,base-4*s);ctx.lineTo(x+(k-4)*3*s+Math.cos(a)*l,base-4*s+Math.sin(a)*l);ctx.stroke()}}}
}
function drawTiles(g){
 const L=g.L,TS=TERRAIN[g.def.id]||TERRAIN[1],x0=Math.max(0,Math.floor(g.camX/T)-1),x1=Math.min(L.w-1,Math.ceil((g.camX+W/sc)/T)+1);
 const y0=Math.floor(g.camY/T)-1,y1=Math.ceil((g.camY+H/sc)/T)+1,j0=Math.max(0,y0),j1=Math.min(L.h-1,y1);
 ctx.fillStyle=TS.fill;
 const vx=g.camX-10,vw=W/sc+20;
 if(y0<0)ctx.fillRect(vx,g.camY-10,vw,-g.camY+10);
 if(y1>L.h)ctx.fillRect(vx,L.h*T,vw,(y1-L.h+2)*T);
 drawOrganicTiles(g,x0,x1,j0,j1);
 // dettagli del materiale, poi i bordi
 /* stile Limbo: niente trame dentro il terreno, solo la sagoma */
 for(let i=x0;i<=x1;i++)for(let j=j0;j<=j1;j++){
  if(!L.at(i,j))continue;const h=hash(i*13+j*7);
  {const x=i*T,y=j*T;
   if(!L.at(i-1,j)){const sg=ctx.createLinearGradient(x,0,x+7,0);sg.addColorStop(0,'rgba(255,255,255,0.035)');sg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=sg;ctx.fillRect(x,y,7,T)}
   if(!L.at(i+1,j)){const sg=ctx.createLinearGradient(x+T,0,x+T-8,0);sg.addColorStop(0,'rgba(0,0,0,0.35)');sg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=sg;ctx.fillRect(x+T-8,y,8,T)}
   if(j<L.h-1&&!L.at(i,j+1)){const sg=ctx.createLinearGradient(0,y+T,0,y+T-8);sg.addColorStop(0,'rgba(0,0,0,0.4)');sg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=sg;ctx.fillRect(x,y+T-8,T,8)}
   if(j>0&&!L.at(i,j-1)){const sg=ctx.createLinearGradient(0,y,0,y+10);sg.addColorStop(0,'rgba(255,255,255,0.05)');sg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=sg;ctx.fillRect(x,y,T,10)}}
  if(j>0&&!L.at(i,j-1))TS.top(ctx,i*T,j*T,i,h);
  if(j<L.h-1&&!L.at(i,j+1))TS.under(ctx,i*T,(j+1)*T,i,h);
  // fianchi esposti (pareti delle fosse e dei gradini): un'ombra sottile
  if(!L.at(i-1,j)){ctx.fillStyle='rgba(255,255,255,0.03)';ctx.fillRect(i*T,j*T,1,T)}
  if(!L.at(i+1,j)){ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(i*T+T-1.5,j*T,1.5,T)}
 }
}
// fosse: crepacci veri. Prima l'interno (parete di fondo con strati che scende nel buio),
// poi, sopra le tile, i bordi frastagliati e i dettagli del mondo.
function mixHex(h,c,a){const n=parseInt(h.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,m=parseInt(c.slice(1),16);
 return 'rgb('+Math.round(lerp(r,m>>16,a))+','+Math.round(lerp(g,(m>>8)&255,a))+','+Math.round(lerp(b,m&255,a))+')'}
function chasmRuns(g){const L=g.L,x0=Math.max(0,Math.floor(g.camX/T)-2),x1=Math.min(L.w-1,Math.ceil((g.camX+W/sc)/T)+2),out=[];let a=-1;
 for(let i=x0;i<=x1+1;i++){const hole=i<=x1&&(!L.at(i,12)||(g.lbCols&&g.lbCols.has(i)))&&!L.at(i,13)&&!L.at(i,14)&&!inWell(L,i*T+12);if(hole&&a<0)a=i;if(!hole&&a>=0){out.push([a,i]);a=-1}}return out}
// Fosse: un taglio nel terreno con una parete di fondo chiara (si vede subito che lì manca il pavimento)
// e, sul fondo, un pericolo che appartiene al mondo: acqua, punte, rovi, ingranaggi, occhi.
function drawChasms(g){
 const TS=TERRAIN[g.def.id]||TERRAIN[1],top=12*T,id=g.def.id,t=g.time,floorY=top+40;
 for(const[a,b]of chasmRuns(g)){const x=a*T,w=(b-a)*T;
  ctx.save();ctx.beginPath();ctx.rect(x,top-1,w,140);ctx.clip();
  // parete di fondo: più chiara del terreno, con luce che scende dall'alto
  const gr=ctx.createLinearGradient(0,top,0,top+70);gr.addColorStop(0,mixHex(TS.fill,'#d8d0c4',0.22));gr.addColorStop(0.6,mixHex(TS.fill,'#d8d0c4',0.08));gr.addColorStop(1,mixHex(TS.fill,'#000000',0.4));
  ctx.fillStyle=gr;ctx.fillRect(x,top-1,w,140);
  // strati e mattoni della parete di fondo
  ctx.strokeStyle='rgba(0,0,0,0.18)';ctx.lineWidth=0.8;
  for(let k=1;k<5;k++){const y=top+k*9;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.stroke();if(id<=4)for(let s=(k%2)*6;s<w;s+=12){ctx.beginPath();ctx.moveTo(x+s,y);ctx.lineTo(x+s,y-9);ctx.stroke()}}
  // ombre delle pareti laterali
  for(const side of[0,1]){const ex=side?x+w:x,sg=ctx.createLinearGradient(ex,0,ex+(side?-12:12),0);sg.addColorStop(0,'rgba(0,0,0,0.55)');sg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=sg;ctx.fillRect(side?ex-12:ex,top,12,80)}
  // il pericolo sul fondo
  const dark='#07080a';
  if(id===1||id===3||id===5||id===7){ // acqua scura con riflessi
   const wy=floorY-4,wg=ctx.createLinearGradient(0,wy,0,wy+40);wg.addColorStop(0,id===3?'#1b1510':id===5?'#151428':'#10202a');wg.addColorStop(1,'#020304');ctx.fillStyle=wg;
   ctx.beginPath();ctx.moveTo(x,wy+40);for(let s=0;s<=w;s+=4)ctx.lineTo(x+s,wy+Math.sin((x+s)*0.12+t*2)*1.2);ctx.lineTo(x+w,wy+40);ctx.fill();
   ctx.strokeStyle='rgba(220,230,235,0.35)';ctx.lineWidth=0.8;ctx.beginPath();for(let s=0;s<=w;s+=4){const y=wy+Math.sin((x+s)*0.12+t*2)*1.2;if(!s)ctx.moveTo(x,y);else ctx.lineTo(x+s,y)}ctx.stroke();
   ctx.fillStyle='rgba(235,240,240,0.25)';for(let k=0;k<w/10;k++){const gx=x+((k*17+t*6)%w),gy=wy+5+(k%3)*5;ctx.fillRect(gx,gy,3+(k%2)*3,0.8)}
   if(id===1){ctx.strokeStyle='#2a1f19';ctx.lineWidth=1.3;for(let k=0;k<Math.max(2,w/14);k++){const sx=x+5+k*12+hash(a+k)*4;ctx.beginPath();ctx.moveTo(sx,wy+8);ctx.lineTo(sx+1,wy-14-hash(a*3+k)*8);ctx.lineTo(sx+4,wy-16-hash(a*3+k)*8);ctx.stroke()}}
  }else if(id===2){ // occhi nel buio che guardano in su
   ctx.fillStyle=dark;ctx.fillRect(x,floorY-6,w,60);
   for(let k=0;k<Math.max(2,w/9);k++){const ex=x+5+k*9+hash(a*5+k)*3,ey=floorY+2+hash(a+k*7)*10,bl=((t+k*0.9)%4.3)<0.15?0.15:1;
    ctx.fillStyle='rgba(236,230,214,0.85)';ctx.beginPath();ctx.ellipse(ex,ey,2.4,1.6*bl,0,0,6.2832);ctx.fill();
    ctx.fillStyle='#000';ctx.beginPath();ctx.arc(ex+Math.sign(g.P.x+6-ex)*0.6,ey-0.3,0.9,0,6.2832);ctx.fill()}
  }else if(id===4){ // ingranaggi che girano, denti in su
   ctx.fillStyle=dark;ctx.fillRect(x,floorY+10,w,60);
   for(let k=0;k<Math.max(1,Math.round(w/26));k++){const cx=x+13+k*26,cy=floorY+16;ctx.save();ctx.translate(cx,cy);ctx.rotate(t*(k%2?-1.2:1.2));ctx.fillStyle='#2a1912';gearPath(ctx,0,0,12,9);ctx.fill();
    ctx.fillStyle='rgba(230,170,120,0.35)';ctx.beginPath();ctx.arc(0,0,2.4,0,6.2832);ctx.fill();ctx.restore()}
  }else{ // rovi spinosi
   ctx.fillStyle=dark;ctx.fillRect(x,floorY+4,w,60);ctx.strokeStyle=dark;ctx.lineWidth=1.4;
   for(let k=0;k<Math.max(3,w/6);k++){const sx=x+hash(a*11+k)*w,h=10+hash(a+k*3)*16,lean=(hash(k+a)-.5)*10;ctx.beginPath();ctx.moveTo(sx,floorY+6);ctx.quadraticCurveTo(sx+lean,floorY+6-h*0.6,sx+lean*1.4,floorY+6-h);ctx.stroke();
    ctx.beginPath();ctx.moveTo(sx+lean*0.5,floorY+6-h*0.5);ctx.lineTo(sx+lean*0.5+3,floorY+4-h*0.5);ctx.stroke()}
   if(id===8){ctx.fillStyle='rgba(240,200,150,0.6)';for(let k=0;k<w/16;k++){ctx.beginPath();ctx.arc(x+8+k*16,floorY-4-hash(k+a)*8,1.2,0,6.2832);ctx.fill()}}
  }
  ctx.restore();
 }
}
function drawChasmLips(g){
 const TS=TERRAIN[g.def.id]||TERRAIN[1],top=12*T,id=g.def.id,t=g.time;
 for(const[a,b]of chasmRuns(g)){const x=a*T,w=(b-a)*T;
  for(const side of[-1,1]){const ex=side<0?x:x+w,s=side<0?1:-1,seed=a*13+(side>0?71:0);
   // il labbro: il terreno si sbriciola e sporge nel vuoto
   ctx.fillStyle=TS.fill;ctx.beginPath();ctx.moveTo(ex-s*3,top-1);
   const pts=[[2+hash(seed)*2,0],[3+hash(seed+1)*2.5,4],[1.5+hash(seed+2)*2,9],[3.5+hash(seed+3)*2,15],[1+hash(seed+4)*2,22],[2.5+hash(seed+5)*2,30],[0,40]];
   for(const[dx,dy]of pts)ctx.lineTo(ex+s*dx,top+dy);ctx.lineTo(ex-s*3,top+40);ctx.closePath();ctx.fill();
   ctx.fillStyle='rgba(255,255,255,0.07)';ctx.fillRect(ex+(s>0?0:-pts[0][0]),top-1,pts[0][0],0.8);
   // sassolini che stanno per cadere
   ctx.fillStyle=TS.fill;for(let k=0;k<2;k++){const rx=ex+s*(4+hash(seed+9+k)*5),ry=top+3+k*7+hash(seed+k)*3;ctx.beginPath();ctx.arc(rx,ry,1.2+hash(seed+k*5)*1.1,0,6.2832);ctx.fill()}
   // dettagli dei mondi sul bordo
   if(id===1){ctx.strokeStyle='rgba(60,44,36,0.95)';ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<2;k++){const y=top+5+k*9;ctx.moveTo(ex,y);ctx.lineTo(ex+s*(7+k*3),y+2+k*2)}ctx.stroke()}
   if(id===2){ctx.fillStyle=mixHex(TS.fill,'#ffffff',0.06);ctx.save();ctx.translate(ex+s*4,top+1);ctx.rotate(s*0.35);ctx.fillRect(-4,0,9,3.5);ctx.restore()}
   if(id===3){ctx.fillStyle=mixHex(TS.fill,'#ffffff',0.04);for(let k=0;k<3;k++){const y=top+k*6;ctx.beginPath();ctx.moveTo(ex,y);ctx.lineTo(ex+s*(6+hash(seed+k)*6),y+1.5);ctx.lineTo(ex,y+4);ctx.fill()}}
   if(id===6||id===8){ctx.strokeStyle=id===8?'rgba(30,22,16,0.95)':'rgba(16,26,20,0.95)';ctx.lineWidth=0.9;ctx.beginPath();
    for(let k=0;k<3;k++){const rx=ex+s*(1+k*2.5),ln=14+hash(seed+k*3)*26,sw=Math.sin(t*0.8+k+a)*2;ctx.moveTo(rx,top+2);ctx.quadraticCurveTo(rx+s*4+sw,top+ln*0.5,rx+s*2+sw*1.5,top+ln)}ctx.stroke();
    if(id===8){ctx.fillStyle='#231a12';for(let k=0;k<4;k++){const gx=ex+s*(1+k*2),hh=4+hash(seed+k)*5;ctx.beginPath();ctx.moveTo(gx,top);ctx.quadraticCurveTo(gx+s*3,top+hh*0.5,gx+s*2,top+hh);ctx.lineTo(gx+s*0.8,top);ctx.fill()}}}
   if(id===7){ctx.strokeStyle='rgba(30,70,55,0.9)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(ex+s*2,top+2);ctx.quadraticCurveTo(ex+s*6,top+10,ex+s*3,top+18);ctx.stroke()}
  }
 }
}
/* ===== Oggetti appoggiati al terreno: lampade, casse, leve, piastre =====
   Ogni oggetto ha un piede, un'ombra di contatto e qualche sasso o filo d'erba intorno: sembra piantato nel terreno del capitolo.
   Le lampade cambiano forma a ogni capitolo (lampione, lampada a olio, lampada da terra, lampada industriale, lanterna su un cumulo di sassi,
   lanterna di ferro, lanterna da nave, lanterna di legno). */
const LAMP_HEAD={1:[9,-70],2:[0,-34],3:[0,-34],4:[0,-37],5:[5,-30],6:[0,-34],7:[5,-29],8:[0,-40]};
function contactShadow(c,x,y,rx,a){c.save();c.fillStyle=`rgba(0,0,0,${a})`;c.beginPath();c.ellipse(x,y+0.4,rx,1.7,0,0,6.2832);c.fill();c.restore()}
// sassi, erba o una pozza intorno al piede: lega l'oggetto al terreno del capitolo
function footBlend(c,id,x,y,seed){
 const TS=TERRAIN[id]||TERRAIN[1],d=mixHex(TS.fill,'#000000',0.4);c.fillStyle=d;c.strokeStyle=d;c.lineCap='round';
 for(let k=0;k<3;k++){const sg=hash(seed*3+k)<0.5?-1:1,o=5+hash(seed+k*7)*5,r=1.3+hash(seed*5+k)*1.8;c.beginPath();c.ellipse(x+sg*o,y+0.3,r*1.5,r,0,Math.PI,0);c.fill()}
 if(id===6||id===8){c.lineWidth=0.8;for(let k=0;k<5;k++){const o=(k-2)*2.7+(hash(seed+k)-0.5)*2,a=-Math.PI/2+(k-2)*0.3;c.beginPath();c.moveTo(x+o,y);c.lineTo(x+o+Math.cos(a)*4,y+Math.sin(a)*(5+hash(seed+k*3)*3));c.stroke()}}
 if(id===7){c.fillStyle='rgba(210,225,225,0.2)';c.beginPath();c.ellipse(x,y+0.8,11,1.1,0,0,6.2832);c.fill()}
}
// vetro della lampada: spento è scuro, acceso è caldo con un nucleo chiaro
function lampGlass(c,x,y,w,h,glow,rad){
 c.fillStyle=glow>0.02?`rgba(255,226,170,${Math.min(1,0.2+0.8*glow)})`:'#15181a';c.beginPath();
 if(rad&&c.roundRect)c.roundRect(x,y,w,h,rad);else c.rect(x,y,w,h);c.fill();
 c.strokeStyle='#050606';c.lineWidth=0.9;c.stroke(); // telaio scuro: la lanterna si legge anche contro la nebbia chiara
 if(glow>0.5){c.fillStyle=`rgba(255,247,226,${0.9*(glow-0.4)})`;c.fillRect(x+w*0.28,y+h*0.2,w*0.44,h*0.6)}
}
// x,y = punto in cui la lampada tocca il terreno; glow 0 = spenta
function drawLamp(c,id,x,y,glow,t,seed){
 c.save();c.translate(x,y);if(id===1)c.scale(1.55,1.55);
 contactShadow(c,0,0,9,0.38);footBlend(c,id,0,0,seed);
 const D='#050606';c.fillStyle=D;c.strokeStyle=D;c.lineCap='round';c.lineJoin='round';
 if(id===1){ // lampione: basamento, palo rastremato con anelli, braccio curvo, cappello e lente
  c.fillRect(-5.5,-4,11,4);c.fillRect(-4,-7,8,3.2);
  c.beginPath();c.moveTo(-2.2,-7);c.lineTo(2.2,-7);c.lineTo(1.1,-40);c.lineTo(-1.1,-40);c.closePath();c.fill();
  c.fillRect(-2.8,-15,5.6,1.4);c.fillRect(-2.2,-28,4.4,1.1);
  c.lineWidth=1.5;c.beginPath();c.moveTo(0,-39);c.bezierCurveTo(0,-47,2,-48,6,-48);c.stroke();
  c.beginPath();c.moveTo(-1.5,-48);c.lineTo(13.5,-48);c.lineTo(10.5,-51.4);c.lineTo(1.5,-51.4);c.closePath();c.fill();
  lampGlass(c,2.5,-48,7,4,glow);c.fillRect(1.5,-44,9,1.1)}
 else if(id===2){ // lampada a olio su piede tondo, serbatoio, vetro e cappello
  c.beginPath();c.ellipse(0,-1,7,2.6,0,0,6.2832);c.fill();c.fillRect(-5,-4,10,2.6);
  c.beginPath();c.moveTo(-1.6,-4);c.lineTo(1.6,-4);c.lineTo(0.9,-26);c.lineTo(-0.9,-26);c.closePath();c.fill();c.fillRect(-2.4,-14,4.8,1.2);
  c.beginPath();c.ellipse(0,-27.5,4.6,3,0,0,6.2832);c.fill();
  lampGlass(c,-3,-40,6,12.5,glow,2.4);
  c.beginPath();c.moveTo(-4,-40);c.lineTo(4,-40);c.lineTo(2,-44);c.lineTo(-2,-44);c.closePath();c.fill()}
 else if(id===3){ // lampada da terra con paralume
  c.beginPath();c.ellipse(0,-1.4,6,1.8,0,0,6.2832);c.fill();c.fillRect(-1.2,-3,2.4,2);c.fillRect(-0.9,-31,1.8,28);
  lampGlass(c,-1.7,-31,3.4,3.2,glow,1);
  const sh=()=>{c.beginPath();c.moveTo(-3,-42);c.lineTo(3,-42);c.lineTo(6.2,-30);c.lineTo(-6.2,-30);c.closePath()};
  sh();c.fill();if(glow>0.02){sh();c.fillStyle=`rgba(255,214,150,${0.5*glow})`;c.fill()}
  c.fillStyle='rgba(220,226,228,0.12)';c.fillRect(-3,-42,6,0.7)}
 else if(id===4){ // lampada industriale: flangia imbullonata, tubo, lampadina nella gabbia di filo
  c.fillRect(-6.5,-2,13,2);c.fillRect(-1.5,-31,3,29);c.fillRect(-2.7,-10,5.4,1.6);c.fillRect(-3,-34,6,3.2);
  c.fillStyle=glow>0.02?`rgba(255,226,170,${Math.min(1,0.2+0.8*glow)})`:'#15181a';c.beginPath();c.arc(0,-38,3.7,0,6.2832);c.fill();
  if(glow>0.5){c.fillStyle=`rgba(255,247,226,${0.9*(glow-0.4)})`;c.beginPath();c.arc(0,-38,1.8,0,6.2832);c.fill()}
  c.strokeStyle=D;c.lineWidth=0.8;c.beginPath();c.arc(0,-38,5,0,6.2832);c.stroke();c.beginPath();c.ellipse(0,-38,2.4,5,0,0,6.2832);c.stroke();
  c.fillStyle='rgba(200,205,207,0.3)';c.fillRect(-5,-1.6,0.9,0.9);c.fillRect(4.1,-1.6,0.9,0.9)}
 else if(id===5){ // lanterna appesa a un palo storto, piantato in un cumulo di sassi
  c.beginPath();c.moveTo(-9,0);c.lineTo(-7,-4);c.lineTo(-3,-5);c.lineTo(-1,0);c.closePath();c.fill();
  c.beginPath();c.moveTo(2,0);c.lineTo(4,-3.5);c.lineTo(8,-3);c.lineTo(10,0);c.closePath();c.fill();
  c.beginPath();c.moveTo(-3,0);c.lineTo(-1,-7);c.lineTo(3,-7);c.lineTo(5,0);c.closePath();c.fill();
  c.beginPath();c.moveTo(-1.5,-5);c.lineTo(1.5,-5);c.lineTo(0.7,-39);c.lineTo(-0.7,-39);c.closePath();c.fill();
  c.lineWidth=1.4;c.beginPath();c.moveTo(0,-38);c.lineTo(5,-38);c.stroke();c.lineWidth=1;c.beginPath();c.moveTo(0,-32);c.lineTo(4,-37.6);c.stroke();
  c.lineWidth=0.7;c.beginPath();c.moveTo(5,-38);c.lineTo(5,-35.2);c.stroke();
  c.beginPath();c.moveTo(1.6,-33.4);c.lineTo(8.4,-33.4);c.lineTo(6.8,-35.6);c.lineTo(3.2,-35.6);c.closePath();c.fill();
  lampGlass(c,2.6,-33.4,4.8,7.4,glow);c.fillRect(1.8,-26,6.4,1.2)}
 else if(id===6){ // palo di ferro battuto con riccioli ai piedi e lanterna a gabbia
  c.fillRect(-4.5,-3,9,3);c.fillRect(-3,-6,6,3.2);
  c.beginPath();c.moveTo(-8,0);c.quadraticCurveTo(-5.6,-0.4,-4.5,-3.4);c.lineTo(-4.5,0);c.closePath();c.fill();   // piedi svasati
  c.beginPath();c.moveTo(8,0);c.quadraticCurveTo(5.6,-0.4,4.5,-3.4);c.lineTo(4.5,0);c.closePath();c.fill();
  c.beginPath();c.moveTo(-1.6,-6);c.lineTo(1.6,-6);c.lineTo(0.8,-27);c.lineTo(-0.8,-27);c.closePath();c.fill();
  c.beginPath();c.arc(0,-17,2,0,6.2832);c.fill();c.fillRect(-5.4,-28.6,10.8,1.8);
  lampGlass(c,-4,-39,8,10.4,glow);
  c.lineWidth=0.9;for(const bx of[-4,-1.3,1.3,4]){c.beginPath();c.moveTo(bx,-39);c.lineTo(bx,-28.6);c.stroke()}
  c.beginPath();c.moveTo(-6,-39);c.lineTo(0,-46);c.lineTo(6,-39);c.closePath();c.fill();c.beginPath();c.arc(0,-47,1.2,0,6.2832);c.fill()}
 else if(id===7){ // bitta con la cima di corda, palo di legno e lanterna da nave
  c.fillRect(-4,-5,8,5);c.beginPath();c.ellipse(0,-5,4.6,1.4,0,0,6.2832);c.fill();
  c.beginPath();c.moveTo(-1.5,-5);c.lineTo(1.5,-5);c.lineTo(0.9,-37);c.lineTo(-0.9,-37);c.closePath();c.fill();
  c.strokeStyle='rgba(90,78,60,0.75)';c.lineWidth=0.9;for(let k=0;k<3;k++){c.beginPath();c.ellipse(0,-6.6-k*1.6,3.2,0.9,0,0,6.2832);c.stroke()}
  c.strokeStyle=D;c.lineWidth=1.4;c.beginPath();c.moveTo(-1,-37);c.lineTo(6.4,-37);c.stroke();c.lineWidth=0.7;c.beginPath();c.moveTo(5,-37);c.lineTo(5,-34.4);c.stroke();
  c.beginPath();c.moveTo(1.8,-34.4);c.lineTo(8.2,-34.4);c.lineTo(6.8,-36.4);c.lineTo(3.2,-36.4);c.closePath();c.fill();
  lampGlass(c,2.6,-34.4,4.8,8.2,glow,1.2);c.fillRect(2,-26.2,6,1.1)}
 else{ // lanterna di legno su una lastra: palo, tettuccio a due falde, vetro tra due montanti
  c.fillRect(-5,-3,10,3);c.fillRect(-1.3,-35,2.6,32);c.fillRect(-4.6,-37,9.2,1.6);
  lampGlass(c,-3.6,-46,7.2,9,glow);
  c.fillRect(-4.2,-46,0.9,9);c.fillRect(3.3,-46,0.9,9);
  c.beginPath();c.moveTo(-6,-46);c.lineTo(0,-52);c.lineTo(6,-46);c.closePath();c.fill()}
 c.restore();
}
// cassa di legno: telaio, tavole con venature, traversa e chiodi. Appoggiata a terra getta un'ombra.
function drawSuitcase(c,b){
 const x=b.x,y=b.y,w=b.w,h=b.h;
 if(b.on)contactShadow(c,x+w/2,y+h,w*0.55,0.4);
 c.fillStyle='#17110c';c.beginPath();c.roundRect?c.roundRect(x,y+2.5,w,h-2.5,3):c.rect(x,y+2.5,w,h-2.5);c.fill();
 c.strokeStyle='#0a0705';c.lineWidth=1.6;c.beginPath();c.arc(x+w/2,y+3,w*0.2,Math.PI,0);c.stroke();   // maniglia
 c.fillStyle='#241a12';c.fillRect(x+1.5,y+4,w-3,(h-4)*0.46);
 c.strokeStyle='rgba(0,0,0,0.65)';c.lineWidth=1;c.beginPath();c.moveTo(x+1.5,y+h*0.52);c.lineTo(x+w-1.5,y+h*0.52);c.stroke();
 c.fillStyle='#0a0705';c.fillRect(x+w*0.18,y+3,2.6,h-4);c.fillRect(x+w*0.74,y+3,2.6,h-4);   // cinghie
 c.fillStyle='rgba(205,198,176,0.42)';c.fillRect(x+w/2-2,y+h*0.5-1.4,4,2.8);c.fillRect(x+w*0.18+0.4,y+h*0.52-1,1.6,2);c.fillRect(x+w*0.74+0.4,y+h*0.52-1,1.6,2);
 c.fillStyle='#0a0705';for(const [cx,cy] of[[x,y+2.5],[x+w-3,y+2.5],[x,y+h-3],[x+w-3,y+h-3]])c.fillRect(cx,cy,3,3);
 c.strokeStyle='rgba(220,226,228,0.22)';c.lineWidth=0.7;c.beginPath();c.moveTo(x+0.4,y+h);c.lineTo(x+0.4,y+3);c.lineTo(x+w,y+2.8);c.stroke();
}
function drawCrate(c,b){
 if(G&&G.def&&G.def.id===3){drawSuitcase(c,b);return}
 const x=b.x,y=b.y,w=b.w,h=b.h,sd=hash(b.ox*0.37+b.oy),pad=2.4,ph=(h-pad*2)/3;
 if(b.on)contactShadow(c,x+w/2,y+h,w*0.55,0.4);
 c.fillStyle='#090a0a';c.fillRect(x,y,w,h);
 for(let k=0;k<3;k++){const py=y+pad+k*ph;c.fillStyle=k%2?'#161817':'#111312';c.fillRect(x+pad,py+0.4,w-pad*2,ph-0.8);
  c.strokeStyle='rgba(220,226,228,0.08)';c.lineWidth=0.5;c.beginPath();c.moveTo(x+pad+1,py+ph*0.35);c.lineTo(x+pad+4+hash(sd+k)*8,py+ph*0.35);
  c.moveTo(x+w-pad-9+hash(sd+k*3)*4,py+ph*0.72);c.lineTo(x+w-pad-1,py+ph*0.72);c.stroke()}
 c.lineCap='butt';c.strokeStyle='#060707';c.lineWidth=2.6;c.beginPath();c.moveTo(x+pad+1,y+h-pad-1);c.lineTo(x+w-pad-1,y+pad+1);c.stroke();
 c.strokeStyle='rgba(220,226,228,0.14)';c.lineWidth=0.5;c.beginPath();c.moveTo(x+pad+1.5,y+h-pad-1.7);c.lineTo(x+w-pad-1.7,y+pad+1.5);c.stroke();
 c.strokeStyle='rgba(220,226,228,0.22)';c.lineWidth=0.8;c.beginPath();c.moveTo(x+0.4,y+h);c.lineTo(x+0.4,y+0.4);c.lineTo(x+w,y+0.4);c.stroke();
 c.strokeStyle='rgba(220,226,228,0.1)';c.lineWidth=0.7;c.strokeRect(x+pad,y+pad,w-pad*2,h-pad*2);
 c.fillStyle='rgba(200,205,207,0.32)';for(const n of[[1.3,1.3],[w-1.3,1.3],[1.3,h-1.3],[w-1.3,h-1.3]]){c.beginPath();c.arc(x+n[0],y+n[1],0.6,0,6.2832);c.fill()}
 if(b.fixed){c.fillStyle='#040505';c.fillRect(x-1,y+h*0.62,w+2,3.4);c.fillRect(x-1,y+h*0.12,w+2,2.6);c.fillStyle='rgba(210,218,220,0.35)';for(const rx of[2,w-2])for(const ry of[h*0.62+1.7,h*0.12+1.3]){c.beginPath();c.arc(x+rx,y+ry,0.7,0,6.2832);c.fill()}}
}
// leva: base smussata imbullonata, perno, impugnatura con pomolo
function drawLever(c,l,g){
 const x=l.x,y=l.y,a=l.a==null?(l.on?1:-1):l.a,ang=a*0.65,tx=x+18*Math.sin(ang),ty=y-5.6-18*Math.cos(ang);
 contactShadow(c,x,y,10,0.32);
 c.fillStyle='#050606';c.beginPath();c.moveTo(x-8.5,y);c.lineTo(x-7,y-4.8);c.lineTo(x+7,y-4.8);c.lineTo(x+8.5,y);c.closePath();c.fill();
 c.fillStyle='rgba(220,226,228,0.2)';c.fillRect(x-6.6,y-4.8,13.2,0.8);
 c.fillStyle='rgba(200,205,207,0.32)';c.fillRect(x-5.6,y-2.6,1,1);c.fillRect(x+4.6,y-2.6,1,1);
 c.strokeStyle='#050606';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(x,y-5.6);c.lineTo(tx,ty);c.stroke();
 c.fillStyle='#050606';c.beginPath();c.arc(tx,ty,2.8,0,6.2832);c.fill();c.beginPath();c.arc(x,y-5.6,2.3,0,6.2832);c.fill();
 c.fillStyle='rgba(220,226,228,0.28)';c.beginPath();c.arc(tx-0.9,ty-0.9,0.9,0,6.2832);c.fill();
 c.strokeStyle='rgba(220,226,228,0.2)';c.lineWidth=0.6;c.beginPath();c.arc(x,y-5.6,2.3,Math.PI*1.1,Math.PI*1.9);c.stroke();
}
// piastra a pressione: cornice smussata incassata nel pavimento, la lastra si abbassa quando è premuta
function drawPlate(c,p){
 const fl=p.y+4,top=fl-(p.on?1.4:3.2);
 c.fillStyle='#030404';c.beginPath();c.moveTo(p.x-2,fl);c.lineTo(p.x+1,top);c.lineTo(p.x+p.w-1,top);c.lineTo(p.x+p.w+2,fl);c.closePath();c.fill();
 c.fillStyle=p.on?'#26292a':'#0c0d0d';c.fillRect(p.x+1,top,p.w-2,fl-top);
 c.fillStyle=`rgba(220,226,228,${p.on?0.1:0.22})`;c.fillRect(p.x+1,top,p.w-2,0.7);
 if(p.col){c.globalAlpha=p.on?0.95:0.45;c.fillStyle=p.col;c.fillRect(p.x+3,top+0.9,p.w-6,1.2);c.globalAlpha=1}
}
function drawWorld(g){
 // baratri: dove manca il terreno, una gola scura che scende nel buio (non lo sfondo)
 drawChasms(g);
 // quando la camera inquadra la fine di un mostro: una luce calda dietro di lui, perché la sagoma si legga bene
 let gf=g.focus&&g.focus.k>0.04?g.focus:null;if(!gf&&g.state==='cine'&&g.cine==='mostro'){const mm=g.mech.find(q=>q.name==='monster');if(mm)gf={x:mm.s.x,k:sstep(0,1,g.cineT)*(1-sstep(5.6,7,g.cineT))}}
 if(gf&&gf.k>0.04){const fk=gf.k,fx=gf.x,fy=12*T-62,R=190;ctx.save();ctx.globalCompositeOperation='lighter';
  const gl=ctx.createRadialGradient(fx,fy,8,fx,fy,R);gl.addColorStop(0,`rgba(255,214,160,${0.5*fk})`);gl.addColorStop(0.55,`rgba(255,196,140,${0.2*fk})`);gl.addColorStop(1,'rgba(255,190,130,0)');ctx.fillStyle=gl;ctx.fillRect(fx-R,fy-R,R*2,R*2);ctx.restore()}
 for(const m of g.mech)if(m.impl.drawBack)m.impl.drawBack(ctx,g,m.s);
 // luci
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const l of g.lamps){if(l.cp&&!g.cps[l.i].lit)continue;if(l.x<g.camX-150||l.x>g.camX+W/sc+150)continue;
  const f=0.9+0.1*Math.sin(g.time*9+l.x),r=g.def.id===1?135:110,hd=LAMP_HEAD[g.def.id]||[0,-34],hx=l.x+hd[0],hy=l.y+hd[1];
  const lg=ctx.createRadialGradient(hx,hy,0,hx,hy,r);lg.addColorStop(0,`rgba(255,226,170,${0.6*f})`);lg.addColorStop(1,'rgba(255,226,170,0)');
  ctx.fillStyle=lg;ctx.fillRect(hx-r,hy-r,2*r,2*r)}
 ctx.restore();
 drawTiles(g);drawChasmLips(g);drawWallDressing(g);drawProps(g);
 for(const l of g.lamps){if(l.noDraw||l.x<g.camX-60||l.x>g.camX+W/sc+60)continue;const on=!(l.cp&&!g.cps[l.i].lit);drawLamp(ctx,g.def.id,l.x,l.y,on?0.9+0.1*Math.sin(g.time*9+l.x):0,g.time,l.x)}
 for(const p of g.plates)drawPlate(ctx,p);
 for(const d of g.doors)drawGate(ctx,d,g);
 for(const d of g.doors)if(d.keys){const n=d.keys.n,got=Math.min(n,gotKeys(g,d.keys.g)),cx=d.x*T+d.w*T/2,cy=d.y*T-16;
  for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*9;ctx.save();ctx.translate(x,cy);ctx.rotate(0.785);
   if(i<got){ctx.fillStyle='#f3dfb4';ctx.shadowColor='rgba(255,220,160,0.9)';ctx.shadowBlur=8;ctx.fillRect(-2.6,-2.6,5.2,5.2)}else{ctx.strokeStyle='rgba(243,223,180,0.45)';ctx.lineWidth=0.9;ctx.strokeRect(-2.6,-2.6,5.2,5.2)}ctx.restore()}}
 // frammenti di luce
 for(const k of g.keys){if(k.got)continue;const by=k.y+Math.sin(g.time*2+k.ph)*2;
  ctx.save();ctx.globalCompositeOperation='lighter';const gl=ctx.createRadialGradient(k.x,by,0,k.x,by,26);gl.addColorStop(0,'rgba(255,214,150,0.5)');gl.addColorStop(1,'rgba(255,214,150,0)');ctx.fillStyle=gl;ctx.fillRect(k.x-26,by-26,52,52);ctx.restore();
  if(g.def.id===3){ctx.save();ctx.translate(k.x,by);ctx.rotate(Math.sin(g.time*1.3+k.ph)*0.18);ctx.fillStyle='#ebe1c8';ctx.fillRect(-7,-4.6,14,9.2);ctx.strokeStyle='rgba(60,48,36,0.7)';ctx.lineWidth=0.7;ctx.beginPath();ctx.moveTo(-7,-4.6);ctx.lineTo(0,1);ctx.lineTo(7,-4.6);ctx.stroke();ctx.fillStyle='rgba(150,40,35,0.75)';ctx.beginPath();ctx.arc(0,1,1.4,0,6.2832);ctx.fill();ctx.restore();continue}
  ctx.save();ctx.translate(k.x,by);ctx.rotate(0.785+Math.sin(g.time*1.3+k.ph)*0.2);ctx.fillStyle='#fbe7bd';ctx.fillRect(-3.4,-3.4,6.8,6.8);ctx.fillStyle='rgba(255,255,255,0.8)';ctx.fillRect(-3.4,-3.4,2.4,2.4);ctx.restore()}
 // il palloncino che aspetta a terra, legato a un sasso
 {const gb=g.gbal;if(gb&&!gb.got){const sw=Math.sin(g.time*1.1)*4,bx=gb.x+sw,by=gb.y-40;
  ctx.fillStyle=(TERRAIN[g.def.id]||TERRAIN[1]).fill;ctx.beginPath();ctx.ellipse(gb.x,gb.y-2,4.5,3,0,0,6.2832);ctx.fill();
  drawBalloon(bx,by,6.6,0,'rgba(210,222,228,0.25)',gb.x,gb.y-4,g.time,1.3)}}
 for(const l of g.lifts){if(l.boat){drawBoatHull(l,g);continue}ctx.strokeStyle='rgba(5,6,6,0.85)';ctx.lineWidth=1.1;ctx.beginPath();
  for(const cx of[l.x+4,l.x+l.w-4]){ctx.moveTo(cx,l.y);ctx.lineTo(cx,3*T)}ctx.stroke();
  ctx.fillStyle='#060707';ctx.fillRect(l.x,l.y,l.w,l.h);ctx.fillStyle=l.col||'rgba(220,226,228,0.5)';ctx.globalAlpha=0.6;ctx.fillRect(l.x+2,l.y+1,l.w-4,1.2);ctx.globalAlpha=1}
 for(const l of g.levers){drawLever(ctx,l,g);
  if(l.col){ctx.fillStyle=l.col;ctx.globalAlpha=0.85;ctx.fillRect(l.x-3,l.y-3.6,6,1.6);ctx.globalAlpha=1}
  if(l.t>0){ctx.strokeStyle='rgba(232,201,143,0.85)';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(l.x,l.y-14,11,-1.5708,-1.5708+6.2832*(l.t/l.timer));ctx.stroke()}
  if(g.nearLever===l){const can=g.P.on&&Math.abs(g.P.vx)<20,a=can?0.5+0.4*Math.sin(g.time*6):0.15;ctx.strokeStyle=`rgba(232,201,143,${a})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(l.x,l.y-14,18,0,6.2832);ctx.stroke()}}
 for(const b of g.boxes)drawCrate(ctx,b)
 // uscita
 const ex=g.exit.x*T,ey=g.exit.y*T,eg=ctx.createLinearGradient(0,ey-90,0,ey);eg.addColorStop(0,'rgba(240,244,240,0)');eg.addColorStop(1,'rgba(240,244,240,0.55)');
 ctx.fillStyle=eg;ctx.fillRect(ex-6,ey-90,24,90);ctx.fillStyle='rgba(250,250,245,0.8)';ctx.fillRect(ex+4,ey-70,2,70);
 drawBalloons(g);drawPlayer(g);drawFx(g);
 for(const m of g.mech)if(m.impl.drawFront)m.impl.drawFront(ctx,g,m.s);
 {const a=g.time-g.sayT;if(a>0&&a<5)worldText(g,g.sayMsg,g.P.x+6,g.P.y-18,Math.min(1,a*2)*Math.min(1,5-a))}
 if(g.guided){const P=g.P,r=14+20*g.ba;ctx.strokeStyle=`rgba(232,201,143,${0.35+0.4*g.ba})`;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(P.x+6,P.y+12,r,0,6.2832);ctx.stroke();ctx.strokeStyle='rgba(232,201,143,0.18)';ctx.beginPath();ctx.arc(P.x+6,P.y+12,34,0,6.2832);ctx.stroke()}
}
// quanto è cupo il mondo: molto, tranne all'alba quando le lanterne si accendono
function gloomOf(g){let v=1;if(g.def.id===8){const lm=g.mech.find(m=>m.name==='lantern');if(lm)v=1-0.25*lm.s.a.filter(l=>l.lit).length/lm.s.a.length;v*=1-0.65*(g.colP||0)}return v*(1-(g.endGlow||0))}
/* Uccelli in cielo: stormo al mattino (cap. 8), due gabbiani sul mare (cap. 7). Solo sagome, in coordinate schermo. */
function drawBirds(g){
 const id=g.def.id;if(id!==7&&id!==8)return;
 const n=id===8?5:2,vis=id===8?sstep(0.05,0.35,(g.colP||0)+(g.endGlow||0)):0.7;if(vis<0.02)return;
 const t=g.time,c=ctx;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.lineWidth=1.6*dpr;c.lineCap='round';c.strokeStyle=id===8?'rgba(26,24,22,1)':'rgba(40,46,50,1)';
 for(let i=0;i<n;i++){
  const sp=(id===8?26:16)+hash(i+3)*10,span=W+160*dpr,x=((i*span*0.31+t*sp*dpr-g.camX*0.06*sc)%span+span)%span-80*dpr,
   y=H*(0.1+0.16*hash(i+7))+Math.sin(t*0.6+i*2)*6*dpr,fl=Math.sin(t*(id===8?7:3.2)+i*1.7),wd=(id===8?7:9)*dpr,wy=fl*wd*0.55;
  c.globalAlpha=vis*(id===8?0.55:0.4);c.beginPath();c.moveTo(x-wd,y-wy);c.quadraticCurveTo(x-wd*0.4,y-wd*0.35-wy*0.4,x,y);c.quadraticCurveTo(x+wd*0.4,y-wd*0.35-wy*0.4,x+wd,y-wy);c.stroke()}
 c.restore();
}
function render(){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050606';ctx.fillRect(0,0,W,H);
 const g=G;if(!g||Splash.on){renderSplash();desat(Store.d.done&&Store.d.done[8]?0.55:1);return}
 if(g.state==='cine'&&CINE[g.cine].draw){const C=CINE[g.cine];C.draw(g,g.cineT);desat(1);if(C.post)C.post(g,g.cineT);return}
 const k=g.k,th=g.def.theme;
 if(!bgGrad||bgGrad.th!==th){const gr=limboSky(g);bgGrad=gr;gr.th=th}
 ctx.fillStyle=bgGrad;ctx.fillRect(0,0,W,H);
 {const cp=Math.min(1,(g.colP||0)*1.1+(g.endGlow||0));if(g.def.id===8&&cp>0.01){const gr=ctx.createLinearGradient(0,0,0,H);{const w=g.endGlow||0;gr.addColorStop(0,mixHex(th.top,'#6fa8e2',w));gr.addColorStop(0.6,mixHex('#e2b98f','#c4e0f2',w));gr.addColorStop(1,mixHex(th.bot,'#2f5e2c',w))}ctx.globalAlpha=cp;ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}}
 ctx.fillStyle=`rgba(0,0,0,${0.08+0.32*k})`;ctx.fillRect(0,0,W,H);
 const gloom=gloomOf(g);
 const ox=(Math.random()-.5)*g.shake*sc,oy=(Math.random()-.5)*g.shake*sc;
 drawPar(g,ox,oy);drawBirds(g);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=`rgba(8,8,8,${0.2*gloom})`;ctx.fillRect(0,0,W,H);
 // foschia chiara tra lo sfondo e il terreno
 {const fb=ctx.createLinearGradient(0,0,0,H);fb.addColorStop(0,'rgba(170,170,164,0)');fb.addColorStop(0.62,`rgba(170,170,164,${0.22*gloom})`);fb.addColorStop(1,'rgba(170,170,164,0)');ctx.fillStyle=fb;ctx.fillRect(0,0,W,H)}
 ctx.setTransform(sc,0,0,sc,-g.camX*sc+ox,-g.camY*sc+oy);drawWorld(g);
 const dsa=g.def.id===8?clamp(1-(g.colP||0)*1.22-(g.endGlow||0),0,1):Math.sqrt(clamp(gloom,0,1));desat(dsa);
 ctx.setTransform(sc,0,0,sc,-g.camX*sc+ox,-g.camY*sc+oy);drawAccents(g);for(const m of g.mech)if(m.impl.drawPost)m.impl.drawPost(ctx,g,m.s);if(g.glimpseS&&g.glimpseS.tr){ctx.save();ctx.setTransform(g.glimpseS.tr);drawMonEyes(ctx,g,g.glimpseS.m);ctx.restore()}
 ctx.setTransform(1,0,0,1,0,0);
 drawForeground(g);ctx.setTransform(1,0,0,1,0,0);
 limboRays(g,gloom);
 // ultimo capitolo: la luce dell'alba riscalda tutto, checkpoint dopo checkpoint
 if(g.def.id===8&&(g.colP>0.01||g.endGlow>0)){ctx.save();ctx.globalCompositeOperation='soft-light';ctx.fillStyle=`rgba(255,170,90,${0.55*g.colP*(1-(g.endGlow||0))})`;ctx.fillRect(0,0,W,H);
  // colori veri: cielo azzurro in alto, luce calda all'orizzonte, verde nell'erba
  {const f=Math.min(1,clamp((g.colP||0)/0.82,0,1)*0.85+(g.endGlow||0)*0.5);if(f>0.01&&!lowFx){ctx.globalCompositeOperation='color';const cg=ctx.createLinearGradient(0,0,0,H);
   cg.addColorStop(0,`rgba(96,150,205,${f})`);{const w=g.endGlow||0,mx=(a,b)=>Math.round(a+(b-a)*w);cg.addColorStop(0.38,`rgba(${mx(240,128)},${mx(170,188)},${mx(120,232)},${f})`);cg.addColorStop(0.62,`rgba(${mx(245,170)},${mx(190,215)},${mx(110,235)},${f*0.8})`);cg.addColorStop(0.8,`rgba(${mx(95,84)},${mx(150,170)},${mx(80,64)},${f})`);cg.addColorStop(1,`rgba(${mx(70,56)},${mx(120,138)},${mx(60,48)},${f})`);}ctx.fillStyle=cg;ctx.fillRect(0,0,W,H)}}
  if((g.endGlow||0)>0.02){ctx.globalCompositeOperation='screen';const gg=ctx.createLinearGradient(0,H*0.6,0,H);gg.addColorStop(0,'rgba(70,130,60,0)');gg.addColorStop(1,`rgba(80,160,64,${0.5*g.endGlow})`);ctx.fillStyle=gg;ctx.fillRect(0,H*0.6,W,H*0.4);const sk=ctx.createLinearGradient(0,0,0,H*0.55);sk.addColorStop(0,`rgba(130,190,245,${0.5*g.endGlow})`);sk.addColorStop(1,'rgba(120,175,235,0)');ctx.fillStyle=sk;ctx.fillRect(0,0,W,H*0.55);ctx.fillStyle=`rgba(255,255,255,${0.1*g.endGlow})`;ctx.fillRect(0,0,W,H)}
  ctx.globalCompositeOperation='screen';const sg=ctx.createRadialGradient(W*0.7,H*0.25,0,W*0.7,H*0.25,Math.max(W,H)*0.8);sg.addColorStop(0,`rgba(255,214,160,${0.3*g.colP})`);sg.addColorStop(1,'rgba(255,214,160,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,H);ctx.restore()}
 ctx.fillStyle=`rgba(4,5,8,${0.16*gloom})`;ctx.fillRect(0,0,W,H);
 // nebbia
 for(let i=0,nf=lowFx?2:6;i<nf;i++){const fx=((i*0.23+g.time*0.008*(1+i%3)-g.camX*0.0004*(1+i%2))%1+1)%1*(W+600)-300,fy=H*(0.45+0.12*(i%3)),fr=H*0.45;
  const fg=ctx.createRadialGradient(fx,fy,0,fx,fy,fr);fg.addColorStop(0,`rgba(200,200,194,${0.14*(1-(g.endGlow||0))})`);fg.addColorStop(1,'rgba(200,200,194,0)');ctx.fillStyle=fg;ctx.fillRect(fx-fr,fy-fr,2*fr,2*fr)}
 // polvere
 ctx.fillStyle='rgba(225,230,230,0.5)';
 for(let i=0;i<60;i++){const par=0.6+hash(i+11)*0.7,px=(((hash(i)*1400-g.camX*par+g.time*(3+hash(i+3)*8))%(W/sc+60))+(W/sc+60))%(W/sc+60),
  py=(hash(i+99)*VH+Math.sin(g.time*0.5+i)*6)%VH;ctx.globalAlpha=0.12+hash(i+5)*0.3;const z=(0.6+hash(i+7)*1.4)*dpr;ctx.fillRect(px*sc,py*sc,z,z)}
 ctx.globalAlpha=1;
 // grana
 if(!lowFx){if(!grain)makeGrain();
 ctx.save();ctx.globalAlpha=0.11+0.09*k+g.noiseLvl*0.12;ctx.translate(-Math.random()*128,-Math.random()*128);ctx.fillStyle=grain;ctx.globalCompositeOperation='overlay';ctx.fillRect(0,0,W+128,H+128);ctx.restore()}
 // vignetta di tensione
 const P=g.P,px=(focusX(g)-g.camX)*sc+ox,py=(P.y+12-g.camY)*sc+oy,R=Math.hypot(W,H),pu=1+0.05*g.pulse*(0.4+k);
 const inner=R*lerp(lerp(0.46,0.3,gloom),0.15,Math.pow(k,0.9))*pu,outer=R*lerp(lerp(0.8,0.62,gloom),0.34,Math.pow(k,0.9))*pu;
 const vg=ctx.createRadialGradient(px,py,inner,px,py,outer);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${Math.min(0.97,0.78+0.12*gloom+0.2*k)*(1-0.9*(g.endGlow||0))})`);
 ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(k>0.55){ctx.fillStyle=`rgba(120,20,16,${(k-0.55)*0.22*g.pulse})`;ctx.fillRect(0,0,W,H)}
 if(g.endGlow>0){ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=`rgba(255,176,104,${0.03*g.endGlow})`;ctx.fillRect(0,0,W,H);ctx.restore()}
 ctx.setTransform(sc,0,0,sc,-g.camX*sc+ox,-g.camY*sc+oy);for(const m of g.mech)if(m.impl.drawTop)m.impl.drawTop(ctx,g,m.s);ctx.setTransform(1,0,0,1,0,0);
 // barra tensione, sottile
 if(g.state!=='ending'){const bw=110*dpr,bx=(W-bw)/2,by=20*dpr;ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(bx,by,bw,2.5*dpr);
 ctx.fillStyle=k>0.6?`rgba(194,87,74,${0.5+0.4*g.pulse})`:`rgba(232,201,143,${0.3+0.3*g.pulse})`;ctx.fillRect(bx,by,bw*k,2.5*dpr);}
 if(g.state==='cine'&&g.cine==='risveglio'){
  // sfocatura calda quando gli occhi si aprono, poi palpebre che si alzano
  if(g.haze>0.005){ctx.save();ctx.globalCompositeOperation='screen';const hz=ctx.createRadialGradient(W/2,H*0.62,0,W/2,H*0.62,Math.hypot(W,H)*0.6);hz.addColorStop(0,`rgba(190,180,165,${g.haze})`);hz.addColorStop(1,`rgba(60,58,54,${g.haze*0.5})`);ctx.fillStyle=hz;ctx.fillRect(0,0,W,H);ctx.restore()}
  if(g.lid>0.01&&g.lid<0.995){const cy=H*0.7,ht=g.lid*cy,hb=g.lid*(H-cy),e=H*0.12;
   const tg=ctx.createLinearGradient(0,ht-1,0,ht+e);tg.addColorStop(0,'rgba(0,0,0,0.96)');tg.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle='#000';ctx.fillRect(0,0,W,ht);ctx.fillStyle=tg;ctx.fillRect(0,ht-1,W,e+1);
   ctx.fillStyle='#000';ctx.fillRect(0,H-hb,W,hb);const bg2=ctx.createLinearGradient(0,H-hb+1,0,H-hb-e);bg2.addColorStop(0,'rgba(0,0,0,0.96)');bg2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg2;ctx.fillRect(0,H-hb-e,W,e+1)}}
 if(g.state==='exit'&&g.ch===1)drawWatcher(g);
 if(g.fade>0){
  if((g.iris&&g.state==='play')||g.state==='exit'){
   // apertura a iris: la luce si riapre attorno a te come un respiro
   const e=1-g.fade,ee=e*e*(3-2*e),Rm=Math.hypot(W,H),r0=Rm*0.9*ee,px2=(focusX(g)-g.camX)*sc+ox,py2=(g.P.y+12-g.camY)*sc+oy;
   const ig=ctx.createRadialGradient(px2,py2,Math.max(0,r0*0.35),px2,py2,r0+Rm*0.12);
   ig.addColorStop(0,'rgba(0,0,0,0)');ig.addColorStop(1,'rgba(0,0,0,1)');
   ctx.fillStyle=ig;ctx.fillRect(0,0,W,H);
   ctx.fillStyle=`rgba(0,0,0,${Math.max(0,1-e*2.2)*0.5+(g.state==='exit'?sstep(0.8,1,g.fade)*0.5:0)})`;ctx.fillRect(0,0,W,H);if(g.state==='exit'&&g.fade>0.8){ctx.fillStyle=`rgba(0,0,0,${sstep(0.8,1,g.fade)})`;ctx.fillRect(0,0,W,H)}}
  else{ctx.fillStyle=`rgba(0,0,0,${g.fade})`;ctx.fillRect(0,0,W,H)}}
 else if(g.iris)g.iris=0;
  if(g.fadeW>0){ctx.fillStyle=`rgba(240,242,238,${g.fadeW})`;ctx.fillRect(0,0,W,H)}
}

/* ===== Fine del capitolo 1: la città si spegne e un occhio si apre nel cielo ===== */
function drawWatcher(g){
 const a=g.stT,op=sstep(3,7.5,a);if(op<=0)return;
 const s=H/VH,vw=W/s,ex=vw*0.7,ey=70,px=(g.P.x+6-g.camX)*sc/s,t=g.time;
 ctx.save();ctx.setTransform(s,0,0,s,0,0);
 const dk=ctx.createLinearGradient(0,0,0,VH);dk.addColorStop(0,`rgba(0,0,0,${0.62*op})`);dk.addColorStop(1,`rgba(0,0,0,${0.2*op})`);ctx.fillStyle=dk;ctx.fillRect(0,0,vw,VH);
 const open=sstep(4.2,7.6,a);
 if(open>0.02){
  const rw=64,rh=34*open,tw=Math.sin(t*37)*Math.max(0,Math.sin(t*0.9)-0.93)*14;   // ogni tanto un tic
  // nebbia scura attorno
  const fog=ctx.createRadialGradient(ex,ey,20,ex,ey,170);fog.addColorStop(0,`rgba(0,0,0,${0.5*op})`);fog.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=fog;ctx.fillRect(0,0,vw,VH);
  const lid=(k)=>{ctx.beginPath();ctx.moveTo(ex-rw,ey+3);ctx.bezierCurveTo(ex-rw*0.5,ey-rh*1.45*k,ex+rw*0.35,ey-rh*1.5*k,ex+rw,ey-2);ctx.bezierCurveTo(ex+rw*0.45,ey+rh*1.15,ex-rw*0.4,ey+rh*1.25,ex-rw,ey+3);ctx.closePath()};
  // palpebre pesanti e rughe
  ctx.strokeStyle=`rgba(0,0,0,${0.32*op})`;ctx.lineWidth=2.2;for(let i=1;i<=2;i++){ctx.beginPath();ctx.moveTo(ex-rw*(1+0.05*i),ey+2-i*3);ctx.bezierCurveTo(ex-rw*0.4,ey-rh*(1.55+0.28*i),ex+rw*0.3,ey-rh*(1.6+0.28*i),ex+rw*(1+0.06*i),ey-3-i*2);ctx.stroke()}
  ctx.save();lid(1);ctx.clip();
  const sc2=ctx.createRadialGradient(ex,ey,6,ex,ey,rw*1.05);sc2.addColorStop(0,'#aaa594');sc2.addColorStop(0.6,'#807c6c');sc2.addColorStop(1,'#26231e');ctx.fillStyle=sc2;ctx.fillRect(ex-rw-4,ey-rh*2,rw*2+8,rh*4);
  // vene: rami irregolari dagli angoli
  ctx.lineCap='round';
  for(let i=0;i<16;i++){const side=i%2?1:-1,y0=ey+(hash(i*2.3)-0.5)*rh*0.8;let x=ex+side*rw*1.02,y=y0;ctx.strokeStyle=`rgba(${70+hash(i)*40|0},14,12,${0.5+0.3*hash(i+9)})`;ctx.lineWidth=0.5+hash(i*5)*0.8;ctx.beginPath();ctx.moveTo(x,y);
   for(let k=0;k<5;k++){x-=side*(7+hash(i*7+k)*8);y+=(hash(i*3+k*1.7)-0.5)*9+(y0-ey)*0.05;ctx.lineTo(x,y)}ctx.stroke()}
  const dx=clamp((px-ex)/vw*36,-22,22)+tw,dy=3+Math.sin(t*0.7)*1.2,ir=21,pr=9+7*sstep(8,10.5,a)+Math.sin(t*5)*0.8;
  // iride spenta e cinerea, striata
  const ig=ctx.createRadialGradient(ex+dx,ey+dy,pr*0.6,ex+dx,ey+dy,ir);ig.addColorStop(0,'#1a1712');ig.addColorStop(0.55,'#54513f');ig.addColorStop(1,'#15130f');ctx.fillStyle=ig;ctx.beginPath();ctx.arc(ex+dx,ey+dy,ir,0,6.2832);ctx.fill();
  ctx.strokeStyle='rgba(10,8,6,0.55)';ctx.lineWidth=0.6;for(let i=0;i<24;i++){const an=i/24*6.2832;ctx.beginPath();ctx.moveTo(ex+dx+Math.cos(an)*pr,ey+dy+Math.sin(an)*pr);ctx.lineTo(ex+dx+Math.cos(an)*ir,ey+dy+Math.sin(an)*ir);ctx.stroke()}
  ctx.fillStyle='#000';ctx.beginPath();ctx.arc(ex+dx,ey+dy,pr,0,6.2832);ctx.fill();
  // riflesso umido: un filo, non un punto
  ctx.strokeStyle='rgba(235,235,225,0.28)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(ex+dx,ey+dy,ir*0.72,3.6,4.5);ctx.stroke();
  // ombra della palpebra superiore sopra il bulbo
  const sh=ctx.createLinearGradient(0,ey-rh*1.2,0,ey);sh.addColorStop(0,'rgba(0,0,0,0.85)');sh.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=sh;ctx.fillRect(ex-rw-4,ey-rh*1.6,rw*2+8,rh*1.6);
  ctx.restore();
  ctx.strokeStyle='rgba(0,0,0,0.9)';ctx.lineWidth=2.4;lid(1);ctx.stroke();
  ctx.strokeStyle='rgba(120,30,26,0.35)';ctx.lineWidth=0.8;ctx.beginPath();ctx.moveTo(ex-rw+2,ey+4);ctx.bezierCurveTo(ex-rw*0.4,ey+rh*1.2,ex+rw*0.45,ey+rh*1.1,ex+rw-2,ey-1);ctx.stroke();
 }
 ctx.restore();
}

const Splash={on:true,t0:performance.now(),items:null};
function splashPose(t){const b=Math.sin(t*1.5),o={},look=sstep(0.55,0.85,Math.sin(t*0.33)*0.5+0.5);
 o.hipY=-8.4+b*0.15;o.lean=0.1+0.02*b;o.fx0=-1.4;o.fy0=0;o.fx1=1.6;o.fy1=0;
 o.hx0=3.6;o.hy0=-13.4+b*0.2;o.hx1=2.4;o.hy1=-12.8;o.headT=0.22-0.42*look;o.chest=1+0.03*b;return o}
// dopo la fine del gioco: in piedi, braccia lungo i fianchi, sguardo verso l'alto
function splashPoseFree(t){const b=Math.sin(t*1.2),o={};o.hipY=-8.4+b*0.12;o.lean=0.02;o.fx0=-1.4;o.fy0=0;o.fx1=1.6;o.fy1=0;
 o.hx0=2.2+Math.sin(t*0.8)*0.3;o.hy0=-9.6;o.hx1=-0.8;o.hy1=-9.8;o.headT=-0.28+0.06*Math.sin(t*0.3);o.chest=1+0.03*b;return o}
function renderSplash(){
 const t=(performance.now()-Splash.t0)/1000,s=H/VH,vw=W/s,cx=vw/2,gy=236,intro=clamp(t/3.5,0,1);
 if(!Splash.items){const r=rng(31);Splash.items=[];for(let i=0;i<30;i++)Splash.items.push({u:r(),x:0,s:0.7+r()*0.45,sd:r(),m:Math.floor(r()*4),hat:Math.floor(r()*5),neck:r(),hair:r()<0.5,far:i<14})}
 // lampione che sfarfalla, con un blackout ogni tanto
 let on=0.84+0.08*Math.sin(t*13)*Math.sin(t*7.3)+0.06*Math.sin(t*41);const cyc=(t+3)%9;
 const fin=!!Store.d.done[8];
 if(cyc>6.6&&cyc<7.9&&!fin)on=(cyc<6.72||(cyc>6.86&&cyc<6.93))?0.45:0.02;
 if(fin)on=0.95+0.05*Math.sin(t*0.7);
 ctx.setTransform(1,0,0,1,0,0);
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#060808');bg.addColorStop(0.72,fin?'#2a2019':'#0c0f10');bg.addColorStop(1,'#020303');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 const lx=cx+26,ly=gy-66,bx=lx-5;
 ctx.setTransform(s,0,0,s,0,0);
 ctx.save();ctx.globalCompositeOperation='lighter';
 let gr=ctx.createRadialGradient(bx,ly,0,bx,ly,180);gr.addColorStop(0,`rgba(255,214,150,${0.32*on})`);gr.addColorStop(0.35,`rgba(255,200,140,${0.09*on})`);gr.addColorStop(1,'rgba(255,200,140,0)');ctx.fillStyle=gr;ctx.fillRect(bx-180,ly-180,360,360);
 const cg=ctx.createLinearGradient(0,ly,0,gy);cg.addColorStop(0,`rgba(255,226,170,${0.2*on})`);cg.addColorStop(1,`rgba(255,226,170,${0.05*on})`);
 ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(bx-3,ly);ctx.lineTo(bx+3,ly);ctx.lineTo(bx+50,gy);ctx.lineTo(bx-62,gy);ctx.closePath();ctx.fill();
 ctx.restore();
 // la folla: volti pallidi che emergono dal buio e guardano il bambino
 const s2=s*0.8,vw2=W/s2,c2=vw2/2,fg={P:{x:c2-6},camX:0,time:t,k:0.25+0.6*(1-on)};
 const lf={mode:'far',par:1},lm={mode:'mid',par:1},eyes=[];
 for(const it of Splash.items){
  const gap=Math.min(70,vw2*0.17),half=c2-gap+40,u=it.u;it.x=u<0.5?c2-gap-(0.5-u)*2*half:c2+gap+(u-0.5)*2*half;
  const s3=it.far?it.s*0.75:it.s,yOff=it.far?-8:0;
  ctx.setTransform(s2,0,0,s2,0,(gy-4+yOff)*s-302*s2);
  const lit=clamp(1-Math.abs(it.x-c2)/(vw2*0.55),0,1);
  ctx.globalAlpha=intro*(it.far?0.45:0.85)*(0.35+0.65*lit)*(0.1+0.9*on)*(fin?0.3:1);
  const keep=it.s,ga=ctx.globalAlpha;it.s=s3;ctx.globalAlpha=1;drawHuman(it,it.far?lf:lm,fg,ga/(it.far?0.6:0.88));ctx.globalAlpha=ga;it.s=keep;
  const nk=(it.far?4:4+it.neck*5)*s3;eyes.push([it.x,302-62*s3-nk-6*s3-1.3*s3,s3,it.far,(gy-4+yOff)*s-302*s2]);
 }
 ctx.globalAlpha=1;
 if(on<0.2){ctx.save();ctx.globalCompositeOperation='lighter';
  for(const e of eyes){ctx.setTransform(s2,0,0,s2,0,e[4]);const fl=0.6+0.4*Math.sin(t*20+e[0]);
   ctx.fillStyle=`rgba(255,${e[3]?150:180},${e[3]?130:160},${0.75*fl*intro})`;
   for(const sd of[-1,1]){ctx.beginPath();ctx.arc(e[0]+sd*2.1*e[2]+(c2>e[0]?0.6:-0.6)*e[2],e[1],0.75*e[2],0,6.2832);ctx.fill()}}
  ctx.restore()}
 // terreno, erba, lampione
 ctx.setTransform(s,0,0,s,0,0);ctx.fillStyle='#030404';ctx.fillRect(-10,gy,vw+20,VH-gy+10);
 for(let i=0;i<vw/3.5;i++){const h=1.5+hash(i*1.7)*5;ctx.fillRect(i*3.5,gy-h,1.3,h+1)}
 {const D='#030404';ctx.fillStyle=D;ctx.strokeStyle=D;ctx.lineCap='round';ctx.lineJoin='round';
  // basamento e palo rastremato con anelli
  ctx.fillRect(lx-5.5,gy-4,11,4);ctx.fillRect(lx-4,gy-7.4,8,3.4);
  ctx.beginPath();ctx.moveTo(lx-2.4,gy-7);ctx.lineTo(lx+2.4,gy-7);ctx.lineTo(lx+1.2,ly+3);ctx.lineTo(lx-1.2,ly+3);ctx.closePath();ctx.fill();
  ctx.fillRect(lx-3,gy-20,6,1.5);ctx.fillRect(lx-2.5,gy-40,5,1.2);ctx.fillRect(lx-2,ly+3,4,1.6);
  // braccio curvo che regge la lanterna
  ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(lx,ly+4);ctx.bezierCurveTo(lx,ly-5,lx-2,ly-8,lx-5,ly-8);ctx.stroke();
  // lanterna: cappello, vetro che brilla, base
  ctx.beginPath();ctx.moveTo(lx-10,ly-3.4);ctx.lineTo(lx,ly-3.4);ctx.lineTo(lx-2.4,ly-7);ctx.lineTo(lx-7.6,ly-7);ctx.closePath();ctx.fill();
  ctx.fillRect(lx-5.6,ly-9.2,1.2,2.4);
  const lg=on>0.3?`rgba(255,${200+40*on|0},${140+50*on|0},${0.35+0.65*on})`:'#15181a';
  ctx.fillStyle=lg;ctx.fillRect(lx-8.6,ly-3.2,7.2,7.4);
  if(on>0.5){ctx.fillStyle=`rgba(255,248,228,${0.85*(on-0.4)})`;ctx.fillRect(lx-7,ly-1.4,4,4)}
  ctx.strokeStyle=D;ctx.lineWidth=0.8;ctx.strokeRect(lx-8.6,ly-3.2,7.2,7.4);
  ctx.beginPath();ctx.moveTo(lx-5,ly-3.2);ctx.lineTo(lx-5,ly+4.2);ctx.stroke();
  ctx.fillStyle=D;ctx.beginPath();ctx.moveTo(lx-9.4,ly+4.2);ctx.lineTo(lx-0.6,ly+4.2);ctx.lineTo(lx-2,ly+6.4);ctx.lineTo(lx-8,ly+6.4);ctx.closePath();ctx.fill();
  // falene attorno alla luce
  if(on>0.3){for(let i=0;i<3;i++){const a=t*(1.6+i*0.7)+i*2.1,rr=7+i*3+Math.sin(t*0.9+i)*2;
   ctx.fillStyle=`rgba(255,235,200,${0.55*on*intro})`;ctx.fillRect(lx-5+Math.cos(a)*rr,ly+1+Math.sin(a*1.3)*rr*0.7,0.9,0.9)}}}
 // il bambino
 ctx.save();ctx.translate(cx-6,gy);ctx.scale(1.3,1.3);
 drawRig(fin?splashPoseFree(t):splashPose(t),'#050606','#030404',`rgba(230,214,180,${0.12+0.25*on})`,{sw:Math.sin(t*0.9)*0.04,hd:Math.sin(t*1.3)*0.15},{t,k:0.3+0.4*(1-on)});
 ctx.restore();
 // cenere che cade
 for(let i=0;i<70;i++){const px=((hash(i)*vw+Math.sin(t*0.4+i)*10)%vw+vw)%vw,py=(hash(i+50)*VH+t*(5+hash(i+9)*9))%VH;
  const near=clamp(1-Math.hypot(px-lx,py-ly)/140,0,1);ctx.fillStyle=`rgba(225,220,205,${(0.08+0.5*near*on)*intro})`;ctx.fillRect(px,py,0.7+hash(i+3)*0.8,0.7+hash(i+3)*0.8)}
 ctx.setTransform(1,0,0,1,0,0);
 // nebbia bassa
 for(let i=0;i<5;i++){const fx=((i*0.27+t*0.006*(1+i%3))%1)*(W+600)-300,fy=H*(0.66+0.08*(i%3)),fr=H*0.4;
  const f=ctx.createRadialGradient(fx,fy,0,fx,fy,fr);f.addColorStop(0,'rgba(170,180,185,0.07)');f.addColorStop(1,'rgba(170,180,185,0)');ctx.fillStyle=f;ctx.fillRect(fx-fr,fy-fr,2*fr,2*fr)}
 // battito: la vignetta pulsa
 const p=(t*1.1)%1,beat=Math.exp(-p*12)+0.7*(p>0.2?Math.exp(-(p-0.2)*12):0);
 const R=Math.hypot(W,H),vx=cx*s,vy=(gy-30)*s,vg=ctx.createRadialGradient(vx,vy,R*(0.1+0.015*beat),vx,vy,R*(0.55+0.02*beat));
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.96)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=`rgba(110,16,12,${0.05*beat+0.04*(1-on)})`;ctx.fillRect(0,0,W,H);
 if(!grain)makeGrain();
 ctx.save();ctx.globalAlpha=0.09;ctx.translate(-Math.random()*128,-Math.random()*128);ctx.fillStyle=grain;ctx.globalCompositeOperation='overlay';ctx.fillRect(0,0,W+128,H+128);ctx.restore();
 if(intro<1){ctx.fillStyle=`rgba(0,0,0,${1-intro})`;ctx.fillRect(0,0,W,H)}
}
function enterGame(){
 if(!Splash.on)return;Splash.on=false;Snd.init();Snd.boom(0.9);setTimeout(()=>Snd.beat(0.5),500);
 $('splash').classList.add('out');
 setTimeout(()=>{document.body.classList.remove('splash');openMenu()},1200);
}
$('splash').addEventListener('click',enterGame);
// ritorno alla schermata iniziale (la partita in corso resta in pausa e si può riprendere)
function showSplash(){menu.classList.remove('open');paused=true;Input.clear();hideTut();{const c=$('card');c.classList.remove('on','end')}
 Splash.on=true;Splash.t0=performance.now();$('splash').classList.remove('out');document.body.classList.add('splash');Snd.music(true);Snd.chapMusic(0)}
$('bHome').onclick=showSplash;
function camTarget(g){const P=g.P,vw=W/sc,L=g.L;let tx=(g.state==='cine'&&g.cine==='mostro'?focusX(g):P.x+6+P.face*Math.min(36,vw*0.07))-vw/2;
 if(g.focus&&g.focus.k>0)tx=lerp(tx,g.focus.x-vw*0.5,g.focus.k);
 // sala dell'occhio: la camera guarda un po' avanti verso il muro (raggio e occhio), ma il bambino resta ben visibile:
 // su schermi stretti (telefono) sta al centro, su schermi larghi un po' a sinistra
 {const bm=g.mech.find(q=>q.name==='boss');if(bm){const s=bm.s;if(MECH.boss.focus(s))tx=s.xe+36-vw*0.72;else if(P.x>s.arena&&s.state!=='dead'){const f=lerp(0.5,0.4,clamp((vw-300)/400,0,1));tx=P.x+6-vw*f}}}return L.w*T<vw?(L.w*T-vw)/2:clamp(tx,0,L.w*T-vw+Math.min(0.2*vw,100))}
function camera(dt,snap){
 const g=G,P=g.P,vh=H/sc,L=g.L,tx=camTarget(g);
 g.camX=snap?tx:g.camX+(tx-g.camX)*(1-Math.exp(-(g.focus?8:4)*dt));
 const bh=inWell(L,P.x+6,70)?L.h*T:Math.min(L.h,15)*T,fd=g.death&&g.death.type==='fall'&&vh<bh?sstep(0,0.6,g.death.t||0)*50:0,ty=(vh>=bh?(bh-vh)/2:clamp(P.y-vh*0.62,0,bh-vh))+fd;
 if(snap)g.camY=ty;else{const d=ty-g.camY,dz=vh*0.12,ex=Math.abs(d)>dz?d-Math.sign(d)*dz:0;g.camY+=ex*(1-Math.exp(-2.2*dt))}
}

/* ===== UI: menu capitoli ===== */
const menu=$('menu');let paused=true;
function buildMenu(){
 const list=$('list');list.innerHTML='';
 SLOTS.forEach((s,i)=>{
  const def=CHAPTERS[i],ready=!!(def&&def.build),open=ready&&i<Store.d.unlocked,id=i+1;
  const d=document.createElement('div');d.className='ch'+(open?'':' lock');
  const cp=Store.d.cp[id]||0,n=def?def.build().cps.length:0;
  const prog=L(!ready?'in arrivo':(Store.d.done[id]?'completato':(cp?'checkpoint':(open?'nuovo':'bloccato'))))+(ready&&!Store.d.done[id]&&cp?' '+(cp+1)+'/'+n:'');
  d.innerHTML='<button class="main" '+(open?'':'disabled')+'><span class="n">'+ROMAN[i]+'</span><span class="t">'+L(s[0])+'</span><span class="s">'+L(s[1])+'</span><span class="p">'+prog+'</span></button>';
  if(open){d.querySelector('.main').onclick=()=>startChapter(i,true);
   if(cp||Store.d.done[id]){const r=document.createElement('button');r.className='redo';r.textContent=L('da capo');r.onclick=()=>{Store.d.cp[id]=0;Store.d.snap[id]=null;Store.save();startChapter(i,false)};d.appendChild(r)}}
  list.appendChild(d);
 });
 $('bAud').textContent=L('Audio: '+(Snd.on?'on':'off'));
 $('bGo').textContent=L(G?'Riprendi':'Continua');
}
function openMenu(note){hideTut();Snd.music(true);Snd.chapMusic(0);{const c=$('card');c.classList.remove('on','end')}paused=true;Input.clear();$('note').textContent=note||'';buildMenu();$('bShare').style.display=(Store.d.done&&CHAPTERS.length&&CHAPTERS.every((c,i)=>Store.d.done[i+1]))?'':'none';menu.classList.add('open')}
function closeMenu(){menu.classList.remove('open');paused=false;last=performance.now();if(G){Snd.music(false);Snd.chapMusic(G.ch)}}
$('bShare').onclick=()=>{const u=location.href.split('#')[0],tx='Respiro, un gioco sull\'ansia e sul respiro';try{if(navigator.share){navigator.share({title:'Respiro',text:tx,url:u}).catch(()=>{});return}}catch(e){}try{navigator.clipboard.writeText(u);$('note').textContent=L('Link copiato')}catch(e){}};
$('bMenu').onclick=()=>G&&!paused?openMenu():closeMenu();
$('bGo').onclick=()=>{if(G)closeMenu();else startChapter(Math.min(Store.d.last,Store.d.unlocked-1,CHAPTERS.length-1),true)};
$('bAud').onclick=()=>{Snd.init();Snd.setOn(!Snd.on);syncSnd()};
$('bSnd').onclick=()=>{Snd.init();Snd.setOn(!Snd.on);syncSnd()};
function syncSnd(){$('sndW').style.display=Snd.on?'':'none';$('bAud').textContent=L('Audio: '+(Snd.on?'on':'off'))}
let rc=0;$('bReset').onclick=function(){if(!rc){this.textContent=L('Conferma azzera');rc=setTimeout(()=>{rc=0;this.textContent=L('Azzera progressi')},3000)}
 else{clearTimeout(rc);rc=0;this.textContent=L('Azzera progressi');Store.reset();G=null;buildMenu()}};

/* ===== Eventi input ===== */
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
 if(paused)return;if(G&&G.time>1.8)hideTut();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const left=e.clientX<innerWidth/2,n=performance.now();
 if(left)Input.ptrs.set(e.pointerId,{role:'move',ox:e.clientX,x:e.clientX,ax:0,t0:n,lm:n,moved:false,sx:e.clientX,sy:e.clientY});
 else{Input.ptrs.set(e.pointerId,{role:'act'});Input.press=true}
});
cv.addEventListener('pointermove',e=>{
 const p=Input.ptrs.get(e.pointerId);if(!p||p.role!=='move')return;
 if(Math.abs(e.clientX-p.x)>2)p.lm=performance.now();p.x=e.clientX;
 let dx=p.x-p.ox;if(Math.abs(dx)>48){p.ox=p.x-Math.sign(dx)*48;dx=p.x-p.ox}
 if(Math.hypot(p.x-p.sx,e.clientY-p.sy)>14)p.moved=true;
 p.ax=Math.abs(dx)<7?0:Math.sign(dx)*lerp(0.6,1,clamp((Math.abs(dx)-7)/20,0,1));   // zona morta piccola: il passo parte subito
});
const up=e=>{const p=Input.ptrs.get(e.pointerId);if(p&&p.role==='move'&&!p.moved&&performance.now()-p.t0<200)Input.press=true;Input.ptrs.delete(e.pointerId)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{
 if(Splash.on){if(!e.repeat&&!/^(Shift|Control|Alt|Meta)/.test(e.key))enterGame();e.preventDefault();return}
 if(e.code==='Escape'||e.code==='KeyP'){if(G&&!paused)openMenu();else if(G)closeMenu();return}
 if(paused)return;
 if(e.code==='KeyM'){Snd.init();Snd.setOn(!Snd.on);syncSnd();return}
 if(!e.repeat){if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')Input.press=true;if(e.code==='KeyE'||e.code==='Enter'||e.code==='KeyF')Input.act=true}
 if(G&&G.time>1.8)hideTut();
 Input.keys[e.code]=true;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();
});
addEventListener('keyup',e=>{Input.keys[e.code]=false});
addEventListener('blur',()=>Input.clear());
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,150));
document.addEventListener('visibilitychange',()=>{if(Snd.ctx){document.hidden?Snd.ctx.suspend():Snd.ctx.resume()}
 if(Snd.keep){if(document.hidden)Snd.keep.pause();else Snd.keep.play().catch(()=>{})}
 if(document.hidden&&G&&!paused)openMenu()});

/* ===== Loop ===== */
let last=performance.now(),acc=0,perfS=0,perfN=0,perfT=performance.now()+3000;
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min(0.1,(now-last)/1000);last=now;
 // se il dispositivo fatica, abbassa la risoluzione per mantenere i comandi pronti
 // 1) abbassa la risoluzione, 2) se ancora non basta spegne gli effetti a schermo intero (grana, nebbia extra, tinta dell'alba)
 if(G&&!paused&&dt<0.25){perfS+=dt;perfN++;if(perfN>=40){const avg=perfS/perfN;perfS=0;perfN=0;if(avg>0.024&&now>perfT&&quality<3){setQuality(quality+1);perfT=now+2000}}}
 // passo fisso a 120Hz, con un ultimo passo parziale: la simulazione avanza esattamente di dt a ogni frame (niente scatti su display a 144Hz)
 if(G&&!paused){acc+=dt;let n=0;while(acc>=DT&&n<6){step(DT);acc-=DT;n++;if(!G)break}if(acc>DT*2)acc=0;   // al massimo 6 passi per frame: su un telefono lento il gioco rallenta invece di bloccarsi
  if(G&&acc>0.0005){step(acc);acc=0}if(G){camera(dt);Snd.tick(G)}}
 render();
}
document.body.classList.add('splash');
{let q0=0;try{const m=/[?&]q=([0-3])\b/.exec(location.search);if(m)q0=+m[1];else if('deviceMemory' in navigator){const dm=navigator.deviceMemory;q0=dm<=2?2:dm<=3?1:0}}catch(e){}setQuality(q0)}
{const nav=((navigator.language||'en')+'').slice(0,2).toLowerCase();setLang(Store.d.lang||(LANGS.includes(nav)?nav:'en'))}
document.querySelectorAll('#langs button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
syncSnd();buildMenu();requestAnimationFrame(frame);
// installabile e giocabile offline (solo su http/https, non da file://)
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
if(/[?&#]debug\b/.test(location.search+location.hash))window.__r={get G(){return G},Input,start:startChapter,step,Store,CHAPTERS,closeMenu,collapse,Snd,setQuality,get quality(){return quality}};
})();
