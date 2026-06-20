# Manga Star Runner – Technische Spezifikation

## 1. Projektübersicht

**Manga Star Runner** ist ein 3D-Endloslaufspiel (Endless Runner) im Stil von Temple Run, spielbar im Browser und optimiert für Mobile-Geräte im Hochformat (Portrait-Mode). Das Spiel wird als statische Web-App über GitHub Pages bereitgestellt.

### Kernfeatures
- 3D-Endless-Runner mit automatischem Laufen
- Charakter-Customization (Haare, Augen, Kleidung, Accessoires)
- Sterne sammeln → Punktzahl erhöht sich
- Progressive Geschwindigkeitssteigerung
- Hindernisse: Mauern, Felsen, Bäume, Gräben
- Aktionen: Springen, Links/Rechts ausweichen, Rutschen
- Power-ups mit temporären Vorteilen
- Highscore-System (lokal gespeichert)
- Touch-Steuerung (Swipe) + Tastatur-Support

---

## 2. Technologie-Stack

### 2.1 3D-Engine: Three.js

| Kriterium | Entscheidung |
|-----------|-------------|
| **Bibliothek** | [Three.js](https://threejs.org/) (aktuell r168+) |
| **Warum** | Leichtgewichtig (~600KB ungezipped), riesige Community, bewährte Endless-Runner-Beispiele, exzellente Mobile-Performance, einfache Integration mit Vite |
| **Alternative verworfen** | Babylon.js – zu schwergewichtig (~1.2MB+), eher für komplexe Szenen, Overkill für einen Endless Runner |

**Relevante Three.js Module:**
- `GLTFLoader` – Laden der 3D-Modelle
- `AnimationMixer` – Animations-Blending (Run, Jump, Slide)
- `OrthographicCamera` oder `PerspectiveCamera` – Third-Person-Kamera
- `InstancedMesh` – Performance bei wiederholten Hindernissen
- `TextureLoader` – Texturen für Umgebung und Charakter

### 2.2 3D-Modelle & Animationen

| Komponente | Technologie |
|-----------|-------------|
| **Format** | glTF 2.0 / GLB (binär, komprimiert) |
| **Animationen** | [Mixamo](https://www.mixamo.com/) (kostenlos, Adobe) |
| **Komprimierung** | [gltf-transform](https://gltf-transform.dev/) CLI mit Draco/Meshopt |
| **Modellierung** | Blender (Export als GLB) |

**Benötigte Animationen (von Mixamo):**
- Running (Grundzustand)
- Jumping (Springen)
- Sliding/Roll (Rutschen)
- Strafe Left/Right (Seitenwechsel)
- Stumble/Death (Kollision)

### 2.3 Audio: Howler.js

| Kriterium | Entscheidung |
|-----------|-------------|
| **Bibliothek** | [Howler.js](https://howlerjs.com/) v2.2+ |
| **Größe** | ~7KB gzipped |
| **Warum** | Web Audio API mit HTML5-Fallback, Sprite-Support für Sound-Effekte, zuverlässig auf allen Plattformen |

**Sound-Kategorien:**
- Hintergrundmusik (Loop)
- Stern eingesammelt (Pickup-Sound)
- Sprung / Rutschen
- Kollision / Game Over
- Power-up aktiviert
- UI-Klicks

### 2.4 Build-Tool: Vite

| Kriterium | Entscheidung |
|-----------|-------------|
| **Build-Tool** | [Vite](https://vitejs.dev/) 6.x |
| **Warum** | Extrem schneller Dev-Server (HMR), optimierter Production-Build, Tree-Shaking, Asset-Hashing, native ES-Module |
| **Sprache** | TypeScript (strikt) |

### 2.5 Deployment: GitHub Pages + GitHub Actions

| Komponente | Details |
|-----------|---------|
| **Hosting** | GitHub Pages (statisch, kostenlos) |
| **CI/CD** | GitHub Actions Workflow |
| **Trigger** | Push auf `main` Branch |
| **Build-Schritt** | `npm run build` → Output in `dist/` |
| **Deployment** | `actions/deploy-pages@v4` |

### 2.6 Touch-Steuerung: Vanilla JavaScript

| Kriterium | Entscheidung |
|-----------|-------------|
| **Ansatz** | Custom Swipe-Detection mit Pointer Events API |
| **Warum** | Hammer.js ist unmaintained (letztes Update 2016), Swipe-Erkennung benötigt nur ~50 Zeilen Code |
| **Events** | `pointerdown`, `pointermove`, `pointerup` |

### 2.7 Weitere Abhängigkeiten

| Bibliothek | Zweck | Größe |
|-----------|-------|-------|
| `stats.js` | FPS-Monitor (nur Dev) | 2KB |
| `lil-gui` | Debug-Panel (nur Dev) | 12KB |
| `@tweenjs/tween.js` | Smooth-Animationen für UI/Kamera | 5KB |



---

## 3. Spielmechanik

### 3.1 Grundprinzip

Der Charakter läuft automatisch nach vorne. Die Strecke besteht aus **3 Lanes** (links, mitte, rechts). Der Spieler wechselt durch Swipe/Tastendruck zwischen den Lanes.

```
Lane-Layout (Draufsicht):
  [Links]  [Mitte]  [Rechts]
     ←    Charakter    →
```

### 3.2 Steuerung

| Aktion | Touch (Mobile) | Tastatur (Desktop) |
|--------|---------------|-------------------|
| Lane wechseln links | Swipe links | Pfeil links / A |
| Lane wechseln rechts | Swipe rechts | Pfeil rechts / D |
| Springen | Swipe hoch | Pfeil hoch / W / Leertaste |
| Rutschen | Swipe runter | Pfeil runter / S |

**Swipe-Erkennung:**
- Minimum-Distanz: 30px
- Maximum-Dauer: 300ms
- Richtungstoleranz: 30° Winkel
- Gleichzeitige Touch-Events werden ignoriert (nur erster Finger)

### 3.3 Geschwindigkeitssystem

```
Basis-Geschwindigkeit:    8 Einheiten/Sekunde
Maximale Geschwindigkeit: 25 Einheiten/Sekunde
Steigerung:               +0.5 Einheiten alle 10 Sekunden
Stern-Bonus:              +0.1 pro gesammeltem Stern
```

### 3.4 Hindernisse

| Hindernis | Lane-Blockierung | Ausweich-Aktion |
|-----------|-----------------|-----------------|
| Niedrige Mauer | 1 Lane | Springen |
| Hoher Felsen | 1 Lane | Lane-Wechsel |
| Umgestürzter Baum | 1-2 Lanes | Springen oder Lane-Wechsel |
| Balken (niedrig) | 1-3 Lanes | Rutschen |
| Graben | 1 Lane | Springen |
| Doppel-Hindernis | 2 Lanes | Lane-Wechsel zur freien Lane |

**Spawn-Regeln:**
- Mindestabstand zwischen Hindernissen: dynamisch (sinkt mit Geschwindigkeit)
- Nie alle 3 Lanes gleichzeitig blockiert
- Immer mindestens eine mögliche Ausweich-Aktion
- Schwierigkeitsgrad steigt durch engere Abstände und mehr Doppel-Hindernisse

### 3.5 Sterne & Punktesystem

```
Normaler Stern:    +10 Punkte
Goldener Stern:    +50 Punkte (selten)
Distanz-Bonus:     +1 Punkt pro Meter
Combo-Multiplikator: x2 bei 5+ Sternen ohne Pause, x3 bei 15+
```

**Stern-Platzierung:**
- Sterne erscheinen in Reihen/Bögen als visueller Hinweis für den optimalen Pfad
- Goldene Sterne an schwierigeren Positionen (erfordern Lane-Wechsel)

### 3.6 Power-ups

| Power-up | Effekt | Dauer |
|----------|--------|-------|
| Schild | Übersteht eine Kollision | 1x Nutzung (10s Timeout) |
| Magnet | Zieht Sterne aus allen Lanes an | 8 Sekunden |
| Slow-Motion | Reduziert Geschwindigkeit kurzzeitig | 5 Sekunden |
| Doppel-Sterne | Alle Sterne zählen doppelt | 10 Sekunden |

---

## 4. Charakter-Customization

### 4.1 Technischer Ansatz

Das Customization-System basiert auf **modularen GLB-Modellen** mit austauschbaren Mesh-Parts. Der Charakter wird aus einem Basis-Skeleton und darüber gelegten Teil-Meshes zusammengesetzt.

**Architektur:**
```
BaseCharacter (Skeleton + Body)
  ├── HairSlot    → hair_01.glb, hair_02.glb, ...
  ├── EyeSlot     → Texture-Swap (eye_01.png, eye_02.png, ...)
  ├── TopSlot     → top_school.glb, top_hoodie.glb, ...
  ├── BottomSlot  → bottom_skirt.glb, bottom_pants.glb, ...
  └── AccessorySlot → acc_glasses.glb, acc_headband.glb, ...
```

### 4.2 Customization-Optionen

| Kategorie | Optionen | Technik |
|-----------|----------|---------|
| **Haare** | 8-12 Frisuren (Manga-typisch) | Austauschbare GLB-Meshes |
| **Haarfarbe** | Farbpalette (12 Farben) | Material-Color-Swap |
| **Augen** | 6-8 Augenformen | Texture-Atlas-Swap |
| **Hautton** | 6 Hauttöne | Material-Color-Swap |
| **Oberteil** | 6-8 Outfits | Austauschbare GLB-Meshes |
| **Unterteil** | 4-6 Optionen | Austauschbare GLB-Meshes |
| **Accessoires** | 5-8 Items | Bone-Attachment (GLB) |

### 4.3 Speicherung

Der erstellte Charakter wird als JSON-Konfiguration im `localStorage` gespeichert:

```json
{
  "hair": "hair_spiky_02",
  "hairColor": "#FF69B4",
  "eyes": "eye_big_01",
  "skinTone": "#F5DEB3",
  "top": "top_school_uniform",
  "bottom": "bottom_pleated_skirt",
  "accessory": "acc_cat_ears"
}
```



---

## 5. App-Architektur

### 5.1 Szenen / Screens

```
┌─────────────────────────────────────────────┐
│  [1] Title Screen                           │
│      → "Play" / "Customize" / "Highscores"  │
├─────────────────────────────────────────────┤
│  [2] Character Customization Screen         │
│      → 3D-Vorschau + Auswahl-UI             │
├─────────────────────────────────────────────┤
│  [3] Game Screen                            │
│      → 3D-Laufszene + HUD                   │
├─────────────────────────────────────────────┤
│  [4] Game Over Screen                       │
│      → Score + Highscore + "Retry"/"Menu"   │
└─────────────────────────────────────────────┘
```

### 5.2 Game-Loop Architektur

```
┌──────────────────────────────────────────────────────┐
│                    Game Loop (requestAnimationFrame)  │
├──────────────────────────────────────────────────────┤
│  1. Input lesen (Touch / Keyboard)                   │
│  2. Spielzustand aktualisieren:                      │
│     - Charakter-Position (Lane-Wechsel, Sprung)      │
│     - Geschwindigkeit erhöhen                        │
│     - Hindernisse/Sterne spawnen & bewegen           │
│     - Kollisionserkennung                            │
│     - Power-up-Timer aktualisieren                   │
│     - Score aktualisieren                            │
│  3. Animationen blenden (AnimationMixer)             │
│  4. Szene rendern (Three.js Renderer)                │
│  5. HUD/UI aktualisieren (HTML-Overlay)              │
└──────────────────────────────────────────────────────┘
```

### 5.3 Projektstruktur

```
k-manga-star-runner/
├── public/
│   ├── models/
│   │   ├── character/
│   │   │   ├── base_body.glb
│   │   │   ├── hair_spiky_01.glb
│   │   │   ├── hair_long_02.glb
│   │   │   ├── top_school.glb
│   │   │   └── ...
│   │   ├── obstacles/
│   │   │   ├── wall_low.glb
│   │   │   ├── rock_large.glb
│   │   │   ├── tree_fallen.glb
│   │   │   └── ...
│   │   └── environment/
│   │       ├── road_segment.glb
│   │       └── scenery_trees.glb
│   ├── textures/
│   │   ├── eyes/
│   │   ├── environment/
│   │   └── particles/
│   ├── audio/
│   │   ├── bgm_main.mp3
│   │   ├── sfx_star.mp3
│   │   ├── sfx_jump.mp3
│   │   ├── sfx_slide.mp3
│   │   ├── sfx_hit.mp3
│   │   └── sfx_powerup.mp3
│   └── fonts/
├── src/
│   ├── main.ts                  # Entry Point
│   ├── game/
│   │   ├── Game.ts              # Haupt-Game-Controller
│   │   ├── GameLoop.ts          # RAF-Loop mit Delta-Time
│   │   ├── InputManager.ts      # Touch + Keyboard Input
│   │   ├── SceneManager.ts      # Screen-Wechsel
│   │   └── AudioManager.ts      # Howler.js Wrapper
│   ├── entities/
│   │   ├── Player.ts            # Charakter-Logik + Animation
│   │   ├── Obstacle.ts          # Hindernis-Basisklasse
│   │   ├── Star.ts              # Stern-Collectible
│   │   ├── PowerUp.ts           # Power-up-Logik
│   │   └── Track.ts             # Strecken-Generator (Chunk-System)
│   ├── systems/
│   │   ├── CollisionSystem.ts   # AABB-Kollisionserkennung
│   │   ├── SpawnSystem.ts       # Hindernis/Stern-Spawning
│   │   ├── ScoreSystem.ts       # Punkte + Combo
│   │   └── DifficultySystem.ts  # Schwierigkeitsgrad-Kurve
│   ├── ui/
│   │   ├── HUD.ts               # In-Game Score/Power-up Anzeige
│   │   ├── TitleScreen.ts       # Startmenü
│   │   ├── CustomizeScreen.ts   # Charakter-Editor
│   │   └── GameOverScreen.ts    # Ergebnis-Screen
│   ├── customization/
│   │   ├── CharacterBuilder.ts  # Zusammenbau des Charakters
│   │   ├── SlotSystem.ts        # Austauschbare Parts
│   │   └── CharacterConfig.ts   # Typen & Interfaces
│   └── utils/
│       ├── AssetLoader.ts       # Preloading mit Fortschritt
│       ├── Storage.ts           # localStorage Wrapper
│       └── MathUtils.ts         # Hilfsfunktionen
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
└── .github/
    └── workflows/
        └── deploy.yml           # GitHub Actions Deployment
```



---

## 6. Mobile-Optimierung (Portrait-Mode)

### 6.1 Viewport & Layout

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, 
      maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
```

- **Orientation:** Portrait-First Design (funktioniert auch in Landscape)
- **Canvas:** Füllt den gesamten Viewport (`100dvh × 100dvw`)
- **Safe Areas:** CSS `env(safe-area-inset-*)` für Notch-Geräte
- **Touch-Action:** `touch-action: none` auf Canvas (verhindert Browser-Gesten)

### 6.2 Kamera-Perspektive (Portrait-optimiert)

```
Portrait-Mode Kamera:
- Position: Leicht erhöht hinter dem Charakter
- FOV: 75° (etwas enger als Landscape)
- Aspekt: Dynamisch (window.innerWidth / window.innerHeight)
- Der Charakter ist im unteren Drittel des Screens
- Straße/Hindernisse sind gut sichtbar nach vorne
```

### 6.3 Performance-Budget (Mobile)

| Metrik | Zielwert |
|--------|----------|
| FPS | 60fps (30fps Minimum auf Low-End) |
| Initial Load | < 5 Sekunden (3G) |
| Bundle-Größe (JS) | < 300KB gzipped |
| Modell-Größe (gesamt) | < 5MB (komprimiert) |
| Texturen | Max 1024×1024, komprimiert (KTX2/WebP) |
| Draw Calls | < 50 pro Frame |
| Triangles | < 50.000 pro Frame |

### 6.4 Performance-Strategien

- **Object Pooling:** Hindernisse und Sterne werden recycelt statt neu erzeugt
- **LOD (Level of Detail):** Entfernte Objekte mit weniger Polygonen
- **Frustum Culling:** Three.js built-in (nur sichtbare Objekte rendern)
- **InstancedMesh:** Für wiederholte Objekte (Sterne, Bäume am Rand)
- **Texture Atlases:** Mehrere Texturen in einer Datei
- **Adaptive Quality:** Bei niedrigem FPS automatisch Pixel-Ratio senken
- **Chunk-System:** Nur 3-4 Streckenabschnitte gleichzeitig aktiv

---

## 7. UI/UX Design

### 7.1 HUD (In-Game)

```
┌─────────────────────────────┐
│  ⭐ 1,250    🏃 847m        │  ← Score & Distanz (oben)
│                             │
│                             │
│                             │
│         [3D SZENE]          │
│                             │
│                             │
│                             │
│  🛡️ Shield: 8s              │  ← Aktives Power-up (unten links)
│              ▶️ PAUSE        │  ← Pause-Button (unten rechts)
└─────────────────────────────┘
```

- HUD als HTML-Overlay über dem Canvas (nicht im 3D gerendert)
- Große, gut lesbare Schrift (min. 16px auf Mobile)
- Semi-transparenter Hintergrund für Lesbarkeit
- Minimales UI während des Spiels (keine Ablenkung)

### 7.2 Farbschema & Stil

- **Manga/Anime-inspiriert:** Leuchtende Farben, Cell-Shading-Optik
- **Primärfarben:** Pink (#FF69B4), Cyan (#00CED1), Gold (#FFD700)
- **Hintergrund:** Gradient von Dunkelblau zu Violett
- **Sterne:** Leuchtend Gold mit Glow-Effekt (Bloom)
- **Font:** "M PLUS Rounded 1c" (Google Fonts, unterstützt JP/EN)

### 7.3 Responsive Breakpoints

| Gerät | Breite | Anpassung |
|-------|--------|-----------|
| Small Phone | < 375px | Kompaktes HUD, größere Touch-Zonen |
| Phone | 375-428px | Standard-Layout |
| Large Phone | 428-768px | Mehr Abstand, größere UI-Elemente |
| Tablet/Desktop | > 768px | Maximale Canvas-Breite begrenzt (480px) |



---

## 8. Strecken-Generierung (Infinite Track)

### 8.1 Chunk-basiertes System

Die Strecke besteht aus wiederverwendbaren Segmenten (Chunks), die prozedural aneinandergereiht werden:

```
Chunk-Typen:
├── StraightChunk    (gerade Strecke, 20m lang)
├── CurveLeftChunk   (Linkskurve, visuell – Gameplay bleibt 3-Lane)
├── CurveRightChunk  (Rechtskurve)
└── BridgeChunk      (Brücke über Schlucht)
```

**Chunk-Lifecycle:**
1. Chunk wird 100m vor dem Spieler erzeugt (aus Pool)
2. Hindernisse & Sterne werden auf dem Chunk platziert
3. Chunk scrollt am Spieler vorbei
4. Chunk wird 50m hinter dem Spieler recycelt (zurück in Pool)

### 8.2 Umgebungs-Varianten (Themes)

| Theme | Visuelle Elemente | Ab Meter |
|-------|-------------------|----------|
| Stadtstraße | Gebäude, Laternen, Autos | Start |
| Parkanlage | Bäume, Bänke, Teiche | 500m |
| Tempelweg | Torii-Gates, Steinlaternen | 1500m |
| Neon-City | Leuchtende Schilder, Nacht | 3000m |

Themes wechseln mit weichem Übergang (Fade/Blend der Umgebung).

---

## 9. Deployment & CI/CD

### 9.1 GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: true

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

### 9.2 Vite-Konfiguration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/k-manga-star-runner/',  // Repository-Name
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,      // Kleine Assets inlinen
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],        // Three.js separater Chunk
          howler: ['howler'],      // Howler.js separater Chunk
        }
      }
    }
  }
});
```

### 9.3 Einschränkungen GitHub Pages

- **Nur statische Dateien** – kein Server-Side-Code
- **Max. Repo-Größe:** 1GB (relevant für 3D-Assets)
- **Max. Einzeldatei:** 100MB
- **Bandwidth:** 100GB/Monat (Soft-Limit)
- **Kein Backend** → Highscores nur lokal (localStorage)
- **Custom Domain** optional konfigurierbar

---

## 10. Vollständige Abhängigkeiten

### 10.1 Production Dependencies

```json
{
  "dependencies": {
    "three": "^0.168.0",
    "howler": "^2.2.4",
    "@tweenjs/tween.js": "^23.1.3"
  }
}
```

### 10.2 Development Dependencies

```json
{
  "devDependencies": {
    "vite": "^6.0.0",
    "typescript": "^5.6.0",
    "@types/three": "^0.168.0",
    "@types/howler": "^2.2.11",
    "stats.js": "^0.17.0",
    "lil-gui": "^0.20.0"
  }
}
```

### 10.3 Externe Tools (Asset-Pipeline)

| Tool | Zweck | Installation |
|------|-------|-------------|
| Blender 4.x | 3D-Modellierung & Export | Desktop-App |
| Mixamo | Animationen | Web (mixamo.com) |
| gltf-transform | GLB-Komprimierung | `npm i -g @gltf-transform/cli` |
| TexturePacker | Sprite-Atlases | Desktop-App / CLI |
| Audacity | Sound-Editing | Desktop-App |

---

## 11. Entwicklungs-Meilensteine

### Phase 1: Grundgerüst (Woche 1-2)
- [ ] Projekt-Setup (Vite + TypeScript + Three.js)
- [ ] Basis-Szene mit Kamera und Beleuchtung
- [ ] 3-Lane-System mit Platzhalter-Geometrie
- [ ] Input-System (Swipe + Tastatur)
- [ ] Charakter-Bewegung (Lane-Wechsel, Springen, Rutschen)
- [ ] Endlos-Strecke (Chunk-Recycling)
- [ ] GitHub Pages Deployment

### Phase 2: Gameplay (Woche 3-4)
- [ ] Hindernis-System (Spawning + Kollision)
- [ ] Sterne (Spawning + Einsammeln + Score)
- [ ] Geschwindigkeitssteigerung
- [ ] Power-ups
- [ ] Game-Over-Logik
- [ ] HUD (Score, Distanz, Power-ups)
- [ ] Highscore (localStorage)

### Phase 3: Charakter & Grafik (Woche 5-6)
- [ ] Charakter-Modell erstellen (Blender)
- [ ] Animationen integrieren (Mixamo → GLB)
- [ ] Charakter-Customization-System
- [ ] Customization-UI-Screen
- [ ] Hindernis-Modelle erstellen
- [ ] Umgebungsgestaltung (erstes Theme)

### Phase 4: Polish (Woche 7-8)
- [ ] Sound-Integration (Howler.js)
- [ ] Partikel-Effekte (Sterne, Power-ups)
- [ ] Weitere Themes/Umgebungen
- [ ] Animations-Blending verfeinern
- [ ] Mobile-Performance-Optimierung
- [ ] Loading-Screen mit Fortschrittsbalken
- [ ] Titel-Screen & Menüs

### Phase 5: Testing & Release (Woche 9-10)
- [ ] Cross-Browser-Tests (Chrome, Safari, Firefox)
- [ ] Mobile-Tests (iOS Safari, Android Chrome)
- [ ] Performance-Profiling & Optimierung
- [ ] Asset-Komprimierung (gltf-transform)
- [ ] PWA-Manifest (optional: Offline-Support)
- [ ] Finales Deployment & README

---

## 12. Technische Risiken & Mitigationen

| Risiko | Wahrscheinlichkeit | Mitigation |
|--------|-------------------|-----------|
| Low-End-Mobile zu langsam | Mittel | Adaptive Quality, LOD, reduzierte Effekte |
| Große Asset-Downloads | Mittel | Lazy-Loading, Komprimierung, Loading-Screen |
| Touch-Latenz auf älteren Geräten | Niedrig | Pointer Events statt Touch Events, kein Debouncing |
| iOS Audio-Autoplay blockiert | Hoch | User-Interaction vor erstem Sound (Tap-to-Start) |
| Memory Leaks bei langen Sessions | Mittel | Striktes Object-Pooling, Dispose-Pattern |
| GLB-Animationen flackern | Niedrig | Animation-Blending mit CrossFade, korrekte Bone-Mappings |

---

## 13. Zusammenfassung der Technologie-Entscheidungen

```
┌────────────────────────────────────────────────────────┐
│  MANGA STAR RUNNER – Tech Stack                        │
├────────────────────────────────────────────────────────┤
│  Rendering:      Three.js (WebGL)                      │
│  Sprache:        TypeScript (strikt)                   │
│  Build:          Vite 6.x                              │
│  3D-Format:      glTF 2.0 / GLB (Draco-komprimiert)   │
│  Animationen:    Mixamo → Three.js AnimationMixer      │
│  Audio:          Howler.js                             │
│  Touch-Input:    Vanilla Pointer Events API            │
│  UI:             HTML/CSS Overlay (kein Framework)     │
│  State:          Eigene Klassen (kein ext. State-Mgmt) │
│  Persistenz:     localStorage                          │
│  Hosting:        GitHub Pages (statisch)               │
│  CI/CD:          GitHub Actions                        │
│  Modellierung:   Blender + Mixamo                      │
│  Komprimierung:  gltf-transform CLI                    │
└────────────────────────────────────────────────────────┘
```
