# Roadmap

> Elenco del codice da scrivere. Modello: **una milestone = una GitHub Milestone = N issue = N PR**
> (una issue = una PR = un commit squash). Ogni sezione `## Milestone N` è **bespoke**; le issue si
> implementano con `/metodo:pr <issue-number>`, mai inline da questo file.
>
> Due modi per aggiungere una milestone. Il **percorso bespoke**: si scrive una sezione
> `## Milestone N` qui sotto, poi `/metodo:milestone <N>` la semina — è la strada per tutto ciò che è
> pianificato in anticipo. Il **percorso rapido**: `/metodo:milestone <nome-template>` istanzia un
> blueprint del plugin `metodo` e lo **accoda** come milestone successiva, per i
> blueprint a cui si arriva a metà progetto e mai contro una sezione già scritta qui, dove creerebbe
> un doppione un numero più avanti.
>
> **Le regole di stima.** Una milestone di **sistema** vale **una giornata**, tranne le fondamenta,
> che valgono **mezza giornata** se il progetto parte dal template, perché il template porta già la
> base che costruirebbero. La **messa online** vale **due giornate** anche partendo dal template: è
> lì che il sito finito si prova per intero, e i difetti che ci emergono il template non li toglie.
> Il **front-end** si conta **mezza giornata per pagina**; una pagina già fatta da rifare su un
> design nuovo conta come nuova, fuori dalla stima già detta. Le **funzionalità con logica** si
> stimano a giudizio, per milestone: dopo le prime 3–5 milestone chiuse il resto si riconta al ritmo
> misurato, e la stima detta resta il tetto. Sono tutte **sforzo minimo** — le giornate
> effettivamente maturate si consolidano a fine periodo. Si stima
> per milestone, mai per sotto-task: sommare le stime dei sotto-task compra precisione apparente e
> costa accuratezza vera.
> La stima, che è un'offerta nel sistema e non un file di questo repo, è derivata dalla colonna
> `gg` qui sotto e non si scrive mai prima.

## Status

| # | Milestone | Fase | gg | Status |
|---|---|:-:|:-:|---|
| 1 | Il pannello dei contenuti | 1 | 8 | 🟡 seeded |
| | **TOTALE** | | **8** | |

<!-- Legenda: 🔲 planned (non ancora seminata) · 🟡 seeded (issue aperte su GitHub) · 🟢 done (Milestone GitHub chiusa) -->

## Dipendenze

```text
1 (Il pannello dei contenuti)
 └→ nessuna milestone dopo: chiusa questa, la roadmap torna impalcatura per i progetti
```

## Milestone 1 — Il pannello dei contenuti

**Fonte:** bespoke, dalla sonda di #289
**GitHub Milestone:** #3 (https://github.com/Elia97/vetrina/milestone/3)
**Fase 1** · **8 gg**

Il template ha un pannello dei contenuti suo: chi scrive entra con un link via email, modifica testi,
immagini, liste e voci delle collection in moduli generati dagli schemi Zod, salva su un ramo
`content/` con la GitHub App del sito e pubblica con una PR che si unisce da sola a CI verde. Il
codice sta in un pacchetto npm con la sua repo interna, e ogni sito nato dal template lo ha da subito.

Le issue nascono nella repo del codice. Qui si seminano la 1.1, che crea la repo del pacchetto, e la
1.6, che porta il pannello nel template; le voci 1.2–1.5 sono codice del pacchetto, e si seminano
nella sua repo dalla roadmap che la 1.1 le dà. I generatori `gen:section` e `gen:collection` stanno
in officina (`officina gen …`): la loro parte è lavoro di officina, e la 1.6 ne aspetta la release.
Le 8 giornate sono della milestone intera, in tutte e tre le repo.

### L'esito della sonda

La sonda, sul ramo `sonda/289-pannello-contenuti` che non entra in `main`, ha provato le due parti
più rischiose su una repo di prova con una GitHub App installata sulla sola repo. Si procede con il
pannello e non si torna a Keystatic: entrambe reggono, e i difetti trovati si correggono nel
pacchetto.

- **Il modulo dallo schema.** I campi nascono dallo schema Zod 4 della hero e da `common.ts`: testo,
  area di testo, scelta, immagine, CTA e liste di oggetti con aggiungi, togli e riordina, con le
  etichette da `.meta()`. L'Action valida con lo stesso schema, e un collegamento `javascript:` si
  ferma lì.
- **Il YAML.** Con l'API Document di `yaml` un file salvato senza modifiche resta identico byte per
  byte. Il solo `toString()` della libreria non basta: normalizza gli spazi prima di un commento in
  coda alla riga, quindi un valore cambiato si sostituisce nel testo originale al suo intervallo, e
  un elemento di lista uguale a uno esistente ne riusa il nodo, altrimenti quello spostato prende le
  virgolette del vicino.
- **Il salvataggio con la GitHub App.** Il commit su `content/pannello` lo firma GitHub, con autore
  il bot dell'App; un salvataggio sullo SHA superato torna 409 e il pannello lo rifiuta. Lo stesso
  SHA, quello del blob di git, protegge anche la scrittura locale.
- **Pubblica.** La PR aperta dall'App fa partire `ci` sull'evento `pull_request`, e l'unione
  automatica in squash la unisce a CI verde, 62 secondi dopo Pubblica con una CI di 49; il ramo si
  cancella all'unione. L'unione automatica si
  fida solo delle regole del ramo: con il ruleset sospeso la PR si è unita subito, senza CI.
- **In locale** il pannello scrive sui file solo da loopback, con il criterio del `loopback-guard`
  dei siti con Keystatic: un host esterno o un `X-Forwarded-For` hanno 403, anche sull'Action.

