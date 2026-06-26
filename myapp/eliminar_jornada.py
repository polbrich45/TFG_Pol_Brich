import json
from pathlib import Path

# Obtener la ruta base del proyecto dinámicamente
BASE_DIR = Path(__file__).resolve().parent.parent

def eliminar_primera_jornada(archivo):
    try:
        # Leer el contenido del archivo JSON
        with open(archivo, 'r', encoding='utf-8') as f:
            jornadas = json.load(f)
        
        # Verificar que el archivo no esté vacío y tenga jornadas
        if jornadas and isinstance(jornadas, list):
            # Eliminar la primera jornada
            jornadas = jornadas[1:]
            
            # Sobrescribir el archivo con las jornadas restantes
            with open(archivo, 'w', encoding='utf-8') as f:
                json.dump(jornadas, f, indent=2, ensure_ascii=False)
            
            print("Primera jornada eliminada correctamente.")
        else:
            print("El archivo no contiene jornadas válidas.")
    
    except FileNotFoundError:
        print(f"El archivo '{archivo}' no existe.")
    except json.JSONDecodeError:
        print("Error al leer el archivo JSON.")
    except Exception as e:
        print(f"Ocurrió un error: {e}")

# Uso de la función
archivo_jornadas = BASE_DIR / 'myapp' / 'data' / 'partidos_jornada.json' 
eliminar_primera_jornada(archivo_jornadas)
