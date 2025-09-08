from rest_framework import serializers
from .models import Story, StoryImage
from django.conf import settings

class StoryImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = StoryImage
        fields = ['scene_type', 'image', 'image_url', 'prompt_used', 'created_at']
    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            else:
                # Fallback for when request context is missing
                return f"http://localhost:8000{obj.image.url}"
        return None

class StorySerializer(serializers.ModelSerializer):
    images = serializers.SerializerMethodField()
    
    class Meta:
        model = Story
        fields = [
            'id', 'user_input', 'genre', 'tone', 'audience',
            'introduction', 'conflict', 'climax', 'resolution',
            'is_generated', 'images', 'created_at'
        ]
    
    def get_images(self, obj):
        # Ensure we get all images for this story
        images = obj.images.all().order_by('scene_type')
        serializer = StoryImageSerializer(images, many=True, context=self.context)
        return serializer.data

class StoryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Story
        fields = ['user_input', 'genre', 'tone', 'audience']
        
    def validate_user_input(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("Story idea must be at least 10 characters long.")
        return value.strip()
