# Treatments Seams

## Known Seams

Document stable treatment extension boundaries here as they are confirmed.

Initial candidates to validate before documenting deeply:

- Webapp treatment list, detail, create, update, and archive flows.
- Domain treatment routes and treatment validation schema.
- Dental treatment seed fixtures and treatment-related database models.

## Seam Entry Template

- Entry points:
- Owner:
- Invariants:
- Extension points:
- Avoid:

## Role workspaces

Catalog management requires treatment management access. General Staff see booking prices in a read-only catalog. Doctors can filter by assigned Treatments and receive no pricing in list, detail or booking options. Never infer a zero price when the server omits pricing.
