# Notifications

The API stores notification records and exposes them to the authenticated owner. Current payment
events create records for salary receipt and Beneficiary transfer status changes. Delivery status is
tracked in the database.

Email and push delivery are not implemented. A stored notification is not evidence that a message
was delivered, and no email provider credentials or integration are configured.
