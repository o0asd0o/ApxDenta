# Email Seams

## Known Seams

Document stable email extension boundaries here as they are confirmed.

Stock orders use `mailer.sendPdf` with a plain-text body and one base64 PDF.
Check Resend's returned error and message ID before marking an order sent.
The provider can reject a request without throwing an exception.

Initial candidates to validate before documenting deeply:

- Template shell and rendering helpers shared by all transactional templates.
- User email templates for account and organization flows.
- Staff email templates for staff account confirmation.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:
