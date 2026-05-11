from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import Issue, Customer
from .serializers import IssueSerializer, CustomerSerializer, CustomerLoginSerializer


class IssueListCreateView(generics.ListCreateAPIView):
    queryset = Issue.objects.all().order_by('-created_at')
    serializer_class = IssueSerializer
    permission_classes = [AllowAny]


class IssueDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Issue.objects.all()
    serializer_class = IssueSerializer
    permission_classes = [AllowAny]


class CustomerRegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # Check if phone already exists
        phone = request.data.get('phone')
        if Customer.objects.filter(phone=phone).exists():
            return Response({'error': 'Phone number already registered.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = CustomerSerializer(data=request.data)
        if serializer.is_valid():
            customer = serializer.save(password=request.data.get('password', ''))
            return Response(CustomerSerializer(customer).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CustomerLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone')
        password = request.data.get('password')

        try:
            customer = Customer.objects.get(phone=phone)
        except Customer.DoesNotExist:
            return Response({'error': 'No account found with this phone number.'}, status=status.HTTP_404_NOT_FOUND)

        if customer.password != password:
            return Response({'error': 'Wrong password. Please try again.'}, status=status.HTTP_401_UNAUTHORIZED)

        return Response(CustomerSerializer(customer).data, status=status.HTTP_200_OK)


class CustomerListView(generics.ListAPIView):
    queryset = Customer.objects.all().order_by('-created_at')
    serializer_class = CustomerSerializer
    permission_classes = [AllowAny]
