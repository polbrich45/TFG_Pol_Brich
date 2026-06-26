from django.urls import path
from myapp.views import (
    PartidosView, JugadoresView, login_user,
    register_user, session_view, logout_user, guardar_contacto,
    NoticiasView, NoticiaDetalleView,AlineacionViewSet
)

urlpatterns = [
    path("api/session/", session_view, name="session_view"),
    path('api/login/', login_user, name='login_user'),
    path('api/register/', register_user, name='register_user'),
    path('api/logout/', logout_user, name='logout_user'),
    path('api/partidos/', PartidosView.as_view(), name='partidos'),
    path('api/jugadores/', JugadoresView.as_view(), name='jugadores'),
    path('api/contacto/', guardar_contacto, name='guardar_contacto'),
    
    # Nuevas rutas para noticias
    path('api/noticias/', NoticiasView.as_view(), name='noticias'),
    path('api/noticia/<slug:slug>/', NoticiaDetalleView.as_view(), name='noticia-detalle'), 
    path('api/obtener_alineacion/', AlineacionViewSet.as_view({'get': 'obtener_alineacion'})),
    path('api/guardar_alineacion/', AlineacionViewSet.as_view({'post': 'guardar_alineacion'})),
]
