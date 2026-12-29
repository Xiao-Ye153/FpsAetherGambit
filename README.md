# Gambit Arena — Catur FPS 3D
Konsep mirip FPS Chess: catur biasa, tapi setiap tangkapan diselesaikan lewat duel tembak orang pertama.
Next.js 14 + three.js r128. Jalankan: `npm install && npm run dev`. Deploy: push ke GitHub, import di Vercel.
```
lib/engine/chess.ts   aturan catur (dipakai ulang dari Aether Gambit)
lib/game/skins.ts     6 model bidak dari Aether Gambit (5 prosedural + kayu .glb)
lib/game/backgrounds.ts 11 latar (10 dari Aether Gambit + Kamar Kayu)
lib/game/magic.ts     12 spell sinematik (2 per bidak) + gfx.ts (bloom, refleksi, vinyet, preset grafik)
lib/game/kills.ts     24 animasi kill (4 per bidak) · fx.ts efek/partikel · audio.ts suara · stage.ts penghubung
lib/game/wood.ts      loader model kayu (public/models/wood.glb, CC0)
lib/game/pieces.ts    helper toon untuk ruangan
lib/game/duel.ts      arena FPS, senjata & skill tiap bidak, AI musuh
components/Game.tsx   papan 3D, giliran, bot, alur duel
```
Skill: Pawn pistol+dinding · Knight panah+lompat · Bishop sinar+blink · Rook sniper+perisai · Queen SMG+heal · King pedang+hantaman.
Belum ada: multiplayer online, en passant, suara, 

Tekstur efek di public/vfx/: VFX Essentials Free (r1nzl3rrr) dan Pixel Dreamer Studio. Boleh dipakai di game, tapi tidak boleh disebar ulang sebagai paket tekstur.
Pedang: pion & raja.
