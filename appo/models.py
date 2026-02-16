from django.db import models
from django.contrib.auth.models import User

class Appointment(models.Model):
    STATUS = (
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Completed', 'Completed'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    date = models.DateField()
    time_slot = models.CharField(max_length=50)
    queue_number = models.IntegerField()
    status = models.CharField(max_length=10, choices=STATUS, default='Pending')

    class Meta:
        unique_together = ('user', 'date', 'time_slot')

    def __str__(self):
        return f"{self.user.username} - {self.date}"
