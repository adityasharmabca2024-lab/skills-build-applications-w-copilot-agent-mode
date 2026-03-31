from rest_framework import serializers
from .models import OctoUser, Team, Activity, Leaderboard, Workout


class OctoUserSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()

    class Meta:
        model = OctoUser
        fields = ['id', 'username', 'email', 'role', 'age', 'fitness_level', 'created_at']
        read_only_fields = ['created_at']

    def get_id(self, obj):
        return str(obj.pk)


class OctoUserCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = OctoUser
        fields = ['username', 'email', 'password', 'role', 'age', 'fitness_level']

    def create(self, validated_data):
        return OctoUser.objects.create(**validated_data)


class TeamSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    members = OctoUserSerializer(many=True, read_only=True)
    member_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=OctoUser.objects.all(), write_only=True, source='members'
    )

    class Meta:
        model = Team
        fields = ['id', 'name', 'description', 'members', 'member_ids', 'created_at']
        read_only_fields = ['created_at']

    def get_id(self, obj):
        return str(obj.pk)


class ActivitySerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    user_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Activity
        fields = ['id', 'user', 'user_username', 'activity_type', 'duration', 'score', 'date', 'description', 'created_at']
        read_only_fields = ['created_at']

    def get_id(self, obj):
        return str(obj.pk)


class LeaderboardSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Leaderboard
        fields = ['id', 'user', 'user_username', 'user_email', 'score', 'rank', 'updated_at']
        read_only_fields = ['updated_at']

    def get_id(self, obj):
        return str(obj.pk)


class WorkoutSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()

    class Meta:
        model = Workout
        fields = ['id', 'name', 'description', 'activity_type', 'difficulty', 'duration', 'target_fitness_level', 'created_at']
        read_only_fields = ['created_at']

    def get_id(self, obj):
        return str(obj.pk)
