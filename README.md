[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/CCyhu/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/CCyhu/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Letterstorm

A word game for the make.fun bounty [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Letters rain from the sky into a seven-column well. Type letters — or click
tiles — to build a word from the letters in the well, then press Enter to
forge it. Forged words clear their tiles and score: letter values × word
length, plus a streak bonus for forging without a miss. Golden letters count
double. Every 5 words forged, the rain falls faster. If any column reaches
the top of the well, the storm wins.

The twist: there is no clock — the rain *is* the timer. Every word you forge
clears letters and buys time; every letter you ignore piles up.

## Play

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Open the page in desktop Chrome. No network, no build step, no install.

- **Type / click tiles** — build a word from the well
- **Enter** — forge the word
- **Backspace** — take a letter back · **Esc** — clear the forge · **P** — pause

The wordbook holds 7,112 common English words (3–8 letters). Screenshots in
`screenshots/` are deterministic renders of the game's own code
(`?shot=start|play|storm|end&seed=1`).
