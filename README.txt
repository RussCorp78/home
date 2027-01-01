OUR HOME FIREBASE - STAGE 2

INCLUDED
- index.html, script.js, style.css: updated Stage 1 test site
- fitness.js: Family Fitness and Paul's Journal, including month navigation
- firebase_rules.json: Firebase Realtime Database rules for all months

INSTALL (TEST REPOSITORY ONLY)
1. Keep your live Supabase website unchanged.
2. In your existing our-home-firebase-test repository, upload/replace:
   index.html, script.js, style.css, and upload NEW fitness.js.
3. Commit the changes. GitHub Pages should redeploy.
4. In Firebase > Realtime Database > Rules, back up your current rules.
5. Replace rules with firebase_rules.json contents and Publish.
   IMPORTANT: Do not upload firebase_rules.json to GitHub as a website file.
6. Reload the test website. Sign in as Paul, Jo or Miles.

TEST
- Family Fitness: Jan 2027 shows existing achievements. Jo can edit only Jo;
  Miles only Miles; Paul all three. Test saving on a blank date.
- Journal: only Paul's account sees the navigation. Jan 2027 loads any
  existing journal entries. Test save and refresh.
- Previous, Next and Today buttons work in both calendars.
- Existing Google Calendar should still load.

IMPORTANT
- Existing January records remain at calendar/2027/january and
  journal/2027/january, so there is no migration of those records.
- Current-month view is shown on initial login. Navigate back to January 2027
  to inspect January records if you are testing in a later month.
- Other Supabase sections are still disabled in this test copy.
- Firebase rules enforce permissions. Hiding the Journal button is not the
  security control; its database path is restricted to Paul's UID.
- Original site stylesheet was not provided, so this continues the Stage 1
  temporary stylesheet.
