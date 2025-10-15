from django.contrib import admin
from .models import Event, Registration


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'organizer', 'date', 'time', 'location', 'category', 'total_seats', 'available_seats', 'created_at')
    list_filter = ('category', 'date', 'created_at')
    search_fields = ('title', 'description', 'location', 'organizer__username')
    ordering = ('-created_at',)
    readonly_fields = ('available_seats', 'created_at', 'updated_at')
    
    fieldsets = (
        ('Event Information', {
            'fields': ('title', 'description', 'organizer')
        }),
        ('Event Details', {
            'fields': ('date', 'time', 'location', 'category')
        }),
        ('Seating', {
            'fields': ('total_seats', 'available_seats')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ('user', 'event', 'status', 'registration_date')
    list_filter = ('status', 'registration_date', 'event__category')
    search_fields = ('user__username', 'event__title')
    ordering = ('-registration_date',)
    readonly_fields = ('registration_date',)
    
    fieldsets = (
        ('Registration Information', {
            'fields': ('user', 'event', 'status')
        }),
        ('Timestamps', {
            'fields': ('registration_date',),
            'classes': ('collapse',)
        }),
    )
