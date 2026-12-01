"""
ASGI config for fshionhub_core project.
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'fshionhub_core.settings')

application = get_asgi_application()
