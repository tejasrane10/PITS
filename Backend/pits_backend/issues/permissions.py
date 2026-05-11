from rest_framework.permissions import BasePermission

class isAdmin(BasePermission):
    def IsAdmin(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'

    
class isCitizen(BasePermission):
    def IsCitizen(self, request, view):
        return request.user.is_authenticated and request.user.role == 'citizen'
    
