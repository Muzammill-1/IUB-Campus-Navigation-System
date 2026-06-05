# File: api/admin.py
# Replace the entire file with this code:

from django.contrib import admin
from .models import CampusLocation, PathNode, PathEdge, SavedRoute, UserProfile

@admin.register(CampusLocation)
class CampusLocationAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'latitude', 'longitude', 'is_active')
    search_fields = ('name',)
    list_filter = ('category', 'is_active')

@admin.register(PathNode)
class PathNodeAdmin(admin.ModelAdmin):
    list_display = ('id', 'latitude', 'longitude', 'is_intersection')

@admin.register(PathEdge)
class PathEdgeAdmin(admin.ModelAdmin):
    list_display = ('id', 'source', 'target', 'weight')

@admin.register(SavedRoute)
class SavedRouteAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'start_location', 'end_location', 'created_at')

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'department', 'registration_number')