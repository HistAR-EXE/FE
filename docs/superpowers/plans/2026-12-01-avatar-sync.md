# Account avatar consistency

The chat user bubble used a fixed sample portrait. The sidebar read authentication state, while the profile workspace independently fetched the latest profile without synchronizing its identity back to that state.

- Use one `UserAvatar` component backed by the authenticated account in chat and sidebar.
- Synchronize freshly loaded profile name and avatar into authentication state and session storage. Restrict profile updates to the expected account ID.
- Show name initials when the photo is missing, invalid, or fails to load. Remount the image when the account or URL changes so a previous image failure cannot hide a replacement.
- Preserve the existing AI character avatar and profile editor upload flow.

Validation: 12 focused profile tests passed; TypeScript and targeted ESLint passed. The mocked Chrome browser regression passed profile-to-sidebar synchronization, chat identity, live avatar refresh, removal, broken-image fallback, and recovery. It uses synthetic accounts and does not modify real user data.

Run the browser regression against a local Vite server with `AVATAR_TEST_BASE_URL` (default `http://127.0.0.1:5173`): `node scripts/profile-avatar-sync.browser.mjs`.
