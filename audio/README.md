# Suoni di Respiro

I file in questa cartella sono generati da `tools/gen_audio.py` (sintesi procedurale: `python3 tools/gen_audio.py`). Per usare una registrazione vera basta sovrascrivere il file con lo stesso nome (`.mp3` o `.ogg`).
Se un file manca, il gioco usa il suono sintetizzato. Volume e variazione di intonazione per suono: `SAMPLES` in game.js.
Niente vento ambientale. Brevi (sotto i 3 s tranne dove indicato), mono va bene, normalizzati senza clipping.

| file | quando suona | com'e' |
|---|---|---|
| step_stone | passo su pietra (cap. 1, 5) | passo di scarpa leggera su cemento/pietra, secco |
| step_wood | passo su legno (cap. 2, 3, 4) | passo su pavimento di legno, un poco cavo |
| step_metal | passo su metallo (cap. 6) | passo su grata/lamiera, risonante |
| step_wet | passo nell'umido (cap. 7) | passo in pozzanghera, sciacquio breve |
| step_grass | passo su erba (cap. 8) | fruscio morbido di erba/terra |
| jump | salto | breve fruscio di vestiti, 0.2 s |
| land | atterraggio | tonfo morbido di piedi, 0.2 s |
| cloth | cappotto/coperta | fruscio di stoffa, 0.5 s |
| thud | corpo a terra | colpo sordo basso |
| splash | tuffo/schizzo | schizzo d'acqua breve |
| wade | camminare nell'acqua | passo in acqua bassa |
| swim | nuotare | bracciata nell'acqua, 0.5 s |
| plunge | cadere in acqua | tuffo pesante, 1 s |
| snap | ramo/oggetto che si spezza | schiocco secco |
| debris | macerie che cadono | sassi/calcinacci, 1 s |
| click | leva, interruttore | click meccanico |
| chime | chiave presa, eco sciolto, checkpoint | campanello cristallino, 1-2 s di coda |
| boom | colpi forti (pressa, crolli, mostri) | colpo grave con coda, 1-2 s |
| crack | crepa, vetro, schianto | schianto secco brillante |
| collapse | morte per schiacciamento/crollo | crollo pesante, 1.5 s |
| rumble | rombo (muro/Custode che parte) | rombo basso, 2 s |
| creak | cigolii (cancello, ferro, travi) | cigolio lungo di metallo/legno, 1-2 s |
| drip | gocce (grotta, cap. 5) | goccia in cavita' con eco |
| clink | tintinnio metallico | metallo piccolo che tintinna |
| clock | tic tac (cap. 3, 4) | singolo tick di orologio, 0.1 s |
| rewind | riavvolgimento tempo | nastro che riavvolge, 0.6 s |
| ping | segnale breve | ping acuto pulito |
| glass | orologio schiacciato (cap. 4) | vetro che si rompe, 1 s |
| beat | battito del cuore (panico) | battito basso "dum-dum", 0.4 s |
| keys | mazzo di chiavi del Custode (cap. 6) | chiavi che tintinnano, 0.4 s, con varianti |

## Origine dei file
- Registrazioni vere: Kenney (CC0) per `step_stone`->sostituito, `jump`, `clink`, `keys`, `creak`, `chime`, `crack`, `glass`, `click`; Freesound (CC0, scaricati da te) per `step_stone`, `step_metal`, `step_wet`, `step_grass`, `step_wood`, `splash`, `wade`, `swim`, `plunge`, `thud`, `land`, `cloth`, `jump`, `debris`, `snap` (`tools/import_user_audio.py`).
- Sintetizzati (`tools/gen_audio.py`), usati solo dove manca una registrazione: nessuno al momento (restano come ripiego se togli un file).
- Ordine se rigeneri tutto: `gen_audio.py`, `import_real_audio.py`, `import_user_audio.py <wav> <kenney rpg Audio> <qvantor> <kenney impact Audio>`, `darken.py` (una volta sola: ovattato, stile Limbo).
