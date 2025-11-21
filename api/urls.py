from rest_framework import routers
from .views import ServiceViewSet, CustomerViewSet, CarViewSet, BookingViewSet
from django.urls import path, include

router = routers.DefaultRouter()
router.register(r'services', ServiceViewSet)
router.register(r'customers', CustomerViewSet)
router.register(r'cars', CarViewSet)
router.register(r'bookings', BookingViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
