from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from django.core.validators import validate_email
from django.contrib.auth import login, logout, authenticate
from django.db import transaction
from django.http import JsonResponse
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.core.exceptions import ValidationError
from django.utils.html import escape
from myapp.models import FailedAttempt, Contacto
from rest_framework import status
import json
import os
import csv
import logging
from django.conf import settings
from django_ratelimit.decorators import ratelimit
from django.views import View
from django.http import JsonResponse
from .models import Noticia
from django.core.paginator import Paginator
from django.utils.text import slugify
from django.views.decorators.csrf import csrf_exempt
from rest_framework.pagination import PageNumberPagination
from rest_framework.generics import ListAPIView
from .models import Noticia
from .serializers import NoticiaSerializer
from rest_framework import viewsets, status
from rest_framework.decorators import action
from .models import Alineacion, Jugador
from .serializers import AlineacionSerializer

class AlineacionViewSet(viewsets.ViewSet):

    @action(detail=False, methods=['get'])
    def obtener_alineacion(self, request):
        usuario_id = request.query_params.get('usuario_id')
        if not usuario_id:
            return Response({"error": "Usuario no especificado"}, status=status.HTTP_400_BAD_REQUEST)

        alineacion = Alineacion.objects.filter(usuario_id=usuario_id).order_by('-fecha_creacion').first()
        if alineacion:
            serializer = AlineacionSerializer(alineacion)
            return Response(serializer.data)
        return Response({"mensaje": "No se encontró alineación"}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def guardar_alineacion(self, request):
        usuario_id = request.data.get('usuario_id')
        jugadores_ids = request.data.get('jugadores')

        if not usuario_id or not jugadores_ids:
            return Response({"error": "Datos incompletos"}, status=status.HTTP_400_BAD_REQUEST)

        print("Usuario ID:", usuario_id)  # Verificar ID usuario
        print("Jugadores IDs:", jugadores_ids)  # Verificar lista de IDs

        # Verificar que los jugadores existan
        jugadores = Jugador.objects.filter(id__in=jugadores_ids)
        print("Jugadores encontrados:", jugadores)

        if not jugadores.exists():
            return Response({"error": "No se encontraron jugadores con los IDs proporcionados."}, status=status.HTTP_400_BAD_REQUEST)

        alineacion = Alineacion.objects.create(usuario_id=usuario_id)
        alineacion.jugadores.set(jugadores)
        alineacion.save()

        return Response({"mensaje": "Alineación guardada exitosamente"})

class NoticiaPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 20

class NoticiaListView(ListAPIView):
    queryset = Noticia.objects.all().order_by('-fecha')
    serializer_class = NoticiaSerializer
    pagination_class = NoticiaPagination

class NoticiasView(View):
    def get(self, request):
        noticias = Noticia.objects.all().order_by('-fecha')
        paginator = Paginator(noticias, 10)  # 10 noticias por página
        page_number = request.GET.get('page', 1)
        page_obj = paginator.get_page(page_number)

        data = {
            "count": paginator.count,  # Total de noticias
            "results": [
                {
                    "key": noticia.id,
                    "titulo": noticia.titulo,
                    "slug": noticia.slug,
                    "texto": noticia.texto,
                    "fecha": noticia.fecha.strftime('%Y-%m-%d'),
                    "intro": noticia.intro
                }
                for noticia in page_obj
            ]
        }

        return JsonResponse(data, safe=False)
class NoticiaDetalleView(View):
    def get(self, request, slug):
        formatted_slug = slugify(slug)  # Asegura consistencia en el slug
        try:
            noticia = Noticia.objects.get(slug=formatted_slug)
            data = {
                "key": noticia.id,
                "titulo": noticia.titulo,
                "slug": noticia.slug,
                "texto": noticia.texto,
                "fecha": noticia.fecha.strftime('%Y-%m-%d'),
                "intro": noticia.intro
            }
            return JsonResponse(data)
        except Noticia.DoesNotExist:
            return JsonResponse({'error': 'Noticia no encontrada'}, status=404)




BASE_DIR = settings.BASE_DIR
logger = logging.getLogger(__name__)

# 🔍 Obtener la IP del cliente
def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip

# 🔐 Verificación de sesión
def session_view(request):
    if request.method == "GET":
        if request.user.is_authenticated:
            return JsonResponse({"user": {"email": request.user.email, "name": request.user.username}}, status=200)
        return JsonResponse({"user": None, "message": "No hay sesión activa."}, status=200)
    return JsonResponse({"error": "Método no permitido."}, status=405)

# 🔑 Login con limitador de intentos
@csrf_exempt
@ratelimit(key='ip', rate='5/15m', method='POST', block=True)  # ❌ Máx. 5 intentos de login por minuto
def login_user(request):
    if request.method == "POST":
        ip = get_client_ip(request)

        if FailedAttempt.is_ip_blocked(ip, "/api/login/"):
            return JsonResponse({"error": "Demasiados intentos fallidos. Inténtalo más tarde."}, status=429)

        try:
            body = json.loads(request.body)
            email = body.get("email", "").strip()
            password = body.get("password", "").strip()

            if not email or not password:
                return JsonResponse({"error": "Correo y contraseña son obligatorios."}, status=400)

            user = authenticate(username=email, password=password)
            if user:
                login(request, user)
                return JsonResponse({"message": "Inicio de sesión exitoso."}, status=200)
            
            FailedAttempt.objects.create(ip_address=ip, endpoint="/api/login/")
            return JsonResponse({"error": "Credenciales inválidas."}, status=401)

        except json.JSONDecodeError:
            return JsonResponse({"error": "Error en el formato de la solicitud."}, status=400)
        except Exception as e:
            logger.error(f"Error en login: {e}")
            return JsonResponse({"error": "Error interno del servidor."}, status=500)

    return JsonResponse({"error": "Método no permitido."}, status=405)

# 🔐 Cierre de sesión
@csrf_exempt
def logout_user(request):
    if request.method == "POST":
        logout(request)
        return JsonResponse({"message": "Sesión cerrada con éxito."}, status=200)
    return JsonResponse({"error": "Método no permitido."}, status=405)

# 📌 Registro de usuario con limitador de intentos
@csrf_exempt
@ratelimit(key='ip', rate='3/15m', method='POST', block=True)  # ❌ Máx. 3 intentos de registro por minuto
def register_user(request):
    if request.method == "POST":
        ip = get_client_ip(request)

        if FailedAttempt.is_ip_blocked(ip, "/api/register/"):
            return JsonResponse({"error": "Demasiados intentos fallidos. Inténtalo más tarde."}, status=429)

        try:
            body = json.loads(request.body)
            email = body.get("email", "").strip()
            password = body.get("password", "").strip()

            if not email or not password:
                return JsonResponse({"error": "El correo y la contraseña son obligatorios."}, status=400)

            validate_email(email)

            if len(password) < 10:
                return JsonResponse({"error": "La contraseña debe tener al menos 10 caracteres."}, status=400)

            if User.objects.filter(email=email).exists():
                return JsonResponse({"error": "El correo ya está registrado."}, status=400)

            with transaction.atomic():
                user = User.objects.create_user(username=email, email=email, password=password)

            login(request, user)

            return JsonResponse({"message": "Registro exitoso.", "user": {"email": user.email, "username": user.username}}, status=201)

        except ValidationError:
            return JsonResponse({"error": "Correo electrónico inválido."}, status=400)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Error en el formato de la solicitud."}, status=400)
        except Exception as e:
            logger.error(f"Error en registro: {e}")
            FailedAttempt.objects.create(ip_address=ip, endpoint="/api/register/")
            return JsonResponse({"error": "Error interno del servidor."}, status=500)

    return JsonResponse({"error": "Método no permitido."}, status=405)

# 📊 API de partidos
class PartidosView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            with open(os.path.join(BASE_DIR, "myapp", "data", "partidos_jornada.json"), 'r', encoding='utf-8') as file:
                data = json.load(file)
                return Response(data)
        except FileNotFoundError:
            return Response({"error": "Archivo no encontrado"}, status=404)
        except Exception as e:
            logger.error(f"Error al leer partidos: {e}")
            return Response({"error": "Error interno del servidor."}, status=500)

# ⚽ API de jugadores
class JugadoresView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            csv_file_path = os.path.join(BASE_DIR, "myapp", "data", "data_players.csv")
            jugadores = []
            with open(csv_file_path, 'r', encoding='utf-8') as file:
                csv_reader = csv.DictReader(file)
                for row in csv_reader:
                    jugadores.append(row)
            return Response(jugadores)
        except FileNotFoundError:
            return Response({"error": "Archivo no encontrado"}, status=404)
        except Exception as e:
            logger.error(f"Error al leer jugadores: {e}")
            return Response({"error": "Error interno del servidor."}, status=500)

@ratelimit(key='ip', rate='5/1m', method='POST', block=True)
@api_view(['POST'])
def guardar_contacto(request):
    data = request.data
    ip = get_client_ip(request)  # 📌 Obtener IP del usuario

    # 📌 Validar que la IP no haya enviado más de 20 mensajes en las últimas 24h
    limite_diario = 20
    hace_24_horas = now() - timedelta(hours=24)
    mensajes_recientes = Contacto.objects.filter(ip=ip, created_at__gte=hace_24_horas).count()

    if mensajes_recientes >= limite_diario:
        return Response({'error': 'Has alcanzado el límite de mensajes. Inténtalo más tarde.'}, status=429)

    # 🔒 Sanitizar y validar entrada del usuario
    name = escape(data.get('name', '').strip())
    email = escape(data.get('email', '').strip())
    message = escape(data.get('message', '').strip())

    # 🛑 Evitar caracteres extraños en el nombre
    if not re.match(r"^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,255}$", name):
        return Response({'error': 'El nombre solo puede contener letras y espacios.'}, status=400)

    # 📧 Validar correo electrónico
    try:
        validate_email(email)
    except ValidationError:
        return Response({'error': 'Correo electrónico inválido.'}, status=400)

    # 📌 Validar mensaje entre 10 y 250 caracteres
    if len(message) < 10 or len(message) > 250:
        return Response({'error': 'El mensaje debe tener entre 10 y 250 caracteres.'}, status=400)

    # 📥 Guardar mensaje en la base de datos
    Contacto.objects.create(name=name, email=email, message=message, ip=ip)

    return Response({'message': 'Tu mensaje se ha enviado correctamente.'}, status=201)