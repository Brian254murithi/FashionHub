"""Password hashers tuned for responsive local development.

Django 6.1 defaults to 1.5 million PBKDF2 iterations, which makes repeated
logins noticeably slow on modest hardware. This hasher keeps PBKDF2-SHA256
but uses a still-strong 260k iterations. The standard Django hashers remain
in PASSWORD_HASHERS so existing hashes continue to verify and are upgraded
on next login.
"""
from django.contrib.auth.hashers import PBKDF2PasswordHasher


class DevelopmentPBKDF2Hasher(PBKDF2PasswordHasher):
    algorithm = 'pbkdf2_sha256_dev'
    iterations = 260_000
