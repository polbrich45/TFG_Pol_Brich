import psycopg2

try:
    conn = psycopg2.connect(
        dbname="fantasia",
        user="postgres",
        password="Monquimpolbrich.115",
        host="127.0.0.1",
        port="5432"
    )
    print("Conexión exitosa")
except Exception as e:
    print(f"Error al conectar: {e}")