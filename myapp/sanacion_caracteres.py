import os
import shutil
import pandas as pd
from pathlib import Path

# BASE_DIR será la ruta del directorio donde se encuentra este script
BASE_DIR = Path(__file__).resolve().parent.parent
# 🔍 Función para sanitizar el nombre del archivo (quita acentos y caracteres especiales)
def sanitize_file_name(file_name):
    if not file_name:
        return "unknown"

    accents_map = {
        'á': 'a', 'à': 'a', 'ä': 'a', 'â': 'a', 'ã': 'a', 'å': 'a', 'ā': 'a', 'ă': 'a', 'ą': 'a',
        'Á': 'A', 'À': 'A', 'Ä': 'A', 'Â': 'A', 'Ã': 'A', 'Å': 'A', 'Ā': 'A', 'Ă': 'A', 'Ą': 'A',

        'é': 'e', 'è': 'e', 'ë': 'e', 'ê': 'e', 'ē': 'e', 'ĕ': 'e', 'ė': 'e', 'ę': 'e', 'ě': 'e',
        'É': 'E', 'È': 'E', 'Ë': 'E', 'Ê': 'E', 'Ē': 'E', 'Ĕ': 'E', 'Ė': 'E', 'Ę': 'E', 'Ě': 'E',

        'í': 'i', 'ì': 'i', 'ï': 'i', 'î': 'i', 'ĩ': 'i', 'ī': 'i', 'ĭ': 'i', 'į': 'i', 'ı': 'i',
        'Í': 'I', 'Ì': 'I', 'Ï': 'I', 'Î': 'I', 'Ĩ': 'I', 'Ī': 'I', 'Ĭ': 'I', 'Į': 'I', 'İ': 'I',

        'ó': 'o', 'ò': 'o', 'ö': 'o', 'ô': 'o', 'õ': 'o', 'ø': 'o', 'ō': 'o', 'ŏ': 'o', 'ő': 'o',
        'Ó': 'O', 'Ò': 'O', 'Ö': 'O', 'Ô': 'O', 'Õ': 'O', 'Ø': 'O', 'Ō': 'O', 'Ŏ': 'O', 'Ő': 'O',

        'ú': 'u', 'ù': 'u', 'ü': 'u', 'û': 'u', 'ũ': 'u', 'ū': 'u', 'ŭ': 'u', 'ů': 'u', 'ű': 'u',
        'Ú': 'U', 'Ù': 'U', 'Ü': 'U', 'Û': 'U', 'Ũ': 'U', 'Ū': 'U', 'Ŭ': 'U', 'Ů': 'U', 'Ű': 'U',

        'ñ': 'n', 'ń': 'n', 'ň': 'n', 'ņ': 'n', 'ŉ': 'n',
        'Ñ': 'N', 'Ń': 'N', 'Ň': 'N', 'Ņ': 'N', 'ŉ': 'N',

        'ç': 'c', 'ć': 'c', 'č': 'c', 'ĉ': 'c', 'ċ': 'c',
        'Ç': 'C', 'Ć': 'C', 'Č': 'C', 'Ĉ': 'C', 'Ċ': 'C',

        'ğ': 'g', 'Ğ': 'G', 
        'ı': 'i', 'İ': 'I', 
        'ş': 's', 'Ş': 'S', 

        'ł': 'l', 'ľ': 'l', 'ļ': 'l', 'ŀ': 'l',
        'Ł': 'L', 'Ľ': 'L', 'Ļ': 'L', 'Ŀ': 'L',

        'đ': 'd', 'ď': 'd', 'ð': 'd',
        'Đ': 'D', 'Ď': 'D', 'Ð': 'D',

        'ř': 'r', 'ŕ': 'r', 'ŗ': 'r',
        'Ř': 'R', 'Ŕ': 'R', 'Ŗ': 'R',

        'ś': 's', 'š': 's', 'ş': 's', 'ŝ': 's',
        'Ś': 'S', 'Š': 'S', 'Ş': 'S', 'Ŝ': 'S',

        'ț': 't', 'ţ': 't', 'ť': 't', 'ŧ': 't',
        'Ț': 'T', 'Ţ': 'T', 'Ť': 'T', 'Ŧ': 'T',

        'ž': 'z', 'ź': 'z', 'ż': 'z',
        'Ž': 'Z', 'Ź': 'Z', 'Ż': 'Z',

        'þ': 'th', 'Þ': 'Th',
        'æ': 'ae', 'Æ': 'AE',
        'œ': 'oe', 'Œ': 'OE',
        'ß': 'ss'
            }

    # Reemplazar caracteres según el mapa
    without_accents = ''.join(accents_map.get(char, char) for char in file_name)

    # Reemplazar espacios con guiones bajos y quitar caracteres especiales
    sanitized_file_name = without_accents.replace(' ', '_')
    sanitized_file_name = ''.join(c for c in sanitized_file_name if c.isalnum() or c in "_-")
    
    return sanitized_file_name

# 📂 Directorio donde están las imágenes de los jugadores
players_folder = './front_end/public/Players'



# Ruta universal del CSV
csv_file_path = BASE_DIR / 'myapp' / 'data' / 'data_players.csv'

print(f"Ruta del archivo CSV: {csv_file_path}")


# 📂 Imagen por defecto si no existe la del jugador
default_image = os.path.join(players_folder, 'unknown.svg')

# 📌 Leer los nombres de los jugadores desde el CSV
df = pd.read_csv(csv_file_path)

# 🔥 Recorrer cada jugador en el CSV
for index, row in df.iterrows():
    player_name = row['Nombre']  # Ajusta según la estructura del CSV
    sanitized_name = sanitize_file_name(player_name) + '.png'
    player_image_path = os.path.join(players_folder, sanitized_name)

    # 📌 Si el archivo del jugador no existe, copiar la imagen por defecto
    if not os.path.exists(player_image_path):
        shutil.copy(default_image, player_image_path)
        print(f'📌 Imagen no encontrada. Copiando {default_image} -> {sanitized_name}')
    else:
        print(f'✅ Imagen encontrada: {sanitized_name}')
