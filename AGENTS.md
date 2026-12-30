# Architecture rules
- Keep the shareable student sample under `/demo` with its own opt-in context and fictional fixtures; never sign visitors into a shared real account, so sample browsing cannot expose or change student records.
- Share the course catalog between real and sample dashboards to keep challenge content and prerequisites consistent.

- Store authorization roles in protected `public.user_roles`; profile roles are legacy data, not authority. This prevents user-controlled profile edits from granting privileges.