I tempi, misurati sull'orologio della sessione con l'agente: il modulo e la validazione 5 minuti, il
YAML 2, il salvataggio locale e il loopback 4, il collaudo locale 2, la repo di prova e l'App 6, il
salvataggio remoto, il 409 e Pubblica 7. Misurano la sonda, non la versione da consegnare: la stima
qui sotto è a giudizio, come vuole la regola delle funzionalità con logica. Il salvataggio remoto
dura 4,5 s il primo e 1–2,5 s la lettura della pagina.

| Sotto-task | Issue |
|---|---|
| feat(panel): il pacchetto del pannello, con la sua repo interna | #291 |
| feat(panel): il pannello nel template, con i generatori | #292 |

### 1.1 feat(panel): il pacchetto del pannello, con la sua repo interna

Il codice della sonda diventa un pacchetto npm in una repo interna nuova, con le sue release:
generatore dei campi, riscrittura del YAML, archivio locale e GitHub, pagina e Action.

Checklist:
- [ ] La repo interna con CI, release e il pacchetto pubblicato
- [ ] Il confine degli errori per un'Action che riceve un `FormData`, come `defineSafeAction` per il JSON
- [ ] I test della sonda portati nel pacchetto, con il YAML identico byte per byte
- [ ] La roadmap del pacchetto con le voci 1.2–1.5 qui sotto, da seminare nella sua repo

### 1.6 feat(panel): il pannello nel template, con i generatori

dipende da: 1.1

Aspetta anche le voci 1.3, 1.4, 1.5 e 1.7 nella repo del pacchetto (Elia97/pannello#6–#9), la 1.7
con le voci delle collection, e la release di officina in cui `gen:section` e `gen:collection`
scrivono le etichette in `.meta()` e registrano nel pannello ciò che generano.

Il template dipende dal pacchetto, e porta dal suo lato ciò che il pacchetto non può cambiare: lo
schema delle variabili, la CSP, la sitemap, le etichette degli schemi che ha già. Gli schemi usano lo
schema dell'immagine esportato dal pacchetto (Elia97/pannello#7), con l'indirizzo Cloudinary e il
testo alternativo dove serve, al posto di `image()` di Astro, che accetta solo file locali e che il
generatore dei campi non riconosce.

Checklist:
- [ ] Il pacchetto nel template, con le variabili d'ambiente nello schema di `astro:env`
- [ ] Le etichette in `.meta()` su tutti gli schemi seed, che oggi non ne hanno
- [ ] Gli schemi seed con lo schema dell'immagine del pacchetto al posto di `image()`, con il testo alternativo dove serve
- [ ] La CSP del sito che ammette Cloudinary
- [ ] Il pannello fuori dalla sitemap
- [ ] officina alla release con i generatori del pannello, provati su una sezione e una collection nuove
- [ ] La guida dei contenuti spiega il pannello, la GitHub App da creare per un sito e i suoi permessi

### Le voci del pacchetto, da seminare nella sua repo

Non diventano issue qui: le porta nella repo del pacchetto la 1.1.

#### 1.2 feat(panel): l'accesso con il link via email

dipende da: 1.1

Chi scrive mette la sua email e riceve da Brevo un link valido pochi minuti; gli indirizzi ammessi
stanno in una variabile d'ambiente del sito, senza database né password.

Checklist:
- [ ] Il link firmato, a scadenza breve e a uso singolo, e la sessione in un cookie firmato
- [ ] Pagina e Action del pannello rispondono solo a una sessione valida, in locale anche da loopback
- [ ] La pagina del pannello porta `noindex`

#### 1.3 feat(panel): i moduli di tutte le sezioni e delle collection

dipende da: 1.1

Ogni sezione è un singleton raggruppato per pagina, e in un sito con più lingue uno per sezione e per
lingua; le voci delle collection si aggiungono con l'indirizzo fissato alla creazione.

Checklist:
- [ ] Il registro delle sezioni ricavato dagli schemi, senza elenchi a mano
- [ ] Gli errori dello schema in italiano, sul campo che li ha, e il modulo che tiene quanto scritto
- [ ] Le voci delle collection: creare, modificare, togliere, con l'indirizzo che non cambia dopo

#### 1.4 feat(panel): le immagini su Cloudinary con l'upload firmato

dipende da: 1.1, 1.2, 1.3

Un campo immagine carica la foto sull'account Cloudinary del committente, con la firma da una rotta
del sito per chi ha fatto l'accesso; il sito le serve da Cloudinary.

Checklist:
- [ ] La rotta che firma l'upload, solo con una sessione valida
- [ ] Il campo con l'anteprima e il testo alternativo obbligatorio

#### 1.5 feat(panel): Salva sul ramo content/ e Pubblica con l'unione automatica

dipende da: 1.1, 1.2

Salva scrive sul ramo `content/` e mostra l'anteprima di Vercel del ramo; Pubblica apre la PR con
l'unione automatica.

Checklist:
- [ ] L'anteprima di Vercel del ramo dopo il salvataggio
- [ ] Lo stato di attesa su Salva e Pubblica, che durano secondi
- [ ] Pubblica rifiuta se il ramo principale non ha il controllo `ci` obbligatorio, perché senza regole l'unione automatica unisce subito
- [ ] Un salvataggio su una versione superata chiede di ricaricare, senza perdere il lavoro

Sovrapposizioni: la 1.3 e la 1.4 toccano lo stesso generatore dei campi, che la 1.4 estende con il
campo immagine; la 1.2, la 1.4 e la 1.5 lo stesso controllo della sessione sulle Action.
