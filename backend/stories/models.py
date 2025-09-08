from django.db import models
import uuid

class Story(models.Model):
    GENRE_CHOICES = [
        ('fantasy', 'Fantasy'),
        ('sci-fi', 'Science Fiction'),
        ('mystery', 'Mystery'),
        ('comedy', 'Comedy'),
        ('drama', 'Drama'),
        ('adventure', 'Adventure'),
    ]
    
    TONE_CHOICES = [
        ('dark', 'Dark'),
        ('lighthearted', 'Lighthearted'),
        ('epic', 'Epic'),
        ('romantic', 'Romantic'),
        ('suspenseful', 'Suspenseful'),
    ]
    
    AUDIENCE_CHOICES = [
        ('kids', 'Kids (5-12)'),
        ('teens', 'Teens (13-17)'),
        ('adults', 'Adults (18+)'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_input = models.TextField()
    genre = models.CharField(max_length=20, choices=GENRE_CHOICES, default='fantasy')
    tone = models.CharField(max_length=20, choices=TONE_CHOICES, default='lighthearted')
    audience = models.CharField(max_length=10, choices=AUDIENCE_CHOICES, default='adults')
    
    introduction = models.TextField(blank=True)
    conflict = models.TextField(blank=True)
    climax = models.TextField(blank=True)
    resolution = models.TextField(blank=True)
    
    is_generated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Story: {self.user_input[:50]}..."

class StoryImage(models.Model):
    story = models.ForeignKey(Story, on_delete=models.CASCADE, related_name='images')
    scene_type = models.CharField(max_length=20)
    image = models.ImageField(upload_to='generated_images/%Y/%m/%d/')
    prompt_used = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.story.id} - {self.scene_type}"
