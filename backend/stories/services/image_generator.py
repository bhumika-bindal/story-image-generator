import logging
import time
import uuid
from typing import Dict, Any
import torch
from PIL import Image, ImageDraw, ImageFont
from django.core.files.base import ContentFile
from io import BytesIO
import os

logger = logging.getLogger(__name__)

class ImageGenerator:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.use_ai = False  # Start with placeholder images
        
        # Try to load Stable Diffusion (optional)
        try:
            from diffusers import StableDiffusionPipeline
            self.pipe = StableDiffusionPipeline.from_pretrained(
                "runwayml/stable-diffusion-v1-5",
                torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
                safety_checker=None,
                requires_safety_checker=False
            )
            self.pipe = self.pipe.to(self.device)
            self.use_ai = True
            logger.info("AI image generation loaded successfully")
        except Exception as e:
            logger.warning(f"AI image generation not available: {e}")
            logger.info("Using placeholder image generation")
    
    def generate_scene_images(self, story_parts: Dict[str, str], genre: str, tone: str) -> Dict[str, Dict[str, Any]]:
        """Generate images for each story part"""
        
        images = {}
        scene_types = ['introduction', 'conflict', 'climax', 'resolution']
        
        for scene_type in scene_types:
            logger.info(f"Generating image for {scene_type}")
            start_time = time.time()
            
            # Create image prompt
            prompt = self._create_image_prompt(
                story_parts[scene_type], 
                scene_type, 
                genre, 
                tone
            )
            
            # Generate image (AI or placeholder)
            if self.use_ai:
                image = self._generate_ai_image(prompt)
            else:
                image = self._create_placeholder_image(scene_type, prompt)
            
            # Save image and get file info
            image_file, filename = self._save_image_to_file(image, scene_type)
            
            generation_time = time.time() - start_time
            
            images[scene_type] = {
                'image_file': image_file,
                'filename': filename,
                'prompt': prompt,
                'generation_time': generation_time
            }
            
            logger.info(f"Generated {scene_type} image in {generation_time:.2f}s")
        
        return images
    
    def _create_image_prompt(self, story_text: str, scene_type: str, genre: str, tone: str) -> str:
        """Create an image prompt based on story text and context"""
        
        # Extract key visual elements from story text
        key_elements = self._extract_visual_elements(story_text)
        
        # Scene-specific prompt modifiers
        scene_modifiers = {
            'introduction': "establishing shot, setting the scene",
            'conflict': "dynamic tension, dramatic moment",
            'climax': "intense action, peak drama, dramatic lighting",
            'resolution': "peaceful conclusion, satisfying ending"
        }
        
        # Genre-specific style elements
        genre_styles = {
            'fantasy': "magical, mystical, enchanted, fantasy art style",
            'sci-fi': "futuristic, high-tech, space age, science fiction",
            'mystery': "noir atmosphere, shadowy, mysterious lighting",
            'comedy': "bright, colorful, whimsical, cartoon-like",
            'drama': "realistic, emotional, cinematic",
            'adventure': "dynamic, action-packed, adventurous",
        }
        
        # Build the complete prompt
        base_prompt = f"{key_elements}, {scene_modifiers.get(scene_type, '')}"
        style_prompt = f"{genre_styles.get(genre, 'artistic')}"
        quality_prompt = "highly detailed, professional digital art"
        
        # Combine all elements
        full_prompt = f"{base_prompt}, {style_prompt}, {quality_prompt}"
        
        return full_prompt
    
    def _extract_visual_elements(self, text: str) -> str:
        """Extract key visual elements from story text"""
        words = text.lower().split()
        
        # Common visual keywords to look for
        character_words = ['robot', 'girl', 'boy', 'man', 'woman', 'child', 'hero', 'character']
        setting_words = ['desert', 'forest', 'castle', 'city', 'room', 'mountain', 'space', 'garden']
        object_words = ['flower', 'sword', 'book', 'door', 'tree', 'car', 'ship', 'tower']
        
        visual_elements = []
        
        # Look for visual keywords in the text
        for word in words:
            if word in character_words + setting_words + object_words:
                visual_elements.append(word)
        
        # If no specific elements found, use generic description
        if not visual_elements:
            visual_elements = ['scene from the story']
        
        return ', '.join(visual_elements[:3])  # Limit to avoid overly long prompts
    
    def _generate_ai_image(self, prompt: str) -> Image.Image:
        """Generate image using AI (Stable Diffusion)"""
        try:
            with torch.no_grad():
                result = self.pipe(
                    prompt=prompt,
                    num_inference_steps=20,
                    guidance_scale=7.5,
                    width=512,
                    height=512,
                )
                return result.images[0]
        except Exception as e:
            logger.error(f"AI image generation failed: {e}")
            return self._create_placeholder_image("ai-error", prompt)
    
    def _create_placeholder_image(self, scene_type: str, prompt: str) -> Image.Image:
        """Create a placeholder image when AI generation isn't available"""
        
        # Scene-specific colors
        colors = {
            'introduction': '#4CAF50',  # Green
            'conflict': '#FF9800',     # Orange
            'climax': '#F44336',       # Red
            'resolution': '#2196F3'    # Blue
        }
        
        color = colors.get(scene_type, '#9E9E9E')
        
        # Create image
        image = Image.new('RGB', (512, 512), color=color)
        draw = ImageDraw.Draw(image)
        
        # Add text
        try:
            # Try to use a font, fall back to default if not available
            font_large = ImageFont.load_default()
            font_small = ImageFont.load_default()
        except:
            font_large = None
            font_small = None
        
        # Title text
        title = scene_type.title()
        title_bbox = draw.textbbox((0, 0), title, font=font_large)
        title_x = (512 - (title_bbox[2] - title_bbox[0])) // 2
        title_y = 200
        
        # Draw title
        draw.text((title_x, title_y), title, fill='white', font=font_large)
        
        # Prompt text (truncated)
        prompt_text = prompt[:50] + "..." if len(prompt) > 50 else prompt
        prompt_bbox = draw.textbbox((0, 0), prompt_text, font=font_small)
        prompt_x = (512 - (prompt_bbox[2] - prompt_bbox[0])) // 2
        prompt_y = 280
        
        draw.text((prompt_x, prompt_y), prompt_text, fill='white', font=font_small)
        
        return image
    
    def _save_image_to_file(self, image: Image.Image, scene_type: str) -> tuple:
        """Save image to a Django file object"""
        # Create filename
        filename = f"{scene_type}_{uuid.uuid4().hex[:8]}.png"
        
        # Save image to BytesIO
        image_io = BytesIO()
        image.save(image_io, format='PNG', quality=95)
        image_io.seek(0)
        
        # Create Django file object
        image_file = ContentFile(image_io.getvalue(), name=filename)
        
        return image_file, filename
