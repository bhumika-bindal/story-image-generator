from django.urls import path
from . import views

urlpatterns = [
    path('stories/', views.StoryListView.as_view(), name='story-list'),
    path('stories/create/', views.CreateStoryView.as_view(), name='story-create'),
    path('stories/<uuid:story_id>/images/<str:scene_type>/download/', 
         views.download_image, name='download-image'),
    path('story-options/', views.story_options, name='story-options'),
]
