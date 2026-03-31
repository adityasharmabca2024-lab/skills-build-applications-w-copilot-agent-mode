from rest_framework import viewsets, status
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
from django.db.models import Sum
from .models import OctoUser, Team, Activity, Leaderboard, Workout
from .serializers import (
    OctoUserSerializer, OctoUserCreateSerializer, TeamSerializer,
    ActivitySerializer, LeaderboardSerializer, WorkoutSerializer
)


@api_view(['GET'])
def api_root(request):
    return Response({
        'users': '/api/users/',
        'teams': '/api/teams/',
        'activities': '/api/activities/',
        'leaderboard': '/api/leaderboard/',
        'workouts': '/api/workouts/',
        'login': '/api/login/',
    })


class OctoUserViewSet(viewsets.ModelViewSet):
    queryset = OctoUser.objects.all()
    serializer_class = OctoUserSerializer

    def get_serializer_class(self):
        if self.action == 'create':
            return OctoUserCreateSerializer
        return OctoUserSerializer

    @action(detail=False, methods=['post'], url_path='login')
    def login(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        try:
            user = OctoUser.objects.get(username=username)
            if user.check_password(password):
                serializer = OctoUserSerializer(user)
                return Response({'success': True, 'user': serializer.data})
            return Response({'success': False, 'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
        except OctoUser.DoesNotExist:
            return Response({'success': False, 'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        member_ids = data.pop('member_ids', [])
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        team = serializer.save()
        if member_ids:
            team.members.set(member_ids)
        return Response(TeamSerializer(team).data, status=status.HTTP_201_CREATED)


class ActivityViewSet(viewsets.ModelViewSet):
    queryset = Activity.objects.all()
    serializer_class = ActivitySerializer

    def perform_create(self, serializer):
        activity = serializer.save()
        # Update leaderboard score
        user = activity.user
        total_score = Activity.objects.filter(user=user).aggregate(total=Sum('score'))['total'] or 0
        leaderboard, _ = Leaderboard.objects.get_or_create(user=user)
        leaderboard.score = total_score
        leaderboard.save()
        # Recalculate ranks
        self._recalculate_ranks()

    def _recalculate_ranks(self):
        entries = Leaderboard.objects.all().order_by('-score')
        for rank, entry in enumerate(entries, start=1):
            entry.rank = rank
            entry.save()


class LeaderboardViewSet(viewsets.ModelViewSet):
    queryset = Leaderboard.objects.all().order_by('-score')
    serializer_class = LeaderboardSerializer


class WorkoutViewSet(viewsets.ModelViewSet):
    queryset = Workout.objects.all()
    serializer_class = WorkoutSerializer

    @action(detail=False, methods=['get'], url_path='suggest')
    def suggest(self, request):
        fitness_level = request.query_params.get('fitness_level', 'beginner')
        workouts = Workout.objects.filter(target_fitness_level=fitness_level)
        if not workouts.exists():
            workouts = Workout.objects.filter(difficulty=fitness_level)
        serializer = self.get_serializer(workouts, many=True)
        return Response(serializer.data)


@api_view(['POST'])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    try:
        user = OctoUser.objects.get(username=username)
        if user.check_password(password):
            serializer = OctoUserSerializer(user)
            return Response({'success': True, 'user': serializer.data})
        return Response({'success': False, 'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    except OctoUser.DoesNotExist:
        return Response({'success': False, 'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
