from django.urls import path
from . import views

urlpatterns = [
    path('test/', views.test_api, name='test_api'),
    path('scan/', views.scan_website, name='scan_website'),
    path('history/', views.scan_history, name='scan_history'),
]