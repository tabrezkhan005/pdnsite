from django.core.management.base import BaseCommand

from apps.demo.constants import (
    DEMO_ADMIN_PHONE,
    DEMO_GUARDIAN_PHONE,
    DEMO_STUDENT_PHONE,
    DEMO_TEACHER_PHONE,
)
from apps.demo.guards import assert_demo_commands_allowed
from apps.demo.seed_data import seed_demo_data


class Command(BaseCommand):
    help = (
        "Idempotent staging/demo dataset (branches, batches, fees, certificates, "
        "consent samples). Refuses under production settings."
    )

    def handle(self, *args, **options):
        assert_demo_commands_allowed("seed_demo")
        self.stdout.write("Seeding demo data (idempotent)...")
        summary = seed_demo_data(stdout=self.stdout, style=self.style)
        self.stdout.write(self.style.SUCCESS(f"Done: {summary}"))
        self.stdout.write(self.style.SUCCESS("Demo OTP phones (see docs/DEMO_SCRIPT.md):"))
        self.stdout.write(self.style.SUCCESS(f"  Admin:    {DEMO_ADMIN_PHONE}"))
        self.stdout.write(self.style.SUCCESS(f"  Teacher:  {DEMO_TEACHER_PHONE}"))
        self.stdout.write(self.style.SUCCESS(f"  Guardian: {DEMO_GUARDIAN_PHONE}"))
        self.stdout.write(self.style.SUCCESS(f"  Student:  {DEMO_STUDENT_PHONE}"))
        self.stdout.write(
            self.style.SUCCESS(
                "  After Send OTP → Admin → Demo outbox for the 6-digit code."
            )
        )
