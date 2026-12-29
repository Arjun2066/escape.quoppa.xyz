# Contributing

There are two ways to help: add a room, or improve the studio itself.

## Add a room

You don't need to write any code. Pick whichever way suits you:

| Way | You need | Good for |
| --- | --- | --- |
| [The editor](#build-it-yourself-in-the-editor) | A browser | Your own art and full control |
| [AI Room Builder Mode](#ai-room-builder-mode-claude-code) | [Claude Code](https://claude.com/claude-code) in a terminal | Going from one sentence to a tested room folder |
| [AI Level Architect](#ai-level-architect-in-the-browser) | A browser and any AI chat | Using AI without a command line |

### Build it yourself in the editor

1. Fork this repository, then run `npm install` and `npm run dev`.
2. Build your room in the editor and play it to the end.
3. In the **Room** tab, fill in the title, your name, a description and a cover image. These appear on the cartridge.
4. Choose **Export .zip** and unzip it into `public/levels/your-room-name/`. Use lowercase letters, numbers and hyphens. `level.json` must sit directly in that folder.
5. Add a `CREDITS.txt` to the same folder (see below).
6. Run `npm test`, then restart `npm run dev` and play your room from the shelf.
7. Open a pull request with only that folder in it.

### AI Room Builder Mode (Claude Code)

Describe a room in a sentence and Claude Code designs the puzzles, draws the art, writes `level.json` and `CREDITS.txt`, and runs the checks until they pass.

1. Fork and clone this repository, then run `npm install`.
2. Start Claude Code in the project folder:

   ```sh
   claude
   ```

3. Give it your idea:

   ```text
   /create-room a lighthouse where the lamp has gone out and the keeper left clues in the tide tables
   ```

4. Run `npm run dev` and play the room from the shelf, start to finish. The checks prove it can be won. Only you can tell whether it is any fun. Ask Claude to change anything you don't like, or open the room in the editor.
5. Read `CREDITS.txt` and check it is true. It must name the AI tool, and the art and sound rules below still apply. Your idea must be original too, so no characters or places from books, films or games.
6. Open a pull request with only the new folder in `public/levels/` in it.

The instructions Claude follows are in [`.claude/commands/create-room.md`](.claude/commands/create-room.md).

### AI Level Architect (in the browser)

This is the option without a command line. It works with any AI chat, and you do the copying and pasting.

1. On the home screen, open **AI Level Architect**, describe your room and choose **Copy AI level prompt + schema**.
2. Paste the prompt into any AI chat, then paste its reply back into the studio and choose **Build this room**. The studio explains any mistakes in the reply and draws placeholder art for missing images.
3. Play it, then replace the placeholders and adjust it in the editor.
4. Carry on from step 3 of [Build it yourself in the editor](#build-it-yourself-in-the-editor) to export and submit it.

Unlike `/create-room`, it doesn't write the folder or run the checks for you, so remember `CREDITS.txt` and `npm test`.

### Art and sound

Only submit files that are one of these:

- **Your own work.** By submitting it, you release it under [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Someone else's CC0 or public domain work.** Good sources are [Poly Haven](https://polyhaven.com), [Kenney](https://kenney.nl), [OpenGameArt](https://opengameart.org) (filter by CC0) and [Wikimedia Commons](https://commons.wikimedia.org) (check each file).

"Free to use", "royalty free" and "no copyright" are not the same as CC0. Files under CC BY, CC BY-SA, CC BY-NC or a stock site licence can't be accepted. Neither can art, music, characters or logos from existing games, films or books that are still in copyright.

The Pannimoonj room is a one-off exception, a parody explained in the [README](README.md#the-pannimoonj-room-is-an-exception). New rooms must be original.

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

Once your room is published it has its own link, `https://escape.quoppa.xyz/room/your-room-name/`. Its title, description and cover image are what people see when somebody shares it.

## Improve the studio

For anything larger than a small fix, open an issue first so we can agree on the approach. The [README](README.md) explains how the code is organised.

- No component may know about a particular room. If a room needs something new, add it to the schema so every room can use it.
- Run `npm test` and `npm run build` before you open the pull request.
- If you changed the interface, also run `npm run test:e2e`. It needs Google Chrome and a dev server on port 5199.

Code contributions are accepted under the [MIT licence](LICENSE).
