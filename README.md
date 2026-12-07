# Murmur

Murmur is a daily chain-reaction puzzle for Reddit. Everyone gets the same 7×7 room each UTC day. Pick where to start a whisper and see how many people hear it.

## How to play
1. Open a Murmur post and tap **Play today’s room**.
2. Tap a tile to start a whisper. Adjacent listeners hear it when their arrows point back toward the speaker. Each new listener passes it on. Diagonals do not count.
3. You get one tap Monday, two Tuesday through Friday, and three on weekends. On weekends, a ✦ chorus hears from any side and tells all its neighbors.
4. Use **Undo** before locking in your taps, then select **Finish round**. Compare your score with the room’s par, inspect the first-tap heatmap and score distribution once people have played, and copy your result to share in the Reddit comments.

The room resets at midnight UTC. Par is the best possible reach for that day’s tap budget, calculated from the generated board. A signed-in player can save one result per day. Play history, score distribution and the heatmap are scoped to the subreddit.

## Local build and verification

Requires Node.js 24 and npm. Run `npm ci`, `npm run test:types`, `npm run test:unit`, and `npm run build`. To play locally without Reddit, serve `dist/client` with a static HTTP server and open `/game.html?preview=1`. Preview mode does not save to Reddit or simulate a real community.

## Private Reddit playtest

Use the official Devvit CLI and a Reddit account authorized to develop apps. From this directory, run `npx devvit login`, then `npx devvit playtest` or `npx devvit playtest r/YOUR_TEST_SUBREDDIT`. Choose a small public subreddit you moderate. If no post appears on install, use the subreddit moderator menu item **Post today’s Murmur**. Complete a round in the post and verify judge access before collecting the actual app listing, test subreddit and game-post URLs. Keep the app private; a playtest does not require public app publication. Use `npx devvit upload` if a separate private upload is needed.

This package is a fresh implementation of the original Murmur brief, not an export of the original Cursor project. It uses Reddit’s Devvit React starter (see LICENSE).


## Live playtest

The deployed Devvit app uses the slug `murmur-whispers`. The checked-in configuration comes from the pre-deployment source archive.

- [Play Murmur on Reddit](https://www.reddit.com/r/murmur_whispers_dev/)
- [Watch the demo](https://youtu.be/W2bIbRZMvDk)
