from django.core.management.base import BaseCommand
from issues.models import Issue


class Command(BaseCommand):
    help = 'Populate database with realistic sample issues'

    def handle(self, *args, **kwargs):
        # Clear existing issues
        Issue.objects.all().delete()
        self.stdout.write(self.style.WARNING('Cleared existing issues'))

        sample_issues = [
            {
                "title": "Broken Street Light on Main Street",
                "description": "The street light near the intersection of Main St and 5th Ave has been out for three days, creating a safety hazard for pedestrians at night.",
                "location": "Main St & 5th Ave",
                "status": "pending"
            },
            {
                "title": "Pothole on Highway 101",
                "description": "Large pothole causing damage to vehicles. Located in the right lane near exit 42. Approximately 2 feet wide and 6 inches deep.",
                "location": "Highway 101, Exit 42",
                "status": "in_progress"
            },
            {
                "title": "Overflowing Trash Bins at Central Park",
                "description": "Multiple trash bins are overflowing near the playground area. Attracting pests and creating unsanitary conditions.",
                "location": "Central Park Playground",
                "status": "pending"
            },
            {
                "title": "Graffiti on Public Library Wall",
                "description": "Vandalism on the east wall of the public library. Offensive graffiti needs immediate removal.",
                "location": "Public Library, East Wall",
                "status": "resolved"
            },
            {
                "title": "Damaged Sidewalk on Oak Avenue",
                "description": "Cracked and uneven sidewalk creating tripping hazard. Several elderly residents have complained about safety concerns.",
                "location": "Oak Avenue, Block 200",
                "status": "in_progress"
            },
            {
                "title": "Illegal Dumping Behind Shopping Center",
                "description": "Large amount of construction debris and household waste dumped illegally. Requires immediate cleanup and investigation.",
                "location": "Riverside Shopping Center",
                "status": "pending"
            },
            {
                "title": "Malfunctioning Traffic Signal",
                "description": "Traffic light stuck on red in all directions at busy intersection. Causing traffic congestion and safety issues.",
                "location": "Elm St & Park Blvd",
                "status": "resolved"
            },
            {
                "title": "Fallen Tree Blocking Bike Path",
                "description": "Large oak tree fell during last night's storm, completely blocking the community bike path. Needs urgent removal.",
                "location": "Riverside Bike Path, Mile 3",
                "status": "in_progress"
            },
            {
                "title": "Water Main Leak on Cherry Lane",
                "description": "Visible water leak from underground pipe causing flooding on the street. Water pressure in nearby homes is affected.",
                "location": "Cherry Lane, House #456",
                "status": "pending"
            },
            {
                "title": "Missing Stop Sign at School Zone",
                "description": "Stop sign was knocked down by vehicle accident last week. Critical safety issue near elementary school.",
                "location": "School Zone, Lincoln Elementary",
                "status": "resolved"
            },
        ]

        created_count = 0
        for issue_data in sample_issues:
            Issue.objects.create(**issue_data)
            created_count += 1
            self.stdout.write(self.style.SUCCESS(f'Created: {issue_data["title"]}'))

        self.stdout.write(self.style.SUCCESS(f'\nSuccessfully created {created_count} sample issues!'))
