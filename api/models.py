# File: api/models.py
# Replace the entire file with this code:

from django.db import models
from django.contrib.auth.models import User

class CampusLocation(models.Model):
    CATEGORY_CHOICES = [
        ('department', 'Department'),
        ('hostel', 'Hostel'),
        ('mosque', 'Mosque'),
        ('library', 'Library'),
        ('cafeteria', 'Cafeteria'),
        ('sports', 'Sports Facility'),
        ('admin', 'Administrative Office'),
        ('parking', 'Parking'),
        ('auditorium', 'Auditorium'),
        ('lab', 'Laboratory'),
        ('gate', 'Campus Gate'),
    ]
    
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    description = models.TextField(blank=True, null=True)
    latitude = models.FloatField()
    longitude = models.FloatField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} ({self.get_category_display()})"

class PathNode(models.Model):
    latitude = models.FloatField()
    longitude = models.FloatField()
    is_intersection = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Node {self.id} ({self.latitude}, {self.longitude})"

class PathEdge(models.Model):
    source = models.ForeignKey(PathNode, related_name='outgoing_edges', on_delete=models.CASCADE)
    target = models.ForeignKey(PathNode, related_name='incoming_edges', on_delete=models.CASCADE)
    weight = models.FloatField(help_text="Distance in meters")
    
    class Meta:
        unique_together = ('source', 'target')
    
    def __str__(self):
        return f"Edge: {self.source.id} -> {self.target.id} ({self.weight}m)"

class SavedRoute(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_routes')
    start_location = models.ForeignKey(CampusLocation, related_name='routes_from', on_delete=models.CASCADE)
    end_location = models.ForeignKey(CampusLocation, related_name='routes_to', on_delete=models.CASCADE)
    route_data = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username}: {self.start_location.name} to {self.end_location.name}"

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    department = models.CharField(max_length=100, blank=True, null=True)
    registration_number = models.CharField(max_length=50, blank=True, null=True)
    
    def __str__(self):
        return self.user.username