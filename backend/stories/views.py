from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.decorators import api_view
from .models import Story, StoryImage
from .serializers import StorySerializer, StoryCreateSerializer
from .services.image_generator import ImageGenerator

class CreateStoryView(generics.CreateAPIView):
    serializer_class = StoryCreateSerializer
    
    def create(self, request, *args, **kwargs):
        try:
            print("=== DEBUG: Starting story creation ===")
            print(f"Request data: {request.data}")
            
            # Validate input
            serializer = self.get_serializer(data=request.data)
            if not serializer.is_valid():
                print(f"Validation errors: {serializer.errors}")
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
            print("=== DEBUG: Data validated successfully ===")
            
            # Get validated data
            user_input = serializer.validated_data['user_input']
            genre = serializer.validated_data['genre']
            tone = serializer.validated_data['tone']
            audience = serializer.validated_data['audience']
            
            print(f"Creating story with: {user_input}, {genre}, {tone}, {audience}")
            
            # Generate story parts
            story_parts = {
                'introduction': f"In a {tone} {genre} tale suitable for {audience}, our story begins: {user_input}. The setting is established and characters are introduced in an engaging way that draws the reader into this unique world.",
                'conflict': f"As the {genre} story unfolds, our characters face an unexpected challenge that tests their resolve. The {tone} atmosphere builds tension as obstacles appear that seem difficult to overcome.",
                'climax': f"The tension reaches its peak in this {tone} {genre} adventure. This is the decisive moment where everything comes together - the most intense and dramatic point.",
                'resolution': f"Our {genre} tale concludes with a {tone} ending that brings satisfaction and closure to the journey that began with: {user_input}."
            }
            
            # Create story in database
            story = Story.objects.create(
                user_input=user_input,
                genre=genre,
                tone=tone,
                audience=audience,
                **story_parts,
                is_generated=True
            )
            
            print(f"Story created with ID: {story.id}")
            
            # Generate images
            print("=== DEBUG: Generating images ===")
            image_gen = ImageGenerator()
            images = image_gen.generate_scene_images(story_parts, genre, tone)
            
            # Save images to database
            for scene_type, image_data in images.items():
                StoryImage.objects.create(
                    story=story,
                    scene_type=scene_type,
                    image=image_data['image_file'],
                    prompt_used=image_data['prompt'],
                )
                print(f"Saved image for {scene_type}")
            
            # Serialize and return
            story_data = StorySerializer(story, context={'request': request}).data
            print(f"Story creation complete with {len(images)} images")
            
            return Response(story_data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            print(f"=== ERROR in story creation: {e} ===")
            import traceback
            print(traceback.format_exc())
            return Response(
                {'error': f'Story creation failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class StoryListView(generics.ListAPIView):
    queryset = Story.objects.filter(is_generated=True)
    serializer_class = StorySerializer
    
    def get_serializer_context(self):
        return {'request': self.request}

@api_view(['GET'])
def story_options(request):
    try:
        options = {
            'genres': Story.GENRE_CHOICES,
            'tones': Story.TONE_CHOICES,
            'audiences': Story.AUDIENCE_CHOICES
        }
        return Response(options)
    except Exception as e:
        print(f"Error getting story options: {e}")
        return Response({'error': str(e)}, status=500)

from django.http import HttpResponse, Http404
from django.shortcuts import get_object_or_404

@api_view(['GET'])
def download_image(request, story_id, scene_type):
    """Download a specific image from a story"""
    try:
        story_image = get_object_or_404(
            StoryImage,
            story__id=story_id,
            scene_type=scene_type
        )
        
        # Get the image file
        image_file = story_image.image
        
        if not image_file:
            raise Http404("Image file not found")
        
        # Prepare response
        response = HttpResponse(image_file.read(), content_type='image/png')
        response['Content-Disposition'] = f'attachment; filename="{story_id}_{scene_type}.png"'
        
        return response
        
    except StoryImage.DoesNotExist:
        raise Http404("Image not found")
    except Exception as e:
        print(f"Error downloading image: {e}")
        return Response(
            {'error': 'Failed to download image'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
