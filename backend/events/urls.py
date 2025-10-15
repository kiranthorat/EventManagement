from django.urls import path
from .views import (
    EventListCreateView, EventDetailView, event_register_view,
    user_registrations_view, organizer_events_view, event_registrations_view,
    cancel_registration_view, admin_stats_view, admin_users_view, admin_events_view,
    admin_event_detail_view, admin_event_registrations_view, admin_all_registrations_view
)

urlpatterns = [
    # Event endpoints
    path('events/', EventListCreateView.as_view(), name='event-list-create'),
    path('events/<int:pk>/', EventDetailView.as_view(), name='event-detail'),
    path('events/<int:pk>/register/', event_register_view, name='event-register'),
    path('events/<int:pk>/registrations/', event_registrations_view, name='event-registrations'),
    
    # User endpoints
    path('user/registrations/', user_registrations_view, name='user-registrations'),
    path('registrations/<int:pk>/cancel/', cancel_registration_view, name='cancel-registration'),
    
    # Organizer endpoints
    path('organizer/events/', organizer_events_view, name='organizer-events'),
    
    # Admin endpoints
    path('admin/stats/', admin_stats_view, name='admin-stats'),
    path('admin/users/', admin_users_view, name='admin-users'),
    path('admin/events/', admin_events_view, name='admin-events'),
    path('admin/events/<int:pk>/', admin_event_detail_view, name='admin-event-detail'),
    path('admin/events/<int:pk>/registrations/', admin_event_registrations_view, name='admin-event-registrations'),
    path('admin/registrations/', admin_all_registrations_view, name='admin-all-registrations'),
]
