from rest_framework import generics, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from django.utils import timezone
from .models import Event, Registration
from .serializers import EventSerializer, EventListSerializer, RegistrationSerializer, EventRegistrationSerializer
from .permissions import IsOrganizerOrReadOnly, IsOwnerOrAdmin, IsAdminOrReadOnly


class EventListCreateView(generics.ListCreateAPIView):
    queryset = Event.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'date']
    search_fields = ['title', 'description', 'location']
    ordering_fields = ['date', 'created_at', 'title']
    ordering = ['-created_at']
    permission_classes = [IsOrganizerOrReadOnly]
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return EventListSerializer
        return EventSerializer
    
    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)


class EventDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsOwnerOrAdmin]
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return EventSerializer
        return EventSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def event_register_view(request, pk):
    try:
        event = Event.objects.get(pk=pk)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user is already registered
    existing_registration = existing_registration = Registration.objects.filter(event=event, user=request.user, status='confirmed').first()
    if existing_registration:
        return Response({'error': 'You are already registered for this event'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if event is full
    if event.is_full:
        return Response({'error': 'Event is full'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Create registration
    registration = Registration.objects.create(event=event, user=request.user)
    serializer = RegistrationSerializer(registration)
    
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_registrations_view(request):
    registrations = Registration.objects.filter(user=request.user, status='confirmed')
    serializer = RegistrationSerializer(registrations, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def organizer_events_view(request):
    if not request.user.is_organizer and not request.user.is_admin:
        return Response({'error': 'Only organizers can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    events = Event.objects.filter(organizer=request.user)
    serializer = EventListSerializer(events, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def event_registrations_view(request, pk):
    try:
        event = Event.objects.get(pk=pk)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user is the organizer or admin
    if event.organizer != request.user and not request.user.is_admin:
        return Response({'error': 'Only event organizers can view registrations'}, status=status.HTTP_403_FORBIDDEN)
    
    registrations = Registration.objects.filter(event=event, status='confirmed')
    serializer = EventRegistrationSerializer(registrations, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def cancel_registration_view(request, pk):
    try:
        registration = Registration.objects.get(pk=pk, user=request.user)
    except Registration.DoesNotExist:
        return Response({'error': 'Registration not found'}, status=status.HTTP_404_NOT_FOUND)
    
    registration.status = 'cancelled'
    registration.save()
    
    return Response({'message': 'Registration cancelled successfully'}, status=status.HTTP_200_OK)


# Admin Views
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_stats_view(request):
    if not request.user.is_admin:
        return Response({'error': 'Only admins can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    stats = {
        'total_users': User.objects.count(),
        'users_by_role': {
            'attendees': User.objects.filter(role='attendee').count(),
            'organizers': User.objects.filter(role='organizer').count(),
            'admins': User.objects.filter(role='admin').count(),
        },
        'total_events': Event.objects.count(),
        'events_by_category': {},
        'total_registrations': Registration.objects.filter(status='confirmed').count(),
        'recent_registrations': RegistrationSerializer(
            Registration.objects.filter(status='confirmed').order_by('-registration_date')[:10], 
            many=True
        ).data
    }
    
    # Events by category
    for category, _ in Event.CATEGORY_CHOICES:
        stats['events_by_category'][category] = Event.objects.filter(category=category).count()
    
    return Response(stats, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_users_view(request):
    if not request.user.is_admin:
        return Response({'error': 'Only admins can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    users = User.objects.all()
    from users.serializers import UserSerializer
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_events_view(request):
    if not request.user.is_admin:
        return Response({'error': 'Only admins can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    events = Event.objects.all()
    serializer = EventListSerializer(events, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_event_detail_view(request, pk):
    if not request.user.is_admin:
        return Response({'error': 'Only admins can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        event = Event.objects.get(pk=pk)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = EventSerializer(event)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_event_registrations_view(request, pk):
    if not request.user.is_admin:
        return Response({'error': 'Only admins can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        event = Event.objects.get(pk=pk)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
    
    registrations = Registration.objects.filter(event=event, status='confirmed')
    serializer = EventRegistrationSerializer(registrations, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_all_registrations_view(request):
    if not request.user.is_admin:
        return Response({'error': 'Only admins can access this endpoint'}, status=status.HTTP_403_FORBIDDEN)
    
    registrations = Registration.objects.filter(status='confirmed').order_by('-registration_date')
    serializer = EventRegistrationSerializer(registrations, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)