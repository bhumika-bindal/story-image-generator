from django.contrib import admin
from .models import Story, StoryImage

@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ['user_input', 'genre', 'tone', 'audience', 'is_generated', 'created_at']
    list_filter = ['genre', 'tone', 'audience', 'is_generated']
    search_fields = ['user_input']

@admin.register(StoryImage)
class StoryImageAdmin(admin.ModelAdmin):
    list_display = ['story', 'scene_type', 'created_at']
    list_filter = ['scene_type', 'created_at']
