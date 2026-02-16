from django.db import models
from django.contrib.auth.models import User

class DoctorLeave(models.Model):
    doctor = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        limit_choices_to={'is_staff': True}
    )
    date = models.DateField()

    class Meta:
        unique_together = ('doctor', 'date')
        ordering = ['date']

    def __str__(self):
        return f"Dr. {self.doctor.username} – {self.date}"
