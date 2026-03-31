from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password
from octofit.models import OctoUser, Team, Activity, Leaderboard, Workout
from datetime import date


class Command(BaseCommand):
    help = 'Populate the octofit_db database with test data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Clearing existing data...')
        Leaderboard.objects.all().delete()
        Activity.objects.all().delete()
        Team.objects.all().delete()
        OctoUser.objects.all().delete()
        Workout.objects.all().delete()

        self.stdout.write('Creating users (superheroes)...')
        users_data = [
            {'username': 'ironman', 'email': 'tony@starkindustries.com', 'password': make_password('ironman123'), 'role': 'student', 'age': 40, 'fitness_level': 'advanced'},
            {'username': 'captain_america', 'email': 'steve@shield.com', 'password': make_password('cap123'), 'role': 'student', 'age': 100, 'fitness_level': 'advanced'},
            {'username': 'black_widow', 'email': 'natasha@shield.com', 'password': make_password('widow123'), 'role': 'student', 'age': 35, 'fitness_level': 'intermediate'},
            {'username': 'thor', 'email': 'thor@asgard.com', 'password': make_password('thor123'), 'role': 'student', 'age': 1500, 'fitness_level': 'advanced'},
            {'username': 'hulk', 'email': 'bruce@science.com', 'password': make_password('hulk123'), 'role': 'student', 'age': 45, 'fitness_level': 'advanced'},
            {'username': 'batman', 'email': 'bruce@waynecorp.com', 'password': make_password('batman123'), 'role': 'student', 'age': 38, 'fitness_level': 'advanced'},
            {'username': 'superman', 'email': 'clark@dailyplanet.com', 'password': make_password('superman123'), 'role': 'student', 'age': 30, 'fitness_level': 'advanced'},
            {'username': 'wonder_woman', 'email': 'diana@themyscira.com', 'password': make_password('diana123'), 'role': 'student', 'age': 5000, 'fitness_level': 'advanced'},
            {'username': 'flash', 'email': 'barry@ccpd.com', 'password': make_password('flash123'), 'role': 'student', 'age': 28, 'fitness_level': 'intermediate'},
            {'username': 'paul_trainer', 'email': 'paul@mergington.edu', 'password': make_password('trainer123'), 'role': 'trainer', 'age': 35, 'fitness_level': 'advanced'},
        ]

        users = {}
        for data in users_data:
            user = OctoUser.objects.create(**data)
            users[data['username']] = user
            self.stdout.write(f"  Created user: {user.username}")

        self.stdout.write('Creating teams...')
        team_marvel = Team.objects.create(name='Team Marvel', description='Earth\'s mightiest heroes from the Marvel universe')
        team_marvel.members.set([users['ironman'], users['captain_america'], users['black_widow'], users['thor'], users['hulk']])

        team_dc = Team.objects.create(name='Team DC', description='Justice League heroes from the DC universe')
        team_dc.members.set([users['batman'], users['superman'], users['wonder_woman'], users['flash']])

        self.stdout.write('Creating activities...')
        activities_data = [
            {'user': users['ironman'], 'activity_type': 'strength_training', 'duration': 60, 'score': 120, 'date': date(2024, 1, 15), 'description': 'Suit-up training session'},
            {'user': users['captain_america'], 'activity_type': 'running', 'duration': 45, 'score': 90, 'date': date(2024, 1, 16), 'description': '10 mile morning run'},
            {'user': users['black_widow'], 'activity_type': 'yoga', 'duration': 30, 'score': 60, 'date': date(2024, 1, 17), 'description': 'Flexibility and balance'},
            {'user': users['thor'], 'activity_type': 'strength_training', 'duration': 90, 'score': 180, 'date': date(2024, 1, 18), 'description': 'Hammer-worthy workout'},
            {'user': users['hulk'], 'activity_type': 'strength_training', 'duration': 120, 'score': 240, 'date': date(2024, 1, 19), 'description': 'Smash time'},
            {'user': users['batman'], 'activity_type': 'cycling', 'duration': 50, 'score': 100, 'date': date(2024, 1, 20), 'description': 'Batcycle training'},
            {'user': users['superman'], 'activity_type': 'running', 'duration': 30, 'score': 200, 'date': date(2024, 1, 21), 'description': 'Super speed sprints'},
            {'user': users['wonder_woman'], 'activity_type': 'strength_training', 'duration': 75, 'score': 150, 'date': date(2024, 1, 22), 'description': 'Amazonian training'},
            {'user': users['flash'], 'activity_type': 'running', 'duration': 15, 'score': 300, 'date': date(2024, 1, 23), 'description': 'Speed force workout'},
            {'user': users['captain_america'], 'activity_type': 'strength_training', 'duration': 60, 'score': 120, 'date': date(2024, 1, 24), 'description': 'Shield throwing practice'},
            {'user': users['ironman'], 'activity_type': 'cycling', 'duration': 45, 'score': 90, 'date': date(2024, 1, 25), 'description': 'Endurance training'},
        ]

        for data in activities_data:
            activity = Activity.objects.create(**data)
            self.stdout.write(f"  Created activity: {activity.user.username} - {activity.activity_type}")

        self.stdout.write('Creating leaderboard entries...')
        from django.db.models import Sum
        all_users = OctoUser.objects.filter(role='student')
        leaderboard_entries = []
        for user in all_users:
            total_score = Activity.objects.filter(user=user).aggregate(total=Sum('score'))['total'] or 0
            leaderboard_entries.append((user, total_score))

        leaderboard_entries.sort(key=lambda x: x[1], reverse=True)
        for rank, (user, score) in enumerate(leaderboard_entries, start=1):
            Leaderboard.objects.create(user=user, score=score, rank=rank)
            self.stdout.write(f"  Rank {rank}: {user.username} - {score} pts")

        self.stdout.write('Creating workouts...')
        workouts_data = [
            {
                'name': 'Beginner Cardio Blast',
                'description': 'A gentle introduction to cardio with light jogging, walking intervals, and basic stretches.',
                'activity_type': 'running',
                'difficulty': 'beginner',
                'duration': 20,
                'target_fitness_level': 'beginner',
            },
            {
                'name': 'Core Strength Basics',
                'description': 'Build a strong foundation with planks, sit-ups, and push-ups targeting the core.',
                'activity_type': 'strength_training',
                'difficulty': 'beginner',
                'duration': 25,
                'target_fitness_level': 'beginner',
            },
            {
                'name': 'Intermediate HIIT',
                'description': 'High-intensity interval training with burpees, mountain climbers, and jump squats.',
                'activity_type': 'other',
                'difficulty': 'intermediate',
                'duration': 35,
                'target_fitness_level': 'intermediate',
            },
            {
                'name': 'Cycling Endurance',
                'description': 'Long-distance cycling workout to build stamina and lower body strength.',
                'activity_type': 'cycling',
                'difficulty': 'intermediate',
                'duration': 60,
                'target_fitness_level': 'intermediate',
            },
            {
                'name': 'Advanced Power Training',
                'description': 'Olympic lifts, plyometrics, and compound movements for experienced athletes.',
                'activity_type': 'strength_training',
                'difficulty': 'advanced',
                'duration': 75,
                'target_fitness_level': 'advanced',
            },
            {
                'name': 'Marathon Prep Run',
                'description': 'Long-distance running with pace control, hydration strategies, and endurance building.',
                'activity_type': 'running',
                'difficulty': 'advanced',
                'duration': 90,
                'target_fitness_level': 'advanced',
            },
            {
                'name': 'Yoga for Flexibility',
                'description': 'Improve flexibility and mindfulness with a balanced yoga flow for all levels.',
                'activity_type': 'yoga',
                'difficulty': 'beginner',
                'duration': 30,
                'target_fitness_level': 'beginner',
            },
            {
                'name': 'Swimming Technique',
                'description': 'Focus on swimming form, breathing techniques, and building aquatic endurance.',
                'activity_type': 'swimming',
                'difficulty': 'intermediate',
                'duration': 45,
                'target_fitness_level': 'intermediate',
            },
        ]

        for data in workouts_data:
            workout = Workout.objects.create(**data)
            self.stdout.write(f"  Created workout: {workout.name}")

        self.stdout.write(self.style.SUCCESS('Database populated successfully!'))
