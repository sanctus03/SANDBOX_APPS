# =============================================================================
# GENERADOR DE ICONOS (LOGO "A" CON GRÁFICO DE BARRAS)
# -----------------------------------------------------------------------------
# Crea todos los iconos de la app a partir del logo original
# (web-app/logo-fuente.png: un cuadrado de esquinas redondeadas, fondo oscuro y
# una "A" verde con un gráfico de barras):
#   - Iconos de la web app para la pantalla de inicio (iPhone y Android).
#   - Favicon (icono de la pestaña del navegador).
#   - Logo de la cabecera de Inicio (assets/logo.png).
#   - Iconos de la app nativa (assets/icon.png, splash y Android).
#
# Solo hace falta ejecutarlo si cambia el logo:
#     pip install pillow
#     python3 web-app/generar-iconos.py
# =============================================================================

# Path facilita trabajar con rutas de archivos.
from pathlib import Path

# Image crea y transforma imágenes, ImageDraw dibuja en ellas e ImageFilter las difumina.
from PIL import Image, ImageDraw, ImageFilter

# Carpeta raíz del proyecto (la carpeta que contiene a web-app/).
RAIZ = Path(__file__).resolve().parent.parent
# Logo original: cuadrado de 1024 × 1024 con las esquinas redondeadas sobre negro.
FUENTE = RAIZ / "web-app/logo-fuente.png"
# Carpeta de salida de los iconos de la web app.
SALIDA = RAIZ / "web-app/iconos"
# Carpeta de recursos de la app.
ASSETS = RAIZ / "assets"
# Radio de las esquinas del logo original (en proporción a su lado): unos 222 px de 1084.
RADIO = 0.205
# Color oscuro del fondo del logo (para rellenar alrededor en los iconos recortables).
FONDO_OSCURO = (2, 22, 28)


def cargar():
    """Abre el logo original en color (sin transparencia)."""
    # Abrimos y convertimos a RGB.
    return Image.open(FUENTE).convert("RGB")


def recortar_centro(imagen, margen):
    """Quita un margen (en proporción, 0 a 0,5) de cada lado y devuelve el centro."""
    # Lado de la imagen.
    lado = imagen.width
    # Píxeles a quitar de cada lado.
    quitar = round(lado * margen)
    # Recortamos el cuadrado central.
    return imagen.crop((quitar, quitar, lado - quitar, lado - quitar))


def a_sangre(imagen):
    """Icono que llena todo el cuadrado (sin esquinas negras): el iPhone y Android lo redondean solos."""
    # Quitamos un 4 % de cada lado: las esquinas negras que quedan son tan pequeñas que el recorte del móvil las tapa.
    return recortar_centro(imagen, 0.04)


def con_esquinas_transparentes(imagen, tamano):
    """Reduce el logo y deja transparente lo que hay fuera del cuadrado redondeado."""
    # Reducimos con buena calidad y añadimos canal de transparencia.
    pequeno = imagen.resize((tamano, tamano), Image.LANCZOS).convert("RGBA")
    # Máscara a 4 veces el tamaño para que el borde quede suave.
    grande = tamano * 4
    # Máscara negra (transparente) del tamaño ampliado.
    mascara = Image.new("L", (grande, grande), 0)
    # Cuadrado redondeado blanco (visible) con el mismo radio que el logo.
    ImageDraw.Draw(mascara).rounded_rectangle([(0, 0), (grande - 1, grande - 1)], radius=round(grande * RADIO), fill=255)
    # Reducimos la máscara al tamaño final (bordes suavizados).
    pequeno.putalpha(mascara.resize((tamano, tamano), Image.LANCZOS))
    # Devolvemos el logo con las esquinas transparentes.
    return pequeno


