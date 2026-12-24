# SetFlow 2.1 | Optional Supabase setup

## 1. Save any current history

Open the existing dashboard on the device and browser holding your workouts. Choose Settings → Export backup and save the JSON in a private location. Keep backups out of GitHub and the repository. Do this separately for each person. A new domain or a Home Screen installation may have separate browser storage.

## 2. Create a free database

1. Visit [Supabase](https://supabase.com/dashboard) and create a personal Free organization and new project. Choose a nearby region and generate a unique database password. Store it in a password manager.
2. Under Authentication → Sign In / Providers (or General configuration), enable email/password, disable anonymous sign-ins and turn off **Allow new users to sign up**. Save. This server setting restricts enrollment. Hiding the signup button alone cannot do that.
3. Open SQL Editor → New query. Copy all of setup.sql, review it and click Run. Use a fresh project. It creates public.setflow_states, enables row-level security, removes anonymous access and allows authenticated users to read, insert or update only their own row. It does not add users. Keep the Data API enabled with public exposed.
4. In Authentication → Users → Add user, choose Create new user. Use your own email and a unique password of at least 12 characters. Select Auto Confirm User for this manually verified account. No invitation email is required. For family members, first verify their identity directly and use their own email and a separate random temporary password. Deliver it privately. Ask each person to sign in and immediately choose Account & sync → Change password. Password change is not enforced by the app. Never share your Supabase dashboard login. If the dashboard does not offer manual confirmation, use the verified signup option below.
5. Open the project's Connect dialog or Settings → API Keys. Copy the HTTPS Project URL and the **publishable** key starting with sb_publishable_. They are intended for the browser. Never put a secret key, service_role key, database password, personal access token or connection string into the app or a chat.

## 3. Connect the app

Edit the repository's root config.js. Enter the project URL without a trailing slash and the browser publishable key. Leave allowRegistration false for manual accounts. Commit a new cacheName in sw.js whenever config.js changes. The bundled config.js is a template. Keep the existing GitHub version if already configured.

## 4. Publish on GitHub Pages

Use the existing main branch and root folder. Follow HANDOFF.md for the upload and checks. In Supabase → Authentication → URL Configuration, set Site URL to https://bhuvanesh016.github.io/gym_tracker_App/ and save. Use the same address for updates. No additional hosting is needed.

## 5. Install and verify

1. On iPhone open the production address in Safari → Share → Add to Home Screen → Open as Web App → Add. On Android use Chrome → menu → Install app or Add to Home screen.
2. Launch from the new icon while online. Tap Guest → Sign in. Use the account created above. Wait for Connected or Synced. If the app reports unconfigured, check config.js and the Pages deployment.
3. To migrate, use Settings → Import backup on the signed-in account only after confirming the destination is empty. Import replaces the entire account history and settings. Guest records never upload automatically.
4. Log a sample workout, finish it and wait for Synced. In Supabase Table Editor check for one row in setflow_states. Sign into the same account on a second device to confirm restoration. Close and reopen to test persistence.
5. Use a second test user in a separate browser profile. Check that the first user's history is absent. Save a different workout and verify the two rows have different user IDs. Repeat with the first account. The dashboard operates with admin access. Seeing all rows there is expected.
6. In the installed app, turn on airplane mode, reopen, save a sample session and reconnect. Wait for Synced, then refresh the second device on the same account. Only share the production link after testing.

## Daily use and limits

- Use one tab and one active device at a time per account. Sync runs after edits, on opening, on reconnect and when returning to the app. Keep it open until Synced before changing devices. Sync now checks immediately. An expired session requires the same login again.
- Each update transfers the complete snapshot. Concurrent changes prompt a choice rather than merging. Export both copies first. Choosing one replaces the other. The database enforces a 2 MB JSON limit per account. This design is for a small group. Check usage and keep periodic exports. Sync is not a versioned backup.
- Local copies and login tokens remain in browser storage to support offline use. Use a trusted, locked device. Guest mode is shared by anyone in the same browser profile. Sign out after syncing on a shared device to remove that account's local copy. A device kept offline can retain data even after cloud account deletion.
- To remove an account, have the user sync and export, then sign out on every device. The project owner can delete the user in Authentication → Users. Deleting the user cascades to that user's snapshot.
- There is no in-app forgot-password flow. A project admin can manage user access. Avoid deleting an account to fix login because that deletes cloud history.
- Supabase Free projects may pause after a week of inactivity. Restore the project in the dashboard and sync again. Free plans have quotas and may change. No custom domain or paid SMTP is needed for manual enrollment.
- Future releases go in the repository root. Change cacheName in sw.js for every release, including config changes. Commit and push. GitHub Pages redeploys main. Close all old windows and relaunch online for a new worker to activate. Avoid clearing website data without an export.
- Optional self-registration opens signup to anyone. Configure a verified custom SMTP sender and email confirmations first. Set the correct Site URL. Then enable signups in Supabase, set allowRegistration to true, bump the cache version and redeploy. Confirm by email and sign in from the installed app. Supabase's default mailer is restricted. SMTP may incur separate costs.

## References

[Supabase pricing](https://supabase.com/pricing) · [Signup controls](https://supabase.com/docs/guides/auth/general-configuration) · [Email delivery](https://supabase.com/docs/guides/auth/auth-smtp) · [Row security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Publishable keys](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys)

Offline developer check with Node 22+ from the extracted project directory is `node test.mjs`. It uses simulated API responses. It does not test a real account, database policies, browser installation or deployment.

