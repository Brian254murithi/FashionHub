"""
URL configuration for fshionhub_api app.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet, basename='category')
router.register(r'products', views.ProductViewSet, basename='product')
router.register(r'orders', views.OrderViewSet, basename='order')
router.register(r'addresses', views.AddressViewSet, basename='address')
router.register(r'reviews', views.ReviewViewSet, basename='review')

# Admin routes
router.register(r'admin/products', views.AdminProductViewSet, basename='admin-product')
router.register(r'admin/categories', views.AdminCategoryViewSet, basename='admin-category')
router.register(r'admin/orders', views.AdminOrderViewSet, basename='admin-order')
router.register(r'admin/users', views.AdminUserViewSet, basename='admin-user')

urlpatterns = [
    path('', include(router.urls)),
    # Cart endpoints
    path('cart/', views.CartViewSet.as_view({'get': 'list'}), name='cart-list'),
    path('cart/add/', views.CartViewSet.as_view({'post': 'add'}), name='cart-add'),
    path('cart/update-item/', views.CartViewSet.as_view({'post': 'update_item'}), name='cart-update-item'),
    path('cart/remove-item/', views.CartViewSet.as_view({'post': 'remove_item'}), name='cart-remove-item'),
    path('cart/clear/', views.CartViewSet.as_view({'post': 'clear'}), name='cart-clear'),
    # Auth endpoints
    path('auth/register/', views.RegisterView.as_view(), name='auth-register'),
    path('auth/login/', views.LoginView.as_view(), name='auth-login'),
    path('auth/logout/', views.logout_view, name='auth-logout'),
    path('auth/profile/', views.profile_view, name='auth-profile'),
    path('auth/password-reset/', views.password_reset_request, name='password-reset'),
    path('auth/password-reset/confirm/', views.password_reset_confirm, name='password-reset-confirm'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    # Payment endpoints
    path('payments/initiate/', views.initiate_payment, name='payment-initiate'),
    path('payments/mpesa/callback/', views.mpesa_callback, name='mpesa-callback'),
    path('payments/status/<int:payment_id>/', views.payment_status, name='payment-status'),
    # Dashboard stats
    path('dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
    # Health check
    path('health/', views.health_check, name='health-check'),
    # AI Shopping Assistant
    path('ai/chat/', views.ai_chat, name='ai-chat'),
    # Newsletter
    path('newsletter/subscribe/', views.newsletter_subscribe, name='newsletter-subscribe'),
]
