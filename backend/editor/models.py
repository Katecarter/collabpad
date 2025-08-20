
from django.db import models

class Document(models.Model):
    room = models.CharField(max_length=64, unique=True)
    content = models.TextField(blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.room
