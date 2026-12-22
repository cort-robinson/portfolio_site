# cort.dev

Cort Robinson’s portfolio. Open `public/index.html` in a browser. Static HTML, CSS, JavaScript and self-hosted assets require no build. Firebase Hosting serves `public/`.

## Checking a change

- At phone and desktop widths, use the keyboard to navigate to work, about, contact and back to the top. Check light and dark modes, including after reload.
- Open and download the résumé. Verify the one-page print layout and embedded links whenever the PDF changes.
- Check the project links. Keep employer and customer details private.
- With reduced motion on, the name stays still, the tape turns over at once and the shake button adds time without shaking.
- Flip the tape with the button and by dragging. Block WebGL and check that the photo appears and the button still switches sides.
- On a phone, shake it while the Narrio timer is on screen. iPhones ask for motion access first. The page needs HTTPS for this.

The pull request workflow creates a Firebase preview. A merge to `main` updates the live site. Analytics load only on the production domains.

## Mixtape

The three instrumental clips were synthesized for this page. Waveform heights correspond to the relative amplitude of each track. Test play, pause, seek, track changes and a blocked audio file. Audio starts only on request. Without JavaScript, the first track has native audio controls.

The letters of the name follow 12 frequency bands of the current track, bass first. The levels are worked out ahead of time so the player also works from disk. After adding or changing a track, run `node tools/levels.mjs` (needs ffmpeg) to rewrite `public/js/levels.js`.

## Side projects

The cassette is drawn by a shader in `public/js/tape.js`. Side A lists released projects and side B lists the rest. The demos in `public/js/demos.js` follow Narrio's `SleepTimer.kt` and Vybatron's `enqueue.js`, so update them if those rules change. Browsers without WebGL 2 show `cassette.webp` for side A and `side-b.webp`, a still of the drawn tape, for side B.
