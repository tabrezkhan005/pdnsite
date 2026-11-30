"""Stable identifiers for demo-tagged seed data (wipe + idempotent get_or_create)."""

DEMO_MARKER = "[PDN_DEMO]"

# Reserved fictional Indian test range (not allocated to real subscribers for demos).
DEMO_PHONE_PREFIX = "+91990000"

DEMO_ADMIN_USERNAME = "demo_admin"
DEMO_ADMIN_PASSWORD = "demo-admin"
DEMO_TEACHER_USERNAME = "demo_teacher"
DEMO_TEACHER_PASSWORD = "demo-teacher"
DEMO_STUDENT_USERNAME = "demo_student"
DEMO_STUDENT_PASSWORD = "demo-student"
DEMO_GUARDIAN_PHONE = f"{DEMO_PHONE_PREFIX}0001"  # +919900000001

DEMO_BRANCH_SLUGS = ("demo-gnt", "demo-hyd")
DEMO_COURSE_SLUGS = ("demo-kuchipudi", "demo-bharatanatyam", "demo-carnatic")
DEMO_EVENT_SLUG = "demo-annual-day"
DEMO_GALLERY_CATEGORY_SLUG = "demo-performances"
