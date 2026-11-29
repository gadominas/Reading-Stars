// Reading Stars' intro video (repo-site › VIDEO.md › 1b): the real script in the Scriptable emulator with the
// scenario's invented players. Ema plays two rounds: she reads the word, taps the pictures until the right one
// (a wrong tap costs a token, a first-try answer earns one), then the all-time leaderboard. Rounds are seeded.
'use strict';
const word = '(document.getElementById("word") || {}).textContent || ""';
async function round(h) {
  const w = await h.page.evaluate(word);
  await h.wait(1800);   // time to read it
  const n = await h.page.evaluate(() => document.querySelectorAll('.pic').length);
  for (let i = 0; i < n; i++) {
    await h.tap(`.pic[data-i="${i}"]`, 0); await h.wait(2000);
    if ((await h.page.evaluate(word)) !== w) break;   // the right one: a new round started
  }
}
module.exports = {
  emulator: true,
  caption: 'Ema reads the word and taps the picture: two rounds, a token won, then the leaderboard, sped up.',
  shot: { id: 'video', seed: 23 },
  settle: 3400,
  run: async (h) => {
    await h.wait(2000);
    await h.tap('.kid[data-id="ema"]', 1200);
    await round(h);
    await round(h);
    await h.wait(1200);
    await h.tap('[data-action="home"]', 1400);
    await h.tap('[data-action="board"]', 0); await h.wait(3600);
  },
};
