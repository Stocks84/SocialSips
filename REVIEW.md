# Review rules

Standing rules for reviewing any change to Social Sips (human or bot). Apply them to every pull request.

## 1. No personal email in code or commits
- Will's personal Gmail must never appear in code, docs, tests, fixtures, commit messages or commit authors. This repo is public.
- Commits use the GitHub noreply address: `124254214+Stocks84@users.noreply.github.com`.
- The public contact address comes from `NEXT_PUBLIC_CONTACT_EMAIL` (see `contactEmail()` in `src/lib/legal.ts`). Do not hard-code an inbox.
- Check before approving: `git grep -i <the local part of that address>` returns nothing, and `git log --format='%an <%ae>%n%cn <%ce>'` shows only the noreply address.

## 2. Admin and permission checks happen on the server
- Hiding a link or button in the client is not a permission check. Anything for admins, owners or signed-in users must also be enforced on the server: in the route or server component (`getViewer()`), in the server action, or by Supabase RLS.
- Admin-only pages return 404 for everyone else. Admin-only UI (rows, badges, counts) is rendered only when the server says the viewer is an admin.
- When a change moves or adds an entry point to an admin or owner feature, confirm the destination still checks on the server.

## 3. Tag every finding
Each review finding starts with one tag:
- **Important**: must be fixed before merge (bug, security, privacy, data loss, broken accessibility, rule breach above).
- **Pre-existing**: a problem that was already there and this change did not cause. Report it; do not block on it.
- **Nit**: small style or wording point. Optional.

## 4. Every review report ends with "Not checked"
Finish each review with a line starting `Not checked:` that lists what nobody verified (for example: real phone, safe area on device, screen reader, live data, email delivery). If everything was checked, write `Not checked: nothing`. Only list a check as run if it actually ran.
