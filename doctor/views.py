from datetime import date
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.contrib.auth.models import User

from account.models import Appointment
from .models import DoctorLeave


# ==========================
# HOME
# ==========================
def home(request):
    return render(request, 'home.html')


# ==========================
# AUTH
# ==========================
def register(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')

        if User.objects.filter(username=username).exists():
            messages.error(request, "Username already exists")
            return redirect('register')

        user = User.objects.create_user(username=username, password=password)
        login(request, user)
        return redirect('home')

    return render(request, 'register.html')


def user_login(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')

        user = authenticate(request, username=username, password=password)

        if user:
            login(request, user)
            return redirect('my_appointments')

        messages.error(request, "Invalid username or password")
        return redirect('login')

    return render(request, 'login.html')


def user_logout(request):
    logout(request)
    return redirect('home')


# ==========================
# DOCTOR LOGIN
# ==========================
def doctor_login(request):
    if request.user.is_authenticated and request.user.is_staff:
        return redirect('doctor_dashboard')

    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')

        user = authenticate(request, username=username, password=password)

        if user and user.is_staff:
            login(request, user)
            return redirect('doctor_dashboard')

        messages.error(request, "Invalid doctor credentials")

    return render(request, 'doctor_login.html')


# ==========================
# BOOK APPOINTMENT
# ==========================
@login_required(login_url='login')
def book_appointment(request):
    if request.method == 'POST':
        time_slot = request.POST.get('time')
        selected_date = request.POST.get('date')
        selected_date = date.fromisoformat(selected_date)

        # 🚫 block leave days
        if DoctorLeave.objects.filter(date=selected_date).exists():
            messages.error(
                request,
                "❌ Doctor is unavailable on this day"
            )
            return redirect('book')

        # 🔒 prevent duplicate booking
        if Appointment.objects.filter(
            user=request.user,
            date=selected_date,
            time_slot=time_slot
        ).exists():
            messages.error(
                request,
                "❌ You already booked this slot"
            )
            return redirect('book')

        queue_number = (
            Appointment.objects
            .filter(date=selected_date, time_slot=time_slot)
            .count() + 1
        )

        Appointment.objects.create(
            user=request.user,
            date=selected_date,
            time_slot=time_slot,
            queue_number=queue_number,
            status='Pending'
        )

        messages.success(
            request,
            f"✅ Appointment booked. Queue No: {queue_number}"
        )
        return redirect('my_appointments')

    return render(request, 'book.html')


# ==========================
# MY APPOINTMENTS
# ==========================
@login_required(login_url='login')
def my_appointments(request):
    appointments = Appointment.objects.filter(
        user=request.user
    ).order_by('date', 'time_slot')

    return render(request, 'my_appointments.html', {
        'data': appointments
    })


# ==========================
# DOCTOR DASHBOARD
# ==========================
@login_required(login_url='doctor_login')
def doctor_dashboard(request):
    if not request.user.is_staff:
        messages.error(request, "Unauthorized access")
        return redirect('home')

    appointments = Appointment.objects.filter(
        status='Pending'
    ).order_by('date', 'time_slot')

    leaves = DoctorLeave.objects.filter(
        doctor=request.user
    ).order_by('date')

    return render(request, 'doctor_dashboard.html', {
        'appointments': appointments,
        'leaves': leaves
    })


# ==========================
# APPROVE / REJECT
# ==========================
@login_required(login_url='doctor_login')
def approve_appointment(request, id):
    if not request.user.is_staff:
        return redirect('home')

    appointment = get_object_or_404(Appointment, id=id)
    appointment.status = 'Approved'
    appointment.save()

    messages.success(request, "✅ Appointment approved")
    return redirect('doctor_dashboard')


@login_required(login_url='doctor_login')
def reject_appointment(request, id):
    if not request.user.is_staff:
        return redirect('home')

    appointment = get_object_or_404(Appointment, id=id)
    appointment.status = 'Cancelled'
    appointment.save()

    messages.error(request, "❌ Appointment rejected")
    return redirect('doctor_dashboard')


# ==========================
# ADD DOCTOR LEAVE
# ==========================
@login_required(login_url='doctor_login')
def add_doctor_leave(request):
    if not request.user.is_staff:
        return redirect('home')

    if request.method == 'POST':
        leave_date = request.POST.get('leave_date')

        DoctorLeave.objects.get_or_create(
            doctor=request.user,
            date=leave_date
        )

        messages.success(request, "📅 Leave added")

    return redirect('doctor_dashboard')
