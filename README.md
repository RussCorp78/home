# home
OUR HOME - FIREBASE STAGE 1 TEST

This is a SEPARATE TEST COPY. Do not overwrite your existing working Our Home website.

1. Create a NEW GitHub repository (for example, our-home-firebase-test).
2. Upload index.html, script.js and style.css into its root.
3. Enable GitHub Pages for that repository (Settings > Pages > Deploy from branch).
4. In Firebase Authentication > Settings > Authorized domains, ensure your GitHub Pages hostname is listed.
5. Sign in using one of the existing Firebase Fitness accounts for Paul, Jo or Miles.
6. Check that the greeting, navigation and Google Calendar load.

WHAT WORKS IN THIS FIRST STAGE:
- Firebase sign-in/sign-out for the three known accounts.
- Greeting for Paul, Jo or Miles.
- Navigation and existing Google Calendar Worker feed.
- Placeholders for future Fitness and private Journal integration.

WHAT IS INTENTIONALLY DISABLED:
- To-do, Shopping, Recipes, Photos, Password change.
  These still depend on Supabase in the original site. Their data has NOT moved.

NOTES:
- The original style.css was not attached. This package includes a clean test stylesheet,
  not a pixel-perfect reproduction of your current styling.
- No changes to Firebase database rules are needed for this authentication-only test.
- Keep the original Supabase site and data intact until the later migration stages.
