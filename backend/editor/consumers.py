# backend/editor/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Document

class EditorConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_name = self.scope["url_route"]["kwargs"]["room_name"]
        self.group_name = f"room_{self.room_name}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    @database_sync_to_async
    def _save(self, content: str):
        doc, _ = Document.objects.get_or_create(room=self.room_name)
        doc.content = content
        doc.save()

    async def receive(self, text_data=None, bytes_data=None):
        data = json.loads(text_data or "{}")
        if data.get("type") == "edit":
            # persist on every message (simple but effective)
            await self._save(data.get("content", ""))
        await self.channel_layer.group_send(self.group_name, {"type": "broadcast", "payload": data})

    async def broadcast(self, event):
        await self.send(text_data=json.dumps(event["payload"]))
