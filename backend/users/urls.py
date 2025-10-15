from django.urls import path
from .views import RegisterView, login_view, user_profile_view, logout_view

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', login_view, name='login'),
    path('profile/', user_profile_view, name='user-profile'),
    path('logout/', logout_view, name='logout'),
]
