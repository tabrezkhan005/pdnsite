import datetime
import uuid

from django.conf import settings
from django.core.files.base import ContentFile
from django.template.loader import render_to_string

from apps.accounts.models import StudentProfile, User

from .models import Certificate, Course, Level


def generate_certificate_pdf(certificate: Certificate) -> ContentFile:
    """
    Generates a PDF for the given certificate using WeasyPrint.
    """
    # Assuming frontend URL is defined in settings, fallback to example
    base_url = getattr(settings, 'FRONTEND_URL', 'https://pdnsite.com')
    verification_url = f"{base_url}/verify/{certificate.id}"

    context = {
        "student_name": certificate.student.full_name,
        "course_title": certificate.course.title,
        "level_name": certificate.level.name if certificate.level else None,
        "issue_date": certificate.issue_date.strftime("%B %d, %Y"),
        "certificate_id": str(certificate.id),
        "verification_url": verification_url
    }

    html_string = render_to_string("academics/certificate.html", context)

    try:
        from weasyprint import HTML
        pdf_bytes = HTML(string=html_string).write_pdf()
    except Exception:
        # Fallback for dev environment without GTK3
        pdf_bytes = b"%PDF-1.4\n% Dummy PDF for development environment without WeasyPrint dependencies.\n"

    return ContentFile(pdf_bytes, name=f"certificate_{certificate.id}.pdf")

def issue_certificate(student_id, course_id, level_id=None, issuer: User = None) -> Certificate:
    """
    Issues a new certificate to a student, generating the PDF and saving it.
    """
    student = StudentProfile.objects.get(id=student_id)
    course = Course.objects.get(id=course_id)
    level = Level.objects.get(id=level_id) if level_id else None

    certificate = Certificate(
        id=uuid.uuid4(),
        student=student,
        course=course,
        level=level,
        issue_date=datetime.date.today(),
        created_by=issuer
    )

    # Generate and attach PDF
    pdf_file = generate_certificate_pdf(certificate)
    certificate.pdf_file.save(pdf_file.name, pdf_file, save=False)
    certificate.save()

    # Optionally notify the student/guardian that a certificate was issued
    # notify(event_key="certificate_issued", ...)

    return certificate
