# Admin components

Admin UI is grouped by the feature it serves. Pages should import components from these feature folders directly.

| Folder | Responsibility |
| --- | --- |
| `navigation/` | Shared admin workspace navigation |
| `shared/` | Reusable admin primitives, fields, loading, pagination, and request helpers |
| `catalog/` | Product and category editing and variant rows |
| `orders/` | Order management controls |
| `users/` | User management forms and controls |
| `advertisements/` | Advertisement management |
| `content/` | Platform settings, about and policy pages, and footer editor |
| `reports/` | Monitor report management |
| `reviews/` | Platform review moderation |
| `support/` | Staff support inbox shared by admin and monitor routes |

Put a component in `shared/` only when multiple features use it. Keep feature-specific UI next to its domain, and keep database access in server-only `lib/` modules rather than in these presentation components.
