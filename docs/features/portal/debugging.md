# Portal debugging

- If the portal shows a network error, compare the patient origin with the API’s `PUBLIC_PATIENT_PORTAL_URL`. An omitted setting maps `localhost:8085` to `localhost:8086`. Other clinic origins need an explicit portal origin to allow credentialed cross-origin requests. Clinic authentication accepts only the clinic origin.
- An uninvited address receives the same code-request response as an invited one. Verify the invitation, Patient status, email and mail transport first. A new code can be requested after one minute. Codes expire after ten minutes or five failed attempts.
- Demo seeding enables Sofia Alvarez and Nathaniel Tan for portal testing. Their demo addresses require a local test mail transport. There is no fixed sign-in code.
- Run the PostgreSQL portal suite with `ACCOUNTS_TEST_DATABASE_URL` set to a migrated test database. The suite creates its own patients and captures email locally.
