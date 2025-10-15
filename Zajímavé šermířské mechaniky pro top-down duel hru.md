<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# Zajímavé šermířské mechaniky pro top-down duel hru v TypeScriptu

Na základě rozsáhlého výzkumu historických šermířských technik (HEMA) a moderních herních systémů jsem připravil komplexní návrh mechanik, které budou jak historicky autentické, tak herně zajímavé a implementovatelné AI agentem.

## Základní architektura bojového systému

Finite State Machine (FSM) poskytuje ideální základ pro komplexní šermířský systém. Každý stav reprezentuje specifickou fázi boje s jasnými pravidly přechodů.

![Finite State Machine pro bojový systém šermířské hry - zobrazuje hlavní stavy a přechody mezi nimi](https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/48e2c1c20d1555e056f373c140397b23/873cec79-2241-4efb-abc6-4996dd3fccea/00715c4c.png)

Finite State Machine pro bojový systém šermířské hry - zobrazuje hlavní stavy a přechody mezi nimi

## Historické šermířské gardy jako herní mechanika

Středověké šermířství využívalo specifické základní postoje (gardy), které poskytují přirozený framework pro herní mechaniky. Každá garda má své taktické výhody:[^1][^2][^3]

![Diagram středověkých šermířských postojů pro longsword](https://user-gen-media-assets.s3.amazonaws.com/seedream_images/84bbc0a6-e255-4ff1-be1c-47fca70eee2f.png)

Diagram středověkých šermířských postojů pro longsword

**Vom Tag (Střecha)** - Vysoká garda nad hlavou, ideální pro silné útoky shora (Oberhau)[^3][^4]
**Ochs (Býk)** - Špička mířící k obličeji, perfektní pro bodné útoky (Stich)[^5][^3]
**Pflug (Pluh)** - Nízká garda u boků, umožňuje rychlé kontry zdola[^4][^3]
**Alber (Hlupák)** - Špička směřující dolů, obranný postoj s možností rychlých parries[^3][^4]

### Implementace guard systému

Každá garda poskytuje specifické bonusy a umožňuje určité útoky. Přechody mezi gardami vytvářejí okna zranitelnosti, což přidává taktickou hloubku.[^6][^7]

## Pokročilé šermířské techniky

### Half-swording (Pološverd)

Historická technika uchopení čepele pro přesnější boj na krátkou vzdálenost. V herním kontextu:[^8][^9][^10]

- **Aktivace**: Shift + útok
- **Výhody**: Vyšší damage, lepší precision proti zbroji
- **Nevýhody**: Kratší dosah, pomalejší rychlost
- **Implementace**: Alternativní control scheme s upravenými hitboxy[^11][^8]


### Tempo mechaniky

**Vor (Přední tempo)**: Hráč má iniciativu a attack priority[^1][^6]
**Nach (Zadní tempo)**: Reaktivní obrana s counter-attack bonusy[^6][^1]
**Gleichzeitig**: Simultánní útoky vyžadují timing-based resolution[^12][^6]

### Distance management (Správa vzdálenosti)

**Measure**: Optimální vzdálenost pro effective útoky[^13][^7]
**Breaking/Gaining Measure**: Dynamické přibližování a vzdalování[^7][^13]

## TypeScript implementace

Kompletní implementace zahrnuje:

- **State Machine** s jasně definovanými přechody
- **Guard systém** s tactical advantages
- **Attack database** s detailními vlastnostmi
- **Damage calculation** založený na guard matchups
- **Stamina system** ovlivňující performance


## Pokročilé mechaniky pro hlubší gameplay

### Blade binding (Svazování čepelí)

Když se čepele dostanou do kontaktu, aktivuje se mini-hra:

- **Winden**: Rotační pohyby pro získání advantage
- **Durchwechseln**: Prosmyknutí pod protivníkovou čepelí
- **Pressure system**: Síla tlaku ovlivňuje outcome[^1][^10]


### Grappling techniques

Close-quarters combat s možnostmi:

- **Arm breaking**: Targeting specifických končetin
- **Throws**: Házení protivníka na zem
- **Weapon disarmament**: Odzbrojování[^10][^11]


### Environmental interactions

- **Terrain advantages**: Vysoké místo = damage bonus
- **Obstacles**: Využití prostředí k tactical advantage
- **Lighting**: Ovlivnění visibility a stealth[^13][^7]


## Návrh pro Copilot Chat implementaci

### Modulární struktura

Rozděl systém na nezávislé komponenty s jasnými API:

- **GuardSystem**: Správa základních postojů
- **AttackCalculator**: Výpočty damage a hit chance
- **StateManager**: Řízení combat flow
- **AnimationController**: Koordinace vizuálů


### Konkrétní instrukce pro agenta

```typescript
// Příklad strukturovaného požadavku:
"Implementuj ParryState třídu která:
1. Detekuje timing window (150ms) pro perfect parry
2. Umožňuje immediate riposte při successful parry  
3. Aplikuje stamina cost (15 bodů)
4. Přechází do STUNNED při failed parry"
```


### Postupná implementace

**Fáze 1**: Základní FSM + Guard system
**Fáze 2**: Attack mechanics + Hit detection
**Fáze 3**: Advanced techniques (Half-swording, Binding)
**Fáze 4**: AI opponent + Balance tuning

## Doporučené TypeScript frameworky

Pro rok 2025 jsou nejlepší volby:[^14][^15]

- **Phaser**: Etablovaný 2D engine s TypeScript support
- **Babylon.js**: Pokud plánuješ 3D expansion
- **KaPlay (former Kaboom)**: Lightweight s dobrou TypeScript integration
- **Custom Canvas**: Maximální kontrola pro specialized mechanics[^16][^17]


## Testování a iterace

Definuj konkrétní test cases pro každou mechaniku:

```typescript
// Test guard advantage system
expect(calculateDamage(VOM_TAG_attack, ALBER_defense)).toBe(baseAmount * 1.5);

// Test timing windows  
expect(parryWindow.isActive(149)).toBe(true);
expect(parryWindow.isActive(151)).toBe(false);
```

Tento komplexní systém kombinuje historickou autenticitu s moderním game designem, poskytuje hráčům hluboké taktické možnosti a je strukturován pro efektivní implementaci pomocí AI agenta. Každá mechanika má jasný účel a přispívá k celkové herní zkušenosti založené na skutečných středověkých šermířských technikách.[^1][^2][^6][^8][^10]
<span style="display:none">[^18][^19][^20][^21][^22][^23][^24][^25][^26][^27][^28][^29][^30][^31][^32][^33][^34][^35][^36][^37][^38][^39][^40][^41][^42][^43][^44][^45][^46][^47][^48][^49][^50][^51][^52][^53][^54][^55][^56][^57]</span>

<div align="center">⁂</div>

[^1]: https://sevenswords.uk/longsword-techniques-in-hema/

[^2]: https://saintmark.se/what-is-historical-fencing/

[^3]: https://www.trueswords.com/western-sword-stances-guards-and-techniques.html

[^4]: https://swordsswords.com/blog/medieval-sword-fighting-techniques-historical-european-martial-arts-hema/

[^5]: https://www.thearma.org/essays/StancesIntro.htm

[^6]: https://www.gamedeveloper.com/design/the-fundamental-pillars-of-a-combat-system

[^7]: https://gdkeys.com/keys-to-combat-design-1-anatomy-of-an-attack/

[^8]: https://en.wikipedia.org/wiki/Half-sword

[^9]: https://www.reddit.com/r/DnD/comments/4noa4r/learn_about_halfswording_why_swords_were_so/

[^10]: https://www.swordsmanship.ca/academy-articles/armour-hand-fighting/

[^11]: https://alessandroatzeni.wordpress.com/2025/08/30/on-the-sword-in-arms-some-elements-on-combat-in-armor/

[^12]: https://www.reddit.com/r/rpg/comments/1dgrw5j/best_mechanics_for_dueling/

[^13]: https://www.reddit.com/r/gamedesign/comments/jxrme3/lets_discuss_designing_a_top_down_combat_system/

[^14]: https://javascript.plainenglish.io/the-best-javascript-and-typescript-game-engines-for-developers-in-2025-71d25dd2db09

[^15]: https://gamefromscratch.com/javascript-typescript-game-engines-in-2025/

[^16]: https://www.youtube.com/watch?v=P0y1k8OYo4g

[^17]: https://playgama.com/blog/general/unleashing-typescript-in-html5-games-enhance-your-game-development/

[^18]: https://www.meegle.com/en_us/topics/game-design/combat-systems

[^19]: https://swordis.com/blog/hema-sword-fighting/

[^20]: https://iamschulz.com/writing-a-game-in-typescript/

[^21]: https://www.hemaguide.com/en/hema-sources-for-beginners/

[^22]: https://gamedesignskills.com/game-design/combat-design/

[^23]: https://dev.to/davidmorais/building-a-roguelike-game-with-typescript-105l

[^24]: https://www.historicaleuropeanmartialarts.com/2020/10/05/german-long-sword-fighting-techniques-in-hema/

[^25]: https://www.facebook.com/groups/boardgamerevolution/posts/3356143748010873/

[^26]: https://javascript.plainenglish.io/gamedev-patterns-and-algorithms-in-action-with-typescript-d29b913858e

[^27]: https://www.youtube.com/watch?v=A7YjvkNUN-c

[^28]: https://www.thegamer.com/dnf-duel-combat-mechanics-systems-features-explained-guide/

[^29]: https://www.reddit.com/r/gamedev/comments/vdp8h0/is_it_worth_developing_a_game_made_only_in/

[^30]: https://www.youtube.com/watch?v=5d4Oh_FNGY4

[^31]: https://www.rpgpub.com/threads/does-any-game-handle-duels-well.1654/

[^32]: https://www.reddit.com/r/gamemaker/comments/1dx69pm/im_making_a_2d_fencing_game_whats_the_best_way_to/

[^33]: https://www.youtube.com/watch?v=cypQLudIHjc

[^34]: https://www.youtube.com/watch?v=8Wt5PUWPpd4

[^35]: https://www.youtube.com/watch?v=8rTK68omQow

[^36]: https://www.facebook.com/groups/1482573358740411/posts/2561494997514903/

[^37]: https://ec.europa.eu/programmes/erasmus-plus/project-result-content/182e0b55-ca98-4b24-b2c7-a29cba28dcf2/Guide_for_teaching_fencing.pdf

[^38]: https://www.youtube.com/watch?v=Vd-Co6fX4n0

[^39]: https://howtomakeanrpg.com/r/a/realtime-combat-design.html

[^40]: https://www.eurogamer.net/how-en-gardes-fencing-earned-its-cinematic-flourishes

[^41]: https://www.youtube.com/watch?v=7BSxBuaaa64

[^42]: https://forum.rpg.net/index.php?threads%2Fspectacular-over-the-top-combat-system-design.874825%2F

[^43]: https://www.youtube.com/watch?v=X7FOvbgSHBc

[^44]: https://blog.hslu.ch/games/files/2019/11/FSM_DominicL_v2.0.pdf

[^45]: https://www.youtube.com/watch?v=4hwTpsZ5cgk

[^46]: https://jdi.upy.ac.id/index.php/jdi/article/view/346

[^47]: https://www.codertrove.com/articles/typescript-2025-whats-new

[^48]: https://www.youtube.com/watch?v=jnETyJUiCiM

[^49]: https://devforum.roblox.com/t/how-to-implement-create-a-state-machine/452338

[^50]: https://www.youtube.com/watch?v=lTpeURM_PIM

[^51]: https://www.reddit.com/r/gamemaker/comments/14jlsth/state_machine_implementation_best_practices/

[^52]: https://www.battlemerchant.com/en/blog/sword-fighting-techniques-for-beginners-basics-and-practice

[^53]: https://blog.logrocket.com/best-javascript-html5-game-engines-2025/

[^54]: https://gameprogrammingpatterns.com/state.html

[^55]: https://www.swordschool.com/wiki/index.php/The_12_guards

[^56]: https://slashdot.org/software/game-engines/for-typescript/

[^57]: https://forums.unrealengine.com/t/using-animation-bp-state-machine-for-implementing-a-combo-system/23960

