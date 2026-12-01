# Nine Seconds Before the Deadline

An entry for the make.fun bounty [Nine seconds before the deadline](https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600): a short video about the final seconds before a contest closes — entries landing, the scoreboard settling, the moment it locks — posted on X as a native video and ending with make.fun's referral end card.

![make.fun bounty](https://make.fun/badge/post-x-nine-seconds-before-the-20261129-0600.svg)
![rank](https://make.fun/badge/post-x-nine-seconds-before-the-20261129-0600/Andia86/makefun-nine-seconds-20261129/rank.svg)
![reward](https://make.fun/badge/post-x-nine-seconds-before-the-20261129-0600/Andia86/makefun-nine-seconds-20261129/reward.svg)

## What is here

- `main.ts` — the graded program. It copies `POST.json` (the X post's address) into the output directory the harness names.
- `render.mjs` — the video maker. It renders a nine-second countdown over a live scoreboard with ffmpeg: entries tick in, the leaderboard shuffles and freezes, a LOCKED stamp lands at zero, and make.fun's referral end card (fetched from the press pack, used as-is) closes the video with the referral code typed into its field.
- `POST.json` — the address of the X post that carries the video.
- `video.mp4` — the rendered entry video (1920x1080, about 12 seconds: the nine-second countdown, the lock, and the 2.5-second end card).
- `assets/` — the press-pack end card and the fonts the render types with.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
node render.mjs   # rebuilds video.mp4 (needs ffmpeg)
```
