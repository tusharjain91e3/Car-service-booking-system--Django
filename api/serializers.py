# api/serializers.py
from rest_framework import serializers
from .models import Service, Customer, Car, Booking
from django.contrib.auth.models import User

class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class CustomerSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Customer
        fields = '__all__'

class CarSerializer(serializers.ModelSerializer):
    class Meta:
        model = Car
        fields = '__all__'

class BookingSerializer(serializers.ModelSerializer):
    service = ServiceSerializer(read_only=True)
    service_id = serializers.PrimaryKeyRelatedField(write_only=True, queryset=Service.objects.all(), source='service')
    car = CarSerializer(read_only=True)
    car_id = serializers.PrimaryKeyRelatedField(write_only=True, queryset=Car.objects.all(), source='car')

    class Meta:
        model = Booking
        fields = ['id','service','service_id','car','car_id','customer','scheduled_at','status','notes','created_at']
        read_only_fields = ['id','created_at']
