# backend/editor/views.py
import json
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from .models import Document

@require_http_methods(["GET"])
def get_room(request, room):
    doc, _ = Document.objects.get_or_create(room=room)
    return JsonResponse({"room": room, "content": doc.content, "updated_at": doc.updated_at})

@csrf_exempt
@require_http_methods(["PATCH", "POST"])
def save_room(request, room):
    body = json.loads(request.body or "{}")
    content = body.get("content", "")
    doc, _ = Document.objects.get_or_create(room=room)
    doc.content = content
    doc.save()
    return JsonResponse({"ok": True, "updated_at": doc.updated_at})
