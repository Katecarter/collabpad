# backend/collabpad/urls.py
from django.contrib import admin
from django.urls import path
from editor.views import get_room, save_room

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/rooms/<str:room>/", get_room),
    path("api/rooms/<str:room>/save", save_room),
]
