from rest_framework import serializers
from .models import Event, Registration
from users.serializers import UserSerializer


class EventListSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source='organizer.get_full_name', read_only=True)
    registration_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Event
        fields = ('id', 'title', 'date', 'time', 'location', 'category', 
                 'total_seats', 'available_seats', 'organizer_name', 'registration_count', 'created_at')


class EventSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source='organizer.get_full_name', read_only=True)
    organizer_email = serializers.CharField(source='organizer.email', read_only=True)
    registration_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Event
        fields = ('id', 'title', 'description', 'date', 'time', 'location', 'category',
                 'total_seats', 'available_seats', 'organizer', 'organizer_name', 
                 'organizer_email', 'registration_count', 'created_at', 'updated_at')
        read_only_fields = ('organizer', 'available_seats', 'registration_count', 'created_at', 'updated_at')
    
    def update(self, instance, validated_data):
        # Allow organizers to update their events
        # Only allow updating certain fields to prevent breaking registrations
        allowed_fields = ['title', 'description', 'date', 'time', 'location', 'category']
        
        for field in allowed_fields:
            if field in validated_data:
                setattr(instance, field, validated_data[field])
        
        instance.save()
        return instance


class RegistrationSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    
    class Meta:
        model = Registration
        fields = ('id', 'event', 'user', 'user_name', 'user_email', 'event_title', 
                 'registration_date', 'status')
        read_only_fields = ('user', 'registration_date')


class EventRegistrationSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = Registration
        fields = ('id', 'user', 'user_name', 'user_email', 'registration_date', 'status')
        read_only_fields = ('user', 'registration_date')
