from django.shortcuts import render, redirect
from .models import Appointment
from django.contrib.auth.decorators import login_required
from datetime import date
from django.contrib import messages
from datetime import date
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from .models import Appointment

@login_required
def book_appointment(request):
    if request.method == 'POST':
        today = date.today()
        time_slot = request.POST['time']

        # Count appointments for SAME date AND SAME time slot
        slot_count = Appointment.objects.filter(
            date=today,
            time_slot=time_slot
        ).count() + 1

        Appointment.objects.create(
            user=request.user,
            date=today,
            time_slot=time_slot,
            queue_number=slot_count
        )

        return redirect('my_appointments')

    return render(request, 'appointments/book.html')


@login_required
def book_appointment(request):
    if request.method == 'POST':
        today = date.today()
        time_slot = request.POST['time']

        # 🚫 Check if user already booked this slot
        exists = Appointment.objects.filter(
            user=request.user,
            date=today,
            time_slot=time_slot
        ).exists()

        if exists:
            messages.error(
                request,
                "You have already booked an appointment for this time slot."
            )
            return redirect('book')

        # ✅ Slot-wise queue number
        slot_count = Appointment.objects.filter(
            date=today,
            time_slot=time_slot
        ).count() + 1

        Appointment.objects.create(
            user=request.user,
            date=today,
            time_slot=time_slot,
            queue_number=slot_count
        )

        messages.success(request, "Appointment booked successfully!")
        return redirect('my_appointments')

    return render(request, 'appointments/book.html')
