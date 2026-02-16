from django.contrib import admin
from .models import Appointment

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'queue_number', 'status')
    list_filter = ('date', 'status')
    search_fields = ('user__username',) 