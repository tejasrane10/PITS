from django.urls import path
from .views import (
    IssueListCreateView,
    IssueDetailView,
    CustomerRegisterView,
    CustomerLoginView,
    CustomerListView,
)

urlpatterns = [
    # Issues
    path('issues/', IssueListCreateView.as_view()),
    path('issues/<int:pk>/', IssueDetailView.as_view()),

    # Customers
    path('customers/register/', CustomerRegisterView.as_view()),
    path('customers/login/', CustomerLoginView.as_view()),
    path('customers/', CustomerListView.as_view()),
]
