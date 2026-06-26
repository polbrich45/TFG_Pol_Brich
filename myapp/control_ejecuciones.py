import datetime
import os

# Ruta al archivo con las fechas
archivo_fechas = "/inicio_jornadas.txt"

# Fecha actual
hoy = datetime.datetime.now().strftime("%Y-%m-%d")

# Leer el archivo y comprobar si hoy es una de las fechas
try:
    with open(archivo_fechas, "r") as file:
        fechas = [linea.strip() for linea in file]

    if hoy in fechas:
        print(f"Ejecutando scripts para la fecha: {hoy}")
        # Ejecutar laliga_model.py
        os.system("python3 /ruta/a/laliga_model.py")
        # Ejecutar laliga_preprocess.py
        os.system("python3 /ruta/a/laliga_preprocess.py")
        # Ejecutar eliminar_jornada.py
        os.system("python3 /ruta/a/eliminar_jornada.py")
    else:
        print(f"No hay scripts programados para hoy: {hoy}")
except FileNotFoundError:
    print(f"El archivo '{archivo_fechas}' no existe. Asegúrate de que la ruta es correcta.")
except Exception as e:
    print(f"Ocurrió un error: {e}")
