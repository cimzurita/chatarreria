# Tuercas: Chatarrería

Juego de supervivencia con tu avatar de la cuenta de juegos: te mueves, tus armas disparan solas y aguantas 30 minutos de chatarra hasta vencer al Robot de Tuercas.

- **Controles:** arrastra el dedo en cualquier parte (palanca virtual) o usa WASD / flechas. `Esc` o `P` pausa; `1`–`4` eligen mejora.
- **12 ataques** (máximo 6 a la vez, nivel 1 a 5): Lanzatuercas, Chispa, Engranes, Mancha de aceite, Pulso, Llave bumerán, Láser, Clavos, Misiles, Lanzallamas, Minas y Martillo.
- **12 soportes** (máximo 6): Blindaje, Ruedas, Imán, Turbo, Potencia, Reparación, Batería, Duplicador, Mira, Propulsor, Tornillo de la suerte y Escudo de energía.
- **12 fusiones** (ataque al nivel 5 + su soporte) y **6 súper fusiones** (dos fusiones). La lista está en «Cómo se juega» y en la pausa.
- **Dificultad:** con el tiempo los enemigos ganan vida, velocidad y daño; desde los 5:00 aparecen élites y los drones disparan.
- **Jefes:** uno cada 2:30 (Aspiradora gigante, La Compactadora, Grúa magnética; cada vuelta más fuertes). A los 15:00 llega el Rey Chatarra; a los 30:00, el jefe final: el Robot de Tuercas. Derrotarlo gana la partida.
- **Pausa:** daño y daño por segundo de cada ataque, soportes, fusiones posibles, estadísticas, y ajustes de música, efectos, sacudida y números de daño.
- **Récords:** los 10 mejores en el navegador (sin cuenta todavía).

## Archivos

- `index.html`: pantallas y marcador.
- `sprites.js`: dibujos propios en SVG con volumen 2.5D, pasados a imagen una vez.
- `juego.js`: motor (canvas), armas, enemigos, jefes y récords.
- `sw.js`: juego sin conexión. Sube `VERSION` y `APP_VERSION` (index.html) en cada cambio.

## Probar

Desde la carpeta que contiene `chatarreria` y `juegos`:

```
python -m http.server 8765
```

y abre `http://127.0.0.1:8765/chatarreria/`.

Modo de prueba: `?prueba` (piloto automático), `&t=296` (empieza en ese segundo), `&sim=60` (simula 60 s de golpe), `&manual` (no elige mejoras solo), `&armas=sierra,laser` y `&sop=iman` (empieza con ese equipo), `&quieto` (no se mueve), `&pausa` (abre la pausa).

## Plan

1. Survivor jugable (esto).
2. Monedas y niveles por personaje, con taller.
3. Tickets, gacha y personajes nuevos (todo en Supabase, sin dinero real).
4. Jefe semanal y modo en grupo.
