# Sonya's living room

A 3D room to decorate together. It runs in any browser, on iPhone, Android and computers.

## 1. Set up Firebase (shared saving)
Do this at https://console.firebase.google.com
1. **Create a project** just for this page.
2. **Build > Firestore Database > Create database.** Choose production mode.
3. In Firestore, open the **Rules** tab, replace everything with the contents of `firestore.rules`, and choose **Publish**.
   If this project already runs something else, do not replace its rules. Add only the `match /livingRoom/...` block inside them.
4. **Build > Authentication > Get started > Email/Password > Enable.**
5. In Authentication, open **Users > Add user**. The email must be exactly `decorator@example.com`.
   The password you choose is the **editing passcode**. Make it long enough that nobody would guess it.
6. **Project settings (gear) > Your apps > Web (`</>`)**, register the app, and copy the `const firebaseConfig = { ... };` block.
7. Paste it into `firebase-config.js` in place of the block there. Keep the last line of that file.

The settings block is public by design. The passcode is not: never put it in these files.

## 2. Put it online with GitHub Pages
1. Make a repository on github.com. On a free account it must be **public** for Pages to work.
2. **Add file > Upload files**, drop in every file from this folder, and commit.
3. **Settings > Pages**: branch `main`, folder `/ (root)`, **Save**. After a few minutes the page is at
   `https://YOUR-NAME.github.io/REPOSITORY-NAME/`.

The first person to enter the passcode copies the starting designs from `designs.json` into Firebase.

## How it works
- Anyone with the link can look. Changing anything needs the editing passcode, once per tab. It is not kept after the tab closes.
- Amazon finds are one list for everybody. Each person switches them on and places them in their own room.
- Changes show up on other open screens by themselves.
- To change the passcode: Firebase > Authentication > Users. Delete the user and add it again.
- **Download designs** in the Room tab saves a backup.
