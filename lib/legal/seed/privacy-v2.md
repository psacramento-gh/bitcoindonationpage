# Privacy

Bitcoin Donation Page is designed so anyone can publish a Bitcoin donation page without creating an account. No account or personal information is required.

Public page content is stored, including the title, introduction, optional external links, chosen URL slug, and the public payment identifiers you provide. Those identifiers are shown on the public page so donors can pay you directly.

The raw Edit Key is not stored. The service stores only a one-way verifier used to recognize that key later. If the Edit Key is lost, it cannot be recovered.

To reduce the risk of donations to abandoned payment destinations, creators must periodically confirm that their payment information remains accurate. The service stores confirmation timestamps and lifecycle deadlines for that purpose. Pages become inactive after 12 months without confirmation and become eligible for permanent deletion after 18 months without confirmation. Associated application records are deleted during automated cleanup. Infrastructure logs and database backups may have separate retention periods and are not immediately erased by that cleanup.

Creators can delete their pages earlier at any time using their Edit Key. Automatic deletion does not replace applicable privacy rights, including erasure requests, which can still be exercised independently of the automatic deletion schedule. Privacy-related requests may be sent to [psacramento@proton.me](mailto:psacramento@proton.me).

The service does not track Bitcoin payments, does not confirm donations, and does not custody funds. Payments go from the donor to the recipient wallet. If a donor uses a browser Lightning wallet (WebLN), the wallet talks to the Lightning Address provider. This site does not fetch invoices, does not observe whether a payment succeeded, and does not route Lightning requests through a third-party proxy.

The site operator may deactivate a page so Bitcoin Donation Page no longer hosts or displays it. Deactivation does not affect the recipient's wallet, Lightning Address, or Bitcoin funds, and the operator does not take custody of payments.

When someone uses **Report this page**, the service stores the reported page, the selected reason, the description they provide, an optional email address for follow-up, an optional identity-proof URL (for impersonation reports), and timestamps and review status. That information is used only to review the report and take moderation action. Reports are retained while needed for moderation and legal obligations, then deleted or anonymized when no longer required. Abuse and privacy requests may be sent to [psacramento@proton.me](mailto:psacramento@proton.me).

Infrastructure providers such as the host and database may process standard operational request data needed to run the website. Donation pages default to `noindex`. Public pages remain reachable by anyone who knows the URL while they are active.
