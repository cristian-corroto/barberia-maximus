# Barbería Maximus · web

Web de una página para Barbería Maximus (Collado Villalba), hecha con la plantilla `barberia-premium` de la skill `webs-negocios`. HTML, CSS y JS sin librerías ni compilación.

- **Publicada (vista previa):** https://cristian-corroto.github.io/barberia-maximus
- **Estado:** vista previa para enseñar al dueño. No se indexa en Google (`noindex`).

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `web/` | La web generada. Es lo que se publica. No se edita a mano: se regenera. |
| `fuente/` | `negocio.json` (todos los datos), `fotos/` originales y la ficha del portfolio (no se publica). |
| `web/_headers` | Cabeceras de seguridad, caché y `noindex` para la réplica en Cloudflare Pages; en GitHub Pages, el `noindex` va en cada página. |

## Cambiar algo

1. Edita `fuente/negocio.json` (textos, precios, horario, reseñas, fotos…).
2. Regenera:
   ```
   python ~/.claude/skills/webs-negocios/scripts/generar_barberia.py fuente/negocio.json web
   ```
   Necesita Python 3.12+ con Pillow, y ffmpeg para comprimir el vídeo.
3. Publica:
   ```
   npx wrangler pages deploy web --project-name barberia-maximus --branch main
   ```
   (proyecto `barberia-maximus` de Cloudflare Pages).
4. Commit y push.

Si el cambio es de diseño y vale para todas las barberías, se hace en la plantilla de la skill, no aquí.

## Antes de publicarla de verdad

- [ ] Permiso del dueño por escrito para publicar la web y usar nombre, logo, fotos y reseñas.
- [ ] Datos del aviso legal en `negocio.json`: `titular`, `nif`, `email`.
- [ ] Confirmar horario, precios, valoración (4,9) y plataforma de reservas (Yeasy).
- [ ] Preguntar si el vídeo de portada es real o generado (si es generado, solo vale como ambiente).
- [ ] Quitar el `noindex`: `"indexar": true` en `negocio.json`, regenerar y borrar la línea `X-Robots-Tag` de `web/_headers`.
- [ ] Dominio propio (opcional, ~10 €/año).
