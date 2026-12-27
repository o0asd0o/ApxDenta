# Portal boundaries

- The clinic session never authorizes a Patient request. The server skips clinic session lookup for the separate portal origin even when the browser sends both cookies. The portal cookie is HttpOnly, restricted to the API path and valid for one hour. Each successful code verification rotates the single session. Keep the web and API origins on the same site.
- The server checks Organization, active or new Patient, invited email and linked account for every authenticated read and write. A contact email change or deactivation revokes access. Do not send clinical data in email.
- Availability uses Philippine time, assigned active Doctors, working hours, days off, the 1–2 pm break, treatment duration and compatible active PeripheralSets. Requests do not hold slots. Approval rechecks availability under locks shared with clinic booking. Moving a visit clears confirmation.
- A draft stays private until submitted. Clinical reviewers see submitted answers. Doctors see only assigned visits. Acknowledging a form never edits the Medical Checkup.
- Only project patient-facing fields from recorded outcomes on finished visits and Bills. Never return internal notes, drafts, cost, inventory, private comments or raw clinical records.
