from rest_framework import serializers
from .models import Issue, Customer


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id', 'name', 'phone', 'email', 'address', 'city', 'state', 'country', 'google', 'created_at']
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        # Store password as-is (plain text for dev; use hashing in production)
        return super().create(validated_data)


class CustomerLoginSerializer(serializers.Serializer):
    phone = serializers.CharField()
    password = serializers.CharField()


class IssueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Issue
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at']

    def create(self, validated_data):
        user = self.context.get('request').user
        if user and user.is_authenticated:
            validated_data['created_by'] = user
        return super().create(validated_data)
