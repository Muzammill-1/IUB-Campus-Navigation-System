from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'locations', views.CampusLocationViewSet)
router.register(r'path-nodes', views.PathNodeViewSet)
router.register(r'path-edges', views.PathEdgeViewSet)
router.register(r'saved-routes', views.SavedRouteViewSet, basename='saved-route')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', views.register_user, name='register'),
    path('auth/login/', views.login_user, name='login'),
    path('auth/profile/', views.get_profile, name='profile'),
    path('calculate-route/', views.calculate_route, name='calculate-route'),
    path('auth/profile/update/', views.update_profile, name='profile-update'),
]