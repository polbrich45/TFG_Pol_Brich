from django.db import models
from django.utils.timezone import now
from datetime import timedelta
from django.core.validators import MinLengthValidator, EmailValidator
from django.db import models
from rest_framework import serializers
from django.core.validators import MinLengthValidator


# Configuración de intentos fallidos y bloqueo
MAX_ATTEMPTS = 5
BLOCK_TIME = timedelta(minutes=15)

class FailedAttempt(models.Model):
    """
    Modelo para registrar intentos fallidos de acceso o registro.
    """
    ip_address = models.GenericIPAddressField()
    endpoint = models.CharField(max_length=255)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"IP: {self.ip_address} | Endpoint: {self.endpoint} | Timestamp: {self.timestamp}"

    @staticmethod
    def is_ip_blocked(ip, endpoint):
        """
        Verifica si una IP debe ser bloqueada debido a intentos fallidos recientes.
        """
        recent_attempts = FailedAttempt.objects.filter(
            ip_address=ip,
            endpoint=endpoint,
            timestamp__gte=now() - BLOCK_TIME
        )
        return recent_attempts.count() >= MAX_ATTEMPTS


class Contacto(models.Model):
    name = models.CharField(
        max_length=255,
        validators=[MinLengthValidator(2)]  # Mínimo de 2 caracteres
    )
    email = models.EmailField()
    message = models.TextField(
        max_length=250,  # Límite de 250 caracteres
        validators=[MinLengthValidator(10)]  # Mínimo de 10 caracteres
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.email}"
    

class Noticia(models.Model):
    titulo = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    texto = models.TextField()
    fecha = models.DateField(auto_now_add=True)
    intro = models.TextField(default=" ")

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.titulo)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.titulo

class NoticiaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Noticia
        fields = ['id', 'titulo', 'slug', 'texto', 'fecha', 'intro']

class Jugador(models.Model):
    nombre = models.CharField(max_length=100, unique=True)  # Asegúrate de que sea único
    posicion = models.CharField(max_length=10)

class Alineacion(models.Model):
    usuario_id = models.IntegerField()
    jugadores = models.ManyToManyField(Jugador)
    fecha_creacion = models.DateTimeField(auto_now_add=True)


