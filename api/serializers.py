# File: api/serializers.py
# Create this new file with the following code:

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import CampusLocation, PathNode, PathEdge, SavedRoute, UserProfile

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password')
        extra_kwargs = {'password': {'write_only': True}}
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        UserProfile.objects.create(user=user)
        return user

class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = '__all__'

class CampusLocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = CampusLocation
        fields = '__all__'

class PathNodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = PathNode
        fields = '__all__'

class PathEdgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = PathEdge
        fields = '__all__'

class SavedRouteSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedRoute
        fields = '__all__'
        read_only_fields = ('user',)