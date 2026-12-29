from django.contrib import admin
from django.urls import path, include
from .views import root_landing_view

urlpatterns = [
    path('', root_landing_view, name='root-landing'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]
