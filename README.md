<div align="center">

<img src=".github/readme/banner.jpg" alt="Star Wars: Rebellion Manual, a bilingual play aid for the board game" width="100%">

### Your companion at the table for the *Star Wars: Rebellion* board game, in English and فارسی

[![Open the manual](https://img.shields.io/badge/%E2%96%B6%20Open%20the%20manual-FFE81F?style=for-the-badge)](https://sepehrmohammady.github.io/StarWarsRebellionManual/)
[![Official rulebooks (PDF)](https://img.shields.io/badge/Official%20rulebooks-PDF-0B0F15?style=for-the-badge)](rulebooks/)
[![Download](https://img.shields.io/badge/Download-ZIP-3A5878?style=for-the-badge)](https://github.com/SepehrMohammady/StarWarsRebellionManual/archive/refs/heads/main.zip)

![Languages: English and Farsi](https://img.shields.io/badge/languages-English%20%C2%B7%20%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-7FA8F2?style=flat-square)
![Players: 2 to 4](https://img.shields.io/badge/players-2%E2%80%934-F2913D?style=flat-square)
![Works offline](https://img.shields.io/badge/works-offline-5CC48C?style=flat-square)
![Phone friendly](https://img.shields.io/badge/phones-friendly-9DB6D4?style=flat-square)
![Nothing to install](https://img.shields.io/badge/install-nothing-E6B14E?style=flat-square)

[At the table](#-at-the-table) · [Screenshots](#-screenshots) · [A round](#-a-round-at-a-glance) · [Use it](#-use-it) · [English and Farsi](#-english-and-farsi) · [Inside](#-whats-inside) · [Rebuild](#-rebuild-and-test) · [Credits](#-credits)

</div>

---

Set up, play each round and settle rules questions with the game's **own pictures and icons**: the real board, faction sheets, cards and tokens, cut from the official rulebooks. Tell it which side you play and every page shows **your part first**.

## 🎲 At the table

| | Tool | What it does for you |
|:-:|---|---|
| 🧭 | **Setup wizard** | Ten steps, one screen each, with the official pictures. First game or advanced setup. |
| ⏱️ | **Round companion** | Assignment, Command and Refresh in order, on the real time track. Keeps the turn order in team games and tells you when to recruit and build. |
| 🎯 | **Mission helper** | Attempt or resolve, who may oppose, how many dice, and the result. |
| ⚔️ | **Battle helper** | Count the units in a system; get the tactic cards, the dice each side rolls, what each hit can damage and the special cases. |
| 🌌 | **Galaxy map** | The real board: every system with its borders, the Imperial **base search** sheet, and who controls what, with the build list that follows. |
| 📒 | **Logbook** | The paper game log, digital: who won, when, where the base was, which leaders joined. |
| 📖 | **Rules** | The whole rulebook in 19 topics, with the original figures. |
| 🧩 | **Pieces and units** | Every icon, marker, card and token, and all 18 units row by row from the faction sheets. |
| 🔎 | **Rulings and glossary** | About 50 mid-game rulings and every game term, searchable in English or Farsi. |
| 📄 | **Official rulebooks** | *Learn to Play* and the *Rules Reference* as PDFs, one tap away from any page. |

> [!TIP]
> The **Quick ref** button on every page opens the dice faces, round steps, combat steps and all unit rows without leaving what you are doing. On a keyboard, press <kbd>?</kbd>.

## 📸 Screenshots

| Home | Round companion |
|:-:|:-:|
| <img src=".github/readme/home.jpg" alt="Home page: the Star Wars logo, the title and the Darth Vader banner" width="100%"> | <img src=".github/readme/round.jpg" alt="Round companion on the real time track" width="100%"> |
| **Galaxy map: base search** | **Battle helper** |
| <img src=".github/readme/galaxy.jpg" alt="The galaxy map with the Imperial base search marks" width="100%"> | <img src=".github/readme/battle-result.jpg" alt="The battle helper's steps: tactic cards and dice for each side" width="100%"> |

<div align="center">
<img src=".github/readme/phones-fa.jpg" alt="Three pages on phones, in Farsi: home, a round's steps and the glossary" width="100%">
<br><sub>On a phone, in Farsi: home, the steps of a round, and the glossary.</sub>
</div>

<details>
<summary><b>More screenshots</b></summary>
<br>

| Entering the units of a battle | Team game rules with both faction sheets |
|:-:|:-:|
| <img src=".github/readme/battle.jpg" alt="Battle helper: units of both sides entered" width="100%"> | <img src=".github/readme/rules.jpg" alt="Rules, team game topic: the Rebel and Imperial Team Game sheets" width="100%"> |

</details>

## 🔄 A round at a glance

Every round has three phases. The **Round companion** walks you through each one; the mission and battle helpers come in during the Command Phase.

```mermaid
flowchart LR
    A["🃏 Assignment<br/>leaders go to missions"] --> C["⚔️ Command<br/>reveal missions, move, fight"]
    C --> R["🔄 Refresh<br/>time track, recruit, build"]
    R -- next round --> A
    C -.-> M["🎯 Mission helper"]
    C -.-> B["⚔️ Battle helper"]
    R -.-> G["🌌 Galaxy map: build list"]
```

## 🚀 Use it

- **Online:** open **[the manual](https://sepehrmohammady.github.io/StarWarsRebellionManual/)** in any browser, on a computer or a phone.
- **Offline:** [download the ZIP](https://github.com/SepehrMohammady/StarWarsRebellionManual/archive/refs/heads/main.zip), unzip it and open `index.html` in Microsoft Edge or Google Chrome. No internet connection is needed.
- **First:** on the home page, choose your side (Rebels, Empire or both), the number of players and the kind of game. Every page then puts your part first.

Your seat, the current round, the map marks and the logbook are kept in the browser on that device. On the Logbook page, *Save all to a file* keeps a copy you can load again later or elsewhere.

## 🌐 English and Farsi

Every page works in **English** and **فارسی** (right to left); switch with the **EN / فا** button in the top bar.

In Farsi, the game's own terms stay in English, as they are printed on the cards and the board, so you can match what you read to what is on the table. The first time a term appears it carries its Farsi meaning, and a tap on it explains it.

## 📦 What's inside

Plain HTML, CSS and JavaScript with relative links: no framework, no server, no tracking. Copy the folder to any static web host and it works as it is.

<details>
<summary><b>Show the folders</b></summary>
<br>

```text
.
├── index.html … units.html   the manual: 11 pages
├── assets/                   styles, scripts, pictures and fonts
├── rulebooks/                the official Learn to Play and Rules Reference (PDF)
├── source/                   everything needed to rebuild the manual
│   ├── src/                  hand-written pages, page scripts and styles
│   ├── gen/                  the rules, rulings and glossary
│   ├── build/build.mjs       assembles the site
│   └── tools/                rebuild, test and picture tools
└── .github/readme/           the pictures on this page
```

</details>

## 🔧 Rebuild and test

Edit the files in `source/`, never the built pages, then rebuild and run the checks. You need [Node.js](https://nodejs.org) and Microsoft Edge on Windows.

<details>
<summary><b>Show the commands</b></summary>
<br>

```powershell
cd source
.\tools\rebuild.ps1    # writes the pages and assets at the top of the project
.\tools\runtest.ps1    # clicks through every tool in headless Edge, in English and Farsi, on desktop and phone widths
```

```mermaid
flowchart LR
    S["source/<br/>pages, rules, scripts, styles"] -- rebuild.ps1 --> P["the manual<br/>index.html … assets/"]
    P -- runtest.ps1 --> T["✅ click-through checks<br/>in headless Edge"]
```

The [source README](source/README.md) explains the layout, how each picture was cut from the rulebooks or a photo, and the phone layouts.

</details>

## 🙏 Credits

An **unofficial, fan-made** play aid, not affiliated with Lucasfilm or Fantasy Flight Games. *Star Wars: Rebellion*, its artwork, icons and rulebooks are © & ™ Lucasfilm Ltd. and Fantasy Flight Games; they are included for personal use at your own table. If anything here disagrees with the rulebooks, the **Rules Reference** wins.

Fonts: [Saira](https://fonts.google.com/specimen/Saira), [IBM Plex Sans](https://www.ibm.com/plex/) and [Vazirmatn](https://github.com/rastikerdar/vazirmatn), under the SIL Open Font License.

<div align="center"><sub>May the Force be with you, and may the Empire never find your base.</sub></div>
