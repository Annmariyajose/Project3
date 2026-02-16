from django.urls import path
from . import views

urlpatterns = [

    # ======================
    # HOME
    # ======================
    path('', views.home, name='home'),

    # ======================
    # PATIENT AUTH
    # ======================
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('logout/', views.user_logout, name='logout'),

    # ======================
    # PATIENT APPOINTMENTS
    # ======================
    path('book/', views.book_appointment, name='book'),
    path('my-appointments/', views.my_appointments, name='my_appointments'),

    # ======================
    # DOCTOR AUTH
    # ======================
    path('doctor/login/', views.doctor_login, name='doctor_login'),

    # ======================
    # DOCTOR DASHBOARD
    # ======================
    path('doctor/dashboard/', views.doctor_dashboard, name='doctor_dashboard'),

    # ======================
    # DOCTOR ACTIONS
    # ======================
    path(
        'doctor/approve/<int:id>/',
        views.approve_appointment,
        name='approve_appointment'
    ),
    path(
        'doctor/reject/<int:id>/',
        views.reject_appointment,
        name='reject_appointment'
    ),
    path(
        'doctor/leave/add/',
        views.add_doctor_leave,
        name='add_doctor_leave'
    ),
]
