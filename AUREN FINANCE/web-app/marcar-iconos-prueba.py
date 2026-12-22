# =============================================================================
# MARCAR LOS ICONOS DE LA PRUEBA
# -----------------------------------------------------------------------------
# Pone una banda inferior con el texto "PRUEBA" en los iconos, para no confundir
# esta versión con la app real. Siempre parte de los originales guardados en
# iconos-originales/, así que se puede ejecutar las veces que haga falta.
#
# Uso (necesita Pillow):   python3 web-app/marcar-iconos-prueba.py
# =============================================================================

# Path maneja rutas de archivos.
from pathlib import Path

# Pillow: abrir imágenes, dibujar y usar letras.
from PIL import Image, ImageDraw, ImageFont

# Carpeta de este script (web-app/).
WEB = Path(__file__).resolve().parent
# Iconos originales, sin marcar.
ORIGINALES = WEB / "iconos-originales"
# Color de la banda (ámbar, para que destaque sobre el fondo oscuro).
COLOR_BANDA = (245, 166, 35, 255)
# Color del texto.
COLOR_TEXTO = (20, 24, 28, 255)

# Cada original y dónde se guarda ya marcado.
DESTINOS = {
    "apple-touch-icon.png": WEB / "iconos" / "apple-touch-icon.png",  # iPhone.
    "icono-192.png": WEB / "iconos" / "icono-192.png",  # Android pequeño.
    "icono-512.png": WEB / "iconos" / "icono-512.png",  # Android grande.
    "icono-maskable-512.png": WEB / "iconos" / "icono-maskable-512.png",  # Android recortable.
    "favicon.png": WEB.parent / "assets" / "favicon.png",  # Pestaña del navegador.
}


# Marca un icono.
def marcar(nombre: str, destino: Path) -> None:
    # Original con transparencia.
    original = Image.open(ORIGINALES / nombre).convert("RGBA")
    # Tamaño final.
    ancho, alto = original.size
    # Se dibuja 8 veces más grande y se reduce: los bordes quedan suaves.
    escala = 8
    # Capa vacía donde va la banda.
    capa = Image.new("RGBA", (ancho * escala, alto * escala), (0, 0, 0, 0))
    # Para dibujar en ella.
    dibujo = ImageDraw.Draw(capa)
    # El icono recortable solo garantiza el círculo central (80 %): la banda va más arriba.
    recortable = "maskable" in nombre
    # El favicon es diminuto: su banda es más alta para que se note.
    pequeno = ancho <= 64
    # Alto de la banda según el caso.
    parte = 0.36 if pequeno else 0.15 if recortable else 0.2
    # Borde inferior de la banda (en proporción).
    abajo = 0.81 if recortable else 1.0
    # Borde superior.
    arriba = abajo - parte
    # En el recortable la banda es una píldora dentro de la zona segura; en los demás, de lado a lado.
    izquierda, derecha = (0.26, 0.74) if recortable else (0.0, 1.0)
    # Rectángulo de la banda en píxeles de la capa.
    caja = (izquierda * ancho * escala, arriba * alto * escala, derecha * ancho * escala, abajo * alto * escala)
    # Dibujamos la banda.
    dibujo.rounded_rectangle(caja, radius=(parte * alto * escala / 2) if recortable else 0, fill=COLOR_BANDA)
    # Texto: en el favicon no cabe la palabra, basta la inicial.
    texto = "P" if pequeno else "PRUEBA"
    # Letra incluida en Pillow, al tamaño de la banda.
    letra = ImageFont.load_default(size=parte * alto * escala * 0.72)
    # Centro de la banda.
    centro = ((caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2)
    # Texto centrado, con un trazo fino para que se vea más grueso.
    dibujo.text(centro, texto, font=letra, fill=COLOR_TEXTO, anchor="mm", stroke_width=round(escala * ancho / 512), stroke_fill=COLOR_TEXTO)
    # Reducimos la capa al tamaño del icono.
    capa = capa.resize((ancho, alto), Image.LANCZOS)
    # La banda solo se pinta donde el icono no es transparente (respeta las esquinas redondeadas).
    capa.putalpha(Image.composite(capa.getchannel("A"), Image.new("L", (ancho, alto), 0), original.getchannel("A")))
    # Juntamos y guardamos.
    Image.alpha_composite(original, capa).save(destino, optimize=True)


# Marcamos todos.
for nombre, destino in DESTINOS.items():
    # Uno a uno.
    marcar(nombre, destino)
    # Lo decimos.
    print(f"Marcado {destino.relative_to(WEB.parent)}")