def recortable(imagen, tamano, escala):
    """Icono para Android que puede recortarse en círculo: el logo más pequeño sobre el fondo oscuro del logo."""
    # Centro del logo sin esquinas (solo el fondo oscuro y la "A").
    centro = recortar_centro(imagen, 0.11)
    # Fondo liso del color oscuro del logo.
    fondo = Image.new("RGB", (tamano, tamano), FONDO_OSCURO)
    # Logo reducido a la escala indicada.
    lado = round(tamano * escala)
    # Reducimos el centro del logo.
    logo = centro.resize((lado, lado), Image.LANCZOS)
    # Máscara con los bordes difuminados: el logo se funde con el fondo sin que se note su borde cuadrado.
    mascara = Image.new("L", (lado, lado), 0)
    # Cuadrado blanco algo más pequeño que el logo...
    borde = round(lado * 0.1)
    # ...dibujado en el centro de la máscara...
    ImageDraw.Draw(mascara).rectangle([(borde, borde), (lado - borde, lado - borde)], fill=255)
    # ...y difuminado para que el paso sea suave.
    mascara = mascara.filter(ImageFilter.GaussianBlur(borde / 2))
    # Lo pegamos centrado sobre el fondo, usando la máscara.
    fondo.paste(logo, ((tamano - lado) // 2, (tamano - lado) // 2), mascara)
    # Devolvemos el icono.
    return fondo


def guardar(imagen, tamano, ruta):
    """Reduce la imagen al tamaño indicado (con buena calidad) y la guarda."""
    # LANCZOS es un método de reducción que mantiene los bordes nítidos.
    imagen.resize((tamano, tamano), Image.LANCZOS).save(ruta, optimize=True)


# Creamos la carpeta de salida si no existe.
SALIDA.mkdir(parents=True, exist_ok=True)
# Logo original.
logo = cargar()
# Versión que llena todo el cuadrado.
lleno = a_sangre(logo)

# Iconos de la web app: iPhone (180, sin transparencias) y Android/Chrome (192 y 512).
guardar(lleno, 180, SALIDA / "apple-touch-icon.png")
guardar(lleno, 192, SALIDA / "icono-192.png")
guardar(lleno, 512, SALIDA / "icono-512.png")
# Icono recortable de Android: la "A" al 78 % para que quepa en el círculo.
recortable(logo, 512, 0.78).save(SALIDA / "icono-maskable-512.png", optimize=True)

# Favicon con las esquinas redondeadas transparentes.
con_esquinas_transparentes(logo, 48).save(ASSETS / "favicon.png", optimize=True)
# Logo de la cabecera de Inicio (se ve a unos 34 px; 3 veces más grande para pantallas nítidas).
con_esquinas_transparentes(logo, 120).save(ASSETS / "logo.png", optimize=True)

# App nativa: icono de iOS (1024, sin transparencias) y pantalla de carga.
guardar(lleno, 1024, ASSETS / "icon.png")
con_esquinas_transparentes(logo, 512).save(ASSETS / "splash-icon.png", optimize=True)
# Android: primer plano con la "A" (dentro de la zona segura) y fondo oscuro.
recortable(logo, 512, 0.62).save(ASSETS / "android-icon-foreground.png", optimize=True)
Image.new("RGB", (512, 512), FONDO_OSCURO).save(ASSETS / "android-icon-background.png", optimize=True)
# Android (iconos de un solo color): la "A" en blanco sobre transparente, sacada de los píxeles verdes claros.
centro = recortar_centro(logo, 0.11).resize((432, 432), Image.LANCZOS)
# Imagen nueva transparente que llenamos con la forma de la "A".
mono = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
# Más opaco cuanto más verde es el píxel (el fondo oscuro queda transparente).
mono.putalpha(centro.getchannel("G").point(lambda g: 0 if g < 90 else min(255, (g - 90) * 3)))
# Blanco donde hay forma.
blanco = Image.new("RGBA", (432, 432), (255, 255, 255, 255))
# Copiamos la transparencia calculada al blanco.
blanco.putalpha(mono.getchannel("A"))
# Reducimos la forma al 70 % y la centramos para que quepa en la zona segura.
final = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
# Pegamos la forma reducida en el centro.
final.paste(blanco.resize((302, 302), Image.LANCZOS), (65, 65))
# Guardamos el icono de un solo color.
final.save(ASSETS / "android-icon-monochrome.png", optimize=True)

# Avisamos de que todo ha ido bien.
print("Iconos generados en", SALIDA, "y", ASSETS)
