# Contributing

There are two ways to help: add a room, or improve the studio itself.

## Add a room

You don't need to write any code.

1. Fork this repository, then run `npm install` and `npm run dev`.
2. Build your room in the editor and play it to the end.
3. In the **Room** tab, fill in the title, your name, a description and a cover image. These appear on the cartridge.
4. Choose **Export .zip** and unzip it into `public/levels/your-room-name/`. Use lowercase letters, numbers and hyphens. `level.json` must sit directly in that folder.
5. Add a `CREDITS.txt` to the same folder (see below).
6. Run `npm test`, then restart `npm run dev` and play your room from the shelf.
7. Open a pull request with only that folder in it.

### Art and sound

Only submit files that are one of these:

- **Your own work.** By submitting it, you release it under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Someone else's CC0 or public domain work.** Good sources are [Poly Haven](https://polyhaven.com), [Kenney](https://kenney.nl), [OpenGameArt](https://opengameart.org) (filter by CC0) and [Wikimedia Commons](https://commons.wikimedia.org) (check each file).

"Free to use", "royalty free" and "no copyright" are not the same as CC0. Files under CC BY, CC BY-SA, CC BY-NC or a stock site licence can't be accepted. Neither can art, music, characters or logos from existing games, films or books that are still in copyright.

If you used an AI tool for art or sound, say so in `CREDITS.txt` and name the tool. Its terms must allow you to release the result under CC0.

`CREDITS.txt` lists where every image and sound came from:

```text
The Signal Box, by Your Name

My own work, released under CC0:
  assets/images/signal-box.webp
  assets/images/lamp-key.webp

Third-party, CC0:
  assets/audio/rain.mp3
  https://opengameart.org/content/amb-rain-loop-1
```

### What the checks look for

`npm test` checks every room, and it runs again on your pull request:

- `level.json` is valid and every file it uses is in the folder.
- The room can be won, and the player can never get stuck.
- There is a `CREDITS.txt`.
- The folder is under 30 MB and holds only images, audio, `level.json` and `CREDITS.txt`.
- SVG files contain no scripts.

A maintainer then plays the room. Expect feedback on whether the clues are fair, the hints help and the hotspots are easy to find. Keep it suitable for a general audience.

## Improve the studio

For anything larger than a small fix, open an issue first so we can agree on the approach. The [README](README.md) explains how the code is organised.

- No component may know about a particular room. If a room needs something new, add it to the schema so every room can use it.
- Run `npm test` and `npm run build` before you open the pull request.
- If you changed the interface, also run `npm run test:e2e`. It needs Google Chrome and a dev server on port 5199.

Code contributions are accepted under the [MIT licence](LICENSE).
