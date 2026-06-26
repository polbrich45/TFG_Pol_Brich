from rest_framework import serializers
from .models import Noticia,Alineacion, Jugador

class NoticiaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Noticia
        fields = ['id', 'titulo', 'slug','texto', 'fecha', 'intro']

class JugadorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Jugador
        fields = ['nombre', 'posicion']

class AlineacionSerializer(serializers.ModelSerializer):
    # Devuelve solo los nombres de los jugadores
    jugadores = serializers.SlugRelatedField(
        many=True,
        read_only=True,
        slug_field='nombre'
    )

    class Meta:
        model = Alineacion
        fields = ['id', 'usuario_id', 'jugadores', 'fecha_creacion']
