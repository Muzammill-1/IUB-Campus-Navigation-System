from math import radians, cos, sin, asin, sqrt
from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q
from .models import CampusLocation, PathNode, PathEdge, SavedRoute, UserProfile
from .serializers import (
    UserSerializer, CampusLocationSerializer,
    PathNodeSerializer, PathEdgeSerializer,
    SavedRouteSerializer, UserProfileSerializer
)
from .dijkstra import find_shortest_path


class CampusLocationViewSet(viewsets.ModelViewSet):
    queryset = CampusLocation.objects.filter(is_active=True)
    serializer_class = CampusLocationSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = CampusLocation.objects.filter(is_active=True)
        category = self.request.query_params.get('category', None)
        search = self.request.query_params.get('search', None)
        if category:
            queryset = queryset.filter(category=category)
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset


class PathNodeViewSet(viewsets.ModelViewSet):
    queryset = PathNode.objects.all()
    serializer_class = PathNodeSerializer
    permission_classes = [AllowAny]


class PathEdgeViewSet(viewsets.ModelViewSet):
    queryset = PathEdge.objects.all()
    serializer_class = PathEdgeSerializer
    permission_classes = [AllowAny]


class SavedRouteViewSet(viewsets.ModelViewSet):
    serializer_class = SavedRouteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedRoute.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        # Auto-create UserProfile
        UserProfile.objects.get_or_create(user=user)
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': serializer.data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        })
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    profile = UserProfile.objects.get(user=request.user)
    serializer = UserProfileSerializer(profile)
    return Response(serializer.data)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    profile, created = UserProfile.objects.get_or_create(user=request.user)
    serializer = UserProfileSerializer(profile, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


def haversine(lon1, lat1, lon2, lat2):
    """Calculate distance between two points in meters"""
    lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
    dlon = lon2 - lon1
    dlat = lat2 - lat1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a))
    return 6371000 * c


def snap_to_nearest_road_nodes(lat, lon, max_distance=500):
    """Snap a POI to its 2 nearest road nodes for alternative paths"""
    all_nodes = PathNode.objects.all()
    if not all_nodes.exists():
        return []

    distances = []
    for node in all_nodes:
        d = haversine(lon, lat, node.longitude, node.latitude)
        if d < max_distance:
            distances.append((d, node))

    distances.sort(key=lambda x: x[0])
    # Return up to 2 nearest nodes
    return [node for _, node in distances[:2]]


@api_view(['POST'])
@permission_classes([AllowAny])
def calculate_route(request):
    start_id = request.data.get('start_location_id')
    end_id = request.data.get('end_location_id')

    if not start_id or not end_id:
        return Response({'error': 'Both start and end locations are required'}, status=400)

    try:
        start_loc = CampusLocation.objects.get(id=start_id)
        end_loc = CampusLocation.objects.get(id=end_id)

        if start_id == end_id:
            return Response({
                'path': [{'id': 0, 'latitude': start_loc.latitude, 'longitude': start_loc.longitude}],
                'total_distance': 0,
                'estimated_time': '0 sec',
                'start_location': CampusLocationSerializer(start_loc).data,
                'end_location': CampusLocationSerializer(end_loc).data,
            })

        # Snap POI to nearest road nodes
        start_nodes = snap_to_nearest_road_nodes(start_loc.latitude, start_loc.longitude)
        end_nodes = snap_to_nearest_road_nodes(end_loc.latitude, end_loc.longitude)

        if not start_nodes or not end_nodes:
            return Response({'error': 'No road nodes near locations'}, status=404)

        # Try all combinations of nearest road nodes
        best_path = None
        best_distance = float('inf')

        for start_node in start_nodes:
            for end_node in end_nodes:
                path = find_shortest_path(start_node.id, end_node.id)
                if path:
                    dist = calculate_path_distance(path)
                    if dist < best_distance:
                        best_distance = dist
                        best_path = path

        if not best_path:
            return Response({'error': 'No path found between these locations'}, status=404)

        # Add POI coordinates to start and end of path
        full_path = [
            {'id': 0, 'latitude': start_loc.latitude, 'longitude': start_loc.longitude},
            *best_path,
            {'id': -1, 'latitude': end_loc.latitude, 'longitude': end_loc.longitude},
        ]

        # Calculate distance including POI to road
        total_dist = round(
            haversine(start_loc.longitude, start_loc.latitude, best_path[0]['longitude'], best_path[0]['latitude']) +
            best_distance +
            haversine(best_path[-1]['longitude'], best_path[-1]['latitude'], end_loc.longitude, end_loc.latitude),
            2
        )

        # Walking time (1.4 m/s)
        time_sec = int(total_dist / 1.4)
        if time_sec >= 60:
            estimated_time = f"{time_sec // 60} min {time_sec % 60} sec"
        else:
            estimated_time = f"{time_sec} sec"

        return Response({
            'path': full_path,
            'total_distance': total_dist,
            'estimated_time': estimated_time,
            'start_location': CampusLocationSerializer(start_loc).data,
            'end_location': CampusLocationSerializer(end_loc).data,
        })

    except CampusLocation.DoesNotExist:
        return Response({'error': 'Location not found'}, status=404)


def calculate_path_distance(path):
    """Sum edge weights along the path"""
    total = 0
    for i in range(len(path) - 1):
        edge = PathEdge.objects.filter(
            Q(source_id=path[i]['id'], target_id=path[i+1]['id']) |
            Q(source_id=path[i+1]['id'], target_id=path[i]['id'])
        ).first()
        if edge:
            total += edge.weight
        else:
            total += haversine(
                path[i]['longitude'], path[i]['latitude'],
                path[i+1]['longitude'], path[i+1]['latitude']
            )
    return total