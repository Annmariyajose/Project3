from django.urls import path
from . import views 
for app_name in ['account']:
    urlpatterns = [
        path('admin-dashboard/', views.admin_dashboard, name='admin_dashboard'),
        path('approve/<int:id>/', views.approve_appointment, name='approve'),
        path('complete/<int:id>/', views.complete_appointment, name='complete'),
    ]
