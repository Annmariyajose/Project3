from datetime import date
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils.timezone import now
from django.contrib.auth.models import User
from django.db import IntegrityError

from .models import Appointment

def home(request):
    return render(request, 'home.html')
def register(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')

        if User.objects.filter(username=username).exists():
            messages.error(request, "Username already exists. Please choose another one.")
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

        if user is not None:
            login(request, user)
            
            # 🩺 Redirect Doctor / Staff
            if user.is_staff and not user.is_superuser:
                return redirect('doctor_dashboard')

            # 🛠 Redirect Admin
            elif user.is_superuser:
                return redirect('admin_dashboard')

            # 👤 Redirect Patient
            return redirect('my_appointments')
        else:
            messages.error(request, "Invalid username or password.")
            return redirect('login')

    return render(request, 'login.html')
def user_logout(request):
    logout(request)
    return redirect('home') 

#Book Appointment
@login_required(login_url='login')
@login_required(login_url='login')
def book_appointment(request):
    today = date.today()
    doctors = User.objects.filter(is_staff=True).exclude(username='admin')

    if request.method == 'POST':
        doctor_id = request.POST.get('doctor_id')
        selected_date = request.POST.get('appointment_date')
        time_slot = request.POST.get('time')

        if not selected_date or not time_slot or not doctor_id:
            messages.error(request, "Please select doctor, date and time slot.")
            return redirect('book')

        doctor = get_object_or_404(User, id=doctor_id)
        selected_date = date.fromisoformat(selected_date)

        # 🚫 Prevent past-date booking
        if selected_date < today:
            messages.error(request, "❌ You cannot book an appointment for past dates.")
            return redirect('book')
            
        # 🚫 Check Doctor Leave
        # (Need to import DoctorLeave inside function or at top)
        from doctor.models import DoctorLeave
        if DoctorLeave.objects.filter(doctor=doctor, date=selected_date).exists():
             messages.error(
                request,
                f"❌ Dr. {doctor.username} is unavailable on this day."
            )
             return redirect('book')

        # 🔒 Prevent duplicate booking by same user
        if Appointment.objects.filter(
            user=request.user,
            date=selected_date,
            time_slot=time_slot
        ).exists():
            messages.error(
                request,
                "❌ You already booked this slot on this date."
            )
            return redirect('book')

        # 🎯 Queue number per date & slot
        queue_number = (
            Appointment.objects
            .filter(doctor=doctor, date=selected_date, time_slot=time_slot)
            .count() + 1
        )

        try:
            Appointment.objects.create(
                user=request.user,
                doctor=doctor,
                date=selected_date,
                time_slot=time_slot,
                queue_number=queue_number,
                status='Pending'
            )

            messages.success(
                request,
                f"✅ Appointment booked with Dr. {doctor.username} on {selected_date}. Queue No: {queue_number}"
            )
            return redirect('my_appointments')

        except IntegrityError:
            messages.error(
                request,
                "⚠️ Slot just got filled. Please try another one."
            )
            return redirect('book')

    return render(request, 'book.html', {
        'today': today,
        'doctors': doctors
    })


#My Appointments (MONTH VIEW
@login_required(login_url='login')
def my_appointments(request):
    user = request.user
    selected_month = request.GET.get('month')

    appointments = Appointment.objects.filter(user=user)

    if selected_month:
        year, month = selected_month.split('-')
        appointments = appointments.filter(
            date__year=year,
            date__month=month
        )
    else:
        # Default → current month
        appointments = appointments.filter(
            date__year=now().year,
            date__month=now().month
        )
        selected_month = f"{now().year}-{now().month:02d}"

    return render(request, 'my_appointments.html', {
        'data': appointments.order_by('date', 'time_slot'),
        'selected_month': selected_month
    })

#Cancel Appointment (NEW)
@login_required(login_url='login')
def cancel_appointment(request, id):
    appointment = get_object_or_404(
        Appointment,
        id=id,
        user=request.user
    )

    if appointment.status in ['Pending', 'Approved']:
        appointment.status = 'Cancelled'
        appointment.save()
        messages.success(request, "❌ Appointment cancelled successfully.")

    return redirect('my_appointments')

#Live Queue
@login_required(login_url='login')
def live_queue(request):
    today = date.today()
    slot = request.GET.get('slot')

    if slot:
        queue = Appointment.objects.filter(
            date=today,
            time_slot=slot
        ).order_by('queue_number')
    else:
        queue = Appointment.objects.filter(
            date=today
        ).order_by('time_slot', 'queue_number')

    return render(request, 'live_queue.html', {
        'queue': queue,
        'slot': slot
    })
