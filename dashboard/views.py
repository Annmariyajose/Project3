from django.shortcuts import render, redirect
from django.contrib.auth.decorators import user_passes_test
from account.models import Appointment

def is_admin(user):
    return user.is_superuser

@user_passes_test(is_admin)
def admin_dashboard(request):
    appointments = Appointment.objects.all().order_by('date', 'time_slot', 'queue_number')
    
    pending_count = appointments.filter(status='Pending').count()
    approved_count = appointments.filter(status='Approved').count()
    completed_count = appointments.filter(status='Completed').count()
    
    context = {
        'appointments': appointments,
        'pending_count': pending_count,
        'approved_count': approved_count,
        'completed_count': completed_count
    }
    return render(request, 'admin_dashboard.html', context)

@user_passes_test(is_admin)
def approve_appointment(request, id):
    app = Appointment.objects.get(id=id)
    app.status = 'Approved'
    app.save()
    return redirect('admin_dashboard')

@user_passes_test(is_admin)
def complete_appointment(request, id):
    app = Appointment.objects.get(id=id)
    app.status = 'Completed'
    app.save()
    return redirect('admin_dashboard')
