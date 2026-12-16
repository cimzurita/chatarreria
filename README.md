# Tuercas: Chatarrería

Juego de supervivencia con el robot de Tuercas: te mueves, tus armas disparan solas y aguantas 15 minutos de chatarra.

- **Controles:** arrastra el dedo en cualquier parte (palanca virtual) o usa WASD / flechas. `Esc` o `P` pausa; `1`–`3` eligen mejora.
- **Armas:** Lanzatuercas, Chispa, Engranes, Mancha de aceite y Pulso (nivel 1 a 5).
- **Mejoras:** Blindaje, Ruedas, Imán, Turbo, Potencia y Reparación (hasta 4 de cada tipo a la vez).
- **Evoluciones:** arma al nivel 5 + su mejora compañera: Metralla, Tormenta magnética, Sierra circular, Derrame y Sobrecarga.
- **Jefes:** Aspiradora gigante (5:00) y La Compactadora (10:00); hordas a los 3:00, 7:30 y 12:00.
- **Récords:** los 10 mejores tiempos en el navegador (fase 1, sin cuenta todavía).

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

Modo de prueba: `?prueba` (piloto automático), `&t=296` (empieza en ese segundo), `&sim=60` (simula 60 s de golpe), `&manual` (no elige mejoras solo).

## Plan

1. Survivor jugable (esto).
2. Monedas y niveles por personaje, con taller.
3. Tickets, gacha y personajes nuevos (todo en Supabase, sin dinero real).
4. Jefe semanal y modo en grupo.
