from django.contrib import admin
from django.urls import include, path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('login/', views.user_login, name='login'),
    path('register/', views.register, name='register'),
    path('logout/', views.user_logout, name='logout'),
    path('book/', views.book_appointment, name='book'),
    path('my-appointments/', views.my_appointments, name='my_appointments'),
    path('live-queue/', views.live_queue, name='live_queue'),
    path('cancel-appointment/<int:id>/', views.cancel_appointment, name='cancel_appointment'),
]