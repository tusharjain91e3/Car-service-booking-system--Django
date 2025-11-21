# api/admin.py
from django.contrib import admin
from .models import Service, Customer, Car, Booking

admin.site.register(Service)
admin.site.register(Customer)
admin.site.register(Car)
admin.site.register(Booking)
