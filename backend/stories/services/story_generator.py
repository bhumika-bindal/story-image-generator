class StoryGenerator:
    def generate_story(self, user_input, genre, tone, audience):
        """Generate a 4-part story based on user input and preferences"""
        
        return {
            'introduction': f"In a {tone} {genre} tale suitable for {audience}, our story begins: {user_input}. The setting is established and characters are introduced in an engaging way that draws the reader into this unique world.",
            
            'conflict': f"As the {genre} story unfolds, our characters face an unexpected challenge that tests their resolve. The {tone} atmosphere builds tension as obstacles appear that seem difficult to overcome, setting up the central struggle of our tale.",
            
            'climax': f"The tension reaches its peak in this {tone} {genre} adventure. This is the decisive moment where everything comes together - the most intense and dramatic point where our characters must face their greatest challenge and make crucial decisions.",
            
            'resolution': f"Our {genre} tale concludes with a {tone} ending that brings satisfaction and closure to the journey. The conflicts are resolved, lessons are learned, and we see how the characters have grown from their experience that began with: {user_input}."
        }
