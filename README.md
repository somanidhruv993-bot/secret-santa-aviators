# Secret Santa For Aviators

A mobile-friendly Secret Santa site: animated Christmas aircraft intro, name dropdown,
and a private reveal showing your recipient's 3D Santa character.

## Why this is NOT on GitHub Pages

GitHub Pages only serves public files. Anything the browser can download, every friend can
read, so a draw stored there would not be private. This project keeps the draw on a tiny
server function instead. **Netlify** hosts both the site and that function for free.

How the privacy works:
- The draw is never written to any file. It is calculated on the server from one secret
  text (`SANTA_SECRET`) that only you know.
- The same secret always gives the same draw, so every device and every visitor sees the
  same result.
- The browser only ever receives ONE answer: the recipient for the name that was chosen.
- Even you will not see the full draw unless you choose to compute it.

## Deploy (about 10 minutes, free)

1. **Add the laugh sound.** Put a real recording at `assets/audio/santa-laugh.mp3`
   (see `assets/audio/README.txt`).
2. **Create a free account** at https://app.netlify.com (sign up with email or GitHub).
3. **Deploy the folder.** Easiest way:
   - Put this project in a GitHub repository (upload all files, keeping the folders).
   - In Netlify: **Add new site -> Import an existing project -> GitHub** -> pick the repo.
   - Leave the build settings as they are (`netlify.toml` already has them) -> **Deploy**.
   - (Drag-and-drop of the ZIP does not run server functions, so use the GitHub route.)
4. **Set your secret.** In Netlify: **Site configuration -> Environment variables ->
   Add a variable**
   - Key: `SANTA_SECRET`
   - Value: any long random text, e.g. `purple-otter-hangar-7391-xk2m-sleigh`
   - Do not share it and do not reuse a guessable phrase. Anyone who knows it can compute the draw.
5. **Redeploy.** **Deploys -> Trigger deploy -> Deploy site.** (Needed once so the function sees the secret.)
6. **Share the link** Netlify gives you (e.g. `https://your-site.netlify.app`). You can rename it under
   **Site configuration -> Change site name**.

Important: do not change `SANTA_SECRET` after people have started revealing, or the draw changes.

## Try it on your computer first

Requires Node.js 18+.

    SANTA_SECRET="some-long-test-text" node dev-server.js
    # open http://localhost:8080

Run the rule checks (prints PASS/FAIL only, never the assignments):

    node test/verify-draw.js

## Known limitation (be aware)

There is no password. Anyone who knows the link can pick any name from the dropdown, so a friend
could pick someone else's name and see that person's recipient. That is inherent to a
"choose your name" design. For a friendly group it is usually fine; ask everyone to only press
their own name. If you want it stricter, ask for a per-person PIN to be added.

## Files

    index.html                       the page
    css/style.css                    styling and animation
    js/app.js                        intro, dropdown, reveal, snow, audio
    netlify/functions/reveal.js      private draw (server side)
    netlify.toml                     hosting config
    assets/characters/*.webp         13 optimized Santa characters (~77 KB each)
    assets/audio/santa-laugh.mp3     <-- you add this
    dev-server.js, test/             local preview and checks
