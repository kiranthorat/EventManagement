from django.db import models
from django.conf import settings


class Event(models.Model):
    CATEGORY_CHOICES = [
        ('conference', 'Conference'),
        ('workshop', 'Workshop'),
        ('webinar', 'Webinar'),
        ('concert', 'Concert'),
        ('seminar', 'Seminar'),
        ('meetup', 'Meetup'),
        ('other', 'Other'),
    ]
    
    title = models.CharField(max_length=200)
    description = models.TextField()
    organizer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='organized_events')
    date = models.DateField()
    time = models.TimeField()
    location = models.CharField(max_length=300)
    category = models.CharField(max_length=100, choices=CATEGORY_CHOICES)
    total_seats = models.IntegerField()
    available_seats = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
    
    def save(self, *args, **kwargs):
        if not self.pk:  # New event
            self.available_seats = self.total_seats
        super().save(*args, **kwargs)
    
    @property
    def is_full(self):
        return self.available_seats <= 0
    
    @property
    def registration_count(self):
        return self.registrations.filter(status='confirmed').count()


class Registration(models.Model):
    STATUS_CHOICES = [
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
    ]
    
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='registrations')
    registration_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    
    class Meta:
        unique_together = ['event', 'user']
        ordering = ['-registration_date']
    
    def __str__(self):
        return f"{self.user.username} - {self.event.title}"
    
    def save(self, *args, **kwargs):
        is_new = not self.pk
        old_status = None
        if not is_new:
            old_registration = Registration.objects.get(pk=self.pk)
            old_status = old_registration.status
        
        super().save(*args, **kwargs)
        
        # Update available seats
        if is_new and self.status == 'confirmed':
            self.event.available_seats -= 1
            self.event.save(update_fields=['available_seats'])
        elif not is_new:
            if old_status == 'confirmed' and self.status == 'cancelled':
                self.event.available_seats += 1
                self.event.save(update_fields=['available_seats'])
            elif old_status == 'cancelled' and self.status == 'confirmed':
                self.event.available_seats -= 1
                self.event.save(update_fields=['available_seats'])
    
    def delete(self, *args, **kwargs):
        if self.status == 'confirmed':
            self.event.available_seats += 1
            self.event.save(update_fields=['available_seats'])
        super().delete(*args, **kwargs)
