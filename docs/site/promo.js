// Reading Stars' one-minute promo film (app-blueprints repo-site PROMO.md): Daiva, the mum from the site's story,
// wants her four kids reading every day and earning their pocket money for it, without nagging them or keeping score.
// The app's part is the real Reading Stars.js in the Scriptable emulator with scenario.js's invented players, budgets
// and PIN, and video.js's seeded rounds.
//
//   node ../app-blueprints/repo-site/tools/promo.js .     → docs/media/promo.mp4, site/assets/media/promo.vtt, promo-poster.jpg
'use strict';
const fs = require('fs');
const path = require('path');
const video = require('./video');

const SCRIPT = path.join(__dirname, '..', '..', 'Reading Stars.js');
const PIN = '2468';   // scenario.js's invented parent PIN (it doesn't export it)

// word → picture (English), read from the script like scenario.js does, so a tap can find the right or a wrong picture
const PICS = (() => {
  const src = fs.readFileSync(SCRIPT, 'utf8'), map = {};
  const block = (name) => src.slice(src.indexOf('const ' + name + ' = '), src.indexOf('];', src.indexOf('const ' + name + ' = ')));
  const words = block('WORDS'), start = words.indexOf('\n    en: [');
  for (const m of words.slice(start, words.indexOf('],', start)).matchAll(/"([^"|]+)\|([^"|]+)"/g)) map[m[1].toLowerCase()] = m[2];
  for (const m of block('MORE_WORDS').matchAll(/"([^"|]+)\|([^"|]*)\|([^"|]*)\|([^"|]*)"/g)) if (m[2]) map[m[2].toLowerCase()] = m[1];
  return map;
})();
async function picture(h, right) {
  return h.page.evaluate(({ map, right }) => {
    const e = map[((document.getElementById('word') || {}).textContent || '').toLowerCase()];
    const pics = [...document.querySelectorAll('.pic')];
    return right ? pics.findIndex((b) => b.querySelector('.emo').textContent === e) : pics.findIndex((b) => b.querySelector('.emo').textContent !== e);
  }, { map: PICS, right });
}

module.exports = {
  voice: 'af_heart',
  say: [['\\bDaiva\\b', 'Dyva'], ['\\bEma\\b', 'Emma'], ['\\bJonas\\b', 'Yonas']],   // spelled for the voice; captions keep the real names
  tagline: ['Read.', 'Match.', 'Shine.'],
  shot: video.shot,
  settle: video.settle,
  site: {
    headline: 'Daiva\'s kids read for their pocket money',
    lead: 'She wants her four kids reading every day and earning their pocket money for it, without nagging them or keeping score. Watch Reading Stars make it a game and keep the score.',
    label: 'Ema reads a word and taps the right picture for a token, Jonas taps too fast and loses one, the leaderboard, then their mum Daiva opens the parent zone with her PIN and pays Ema out from the budget',
    note: 'Reading Stars\' real screens, recorded in the Scriptable emulator with invented players, money and PIN, and seeded rounds. The voice is synthetic. The app only keeps the numbers: it never moves real money. Not affiliated with Scriptable or Apple.',
  },
  intro: { question: 'Want your kids reading,<br>without the nagging?', vo: 'Want your kids reading more, without the nagging? Meet Reading Stars.', cue: 'Meet' },
  problem: {
    title: 'Meet Daiva.', line: 'Four kids, one shared iPad, and pocket money to earn.',
    vo: 'Daiva has four kids and one shared iPad. She wants them reading every day, and earning pocket money for it. That usually means nagging them to practise, and keeping score of who earned what. She\'d rather not.',
    props: [{ emoji: '📱', label: 'One shared iPad', cue: 'shared' }, { emoji: '📚', label: 'Reading every day', cue: 'reading' }, { emoji: '🪙', label: 'Pocket money', cue: 'pocket' }],
    chores: [{ icon: '📣', text: 'Nagging them to practise', cue: 'nagging' }, { icon: '🧮', text: 'Keeping score of who earned what', cue: 'keeping' }],
    strike: 'not',
  },
  chapters: [
    { id: 'read', kick: 'Read', title: 'Read.', line: 'Each kid taps their own card. Every picture starts with the word\'s first letter.', min: 5.5,
      vo: 'After school, Ema taps her card. Every picture starts with the same letter, so she has to read.',
      run: async (h) => {
        await h.wait(1400);
        await h.tap('.kid[data-id="ema"]', 0);
        await h.until(`!!document.getElementById('word')`);
      } },
    { id: 'match', kick: 'Match', title: 'Right on the first try.', line: 'Confetti, a cheer, and a coin into her wallet.', min: 6,
      vo: 'She reads it, taps the right picture, and a coin flies into her wallet: one token, five cents.',
      run: async (h) => {
        const i = await picture(h, true);
        await h.at(1500);
        await h.tap(`.pic[data-i="${i}"]`, 0);
      } },
    { id: 'wrong', kick: 'Read first', title: 'Tapping too fast costs a token.', line: 'Expert rounds: five pictures, all with the same first letter.', min: 6.5,
      vo: 'Jonas plays the expert words. He taps too fast, and it costs him a token. Reading first pays.',
      run: async (h) => {
        await h.tap('[data-action="home"]', 900);
        await h.tap('.kid[data-id="jonas"]', 0);
        await h.until(`!!document.getElementById('word')`);
        const i = await picture(h, false);
        await h.at(3000);
        await h.tap(`.pic[data-i="${i}"]`, 0);
      } },
    { id: 'board', kick: 'Shine', title: 'Shine.', line: 'An all-time leaderboard. Payouts never take stars away.', min: 5.5,
      vo: 'Every first-try word is a star on the all-time leaderboard.',
      run: async (h) => {
        await h.tap('[data-action="home"]', 900);
        await h.tap('[data-action="board"]', 0);
      } },
    { id: 'payout', kick: 'Pay out', title: 'Pocket money, earned.', line: 'Behind a PIN, from a budget only Daiva sees.', min: 9,
      vo: 'On Saturday, Daiva opens the parent zone with her PIN, and pays Ema out from the budget she set. The money changes hands at home.',
      run: async (h) => {
        await h.tap('[data-action="home"]', 700);
        await h.tap('[data-action="parents"]', 500);
        for (const d of PIN) await h.tap(`.key[data-v="${d}"]`, 120);
        await h.until(`!!document.querySelector('[data-action="payout"][data-id="ema"]')`);
        await h.wait(500);
        await h.page.evaluate(() => { const c = document.querySelector('[data-action="payout"][data-id="ema"]').closest('.pk'); window.scrollTo({ top: scrollY + c.getBoundingClientRect().top - 90, behavior: 'smooth' }); });
        await h.wait(1100);
        await h.tap('[data-action="payout"][data-id="ema"]', 0);
        await h.until(`!!document.querySelector('.modal [data-r="1"]')`);
        await h.at(h.hold - 2800);
        await h.tap('.modal [data-r="1"]', 0);
      } },
  ],
  outro: {
    vo: 'Reading Stars. Read, match, shine. Free and open source, for your iPhone and iPad.',
    facts: ['Free and open source · for iPhone and iPad, in the free Scriptable app', 'In English, Lithuanian and Spanish'],
    url: 'gadominas.github.io/Reading-Stars',
    fine: 'Invented players, money and PIN, with seeded rounds. Reading Stars only keeps the numbers: it never moves real money. Not affiliated with Scriptable or Apple.',
  },
};
