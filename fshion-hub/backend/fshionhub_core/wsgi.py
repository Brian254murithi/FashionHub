"""
WSGI config for fshionhub_core project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'fshionhub_core.settings')

application = get_wsgi_application()
