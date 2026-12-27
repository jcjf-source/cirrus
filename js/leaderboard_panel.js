// The online board under the chosen Crown Run. Names come from other players,
// so rows are written as text, never as markup.
import { CROWNS, timeText } from './crown.js';
import { ranks, boardOf } from './leaderboard.js';

const SHORT = 10;

function row(s, i, mine) {
  const tr = document.createElement('tr');
  if (mine) tr.className = 'mine';
  const marks = [s.hits === 0 && 'No hits', s.flasks === 3 && 'No drinks'].filter(Boolean).join(' · ');
  for (const text of [i + 1, String(s.name), Number(s.tier), timeText(Number(s.ms)), marks]) {
    const td = document.createElement('td');
    td.textContent = text;
    tr.append(td);
  }
  return tr;
}

function statusOf(run) {
  if (run.state !== 'between' && run.state !== 'complete') return '';
  if (!run.ticket) return 'This run is not ranked. The leaderboard could not be reached when it began.';
  if (run.state === 'between') return '';
  if (ranks.refused?.run === run.ticket) return 'The leaderboard did not accept this run. ' + ranks.refused.why;
  if (!ranks.waiting(run)) return 'Your run is in. The board keeps your best.';
  return ranks.read().name ? 'Could not reach the leaderboard. This run will be sent when you next open Crown Runs.' :
    'Choose a name to post this run.';
}

export function leaderboardPanel() {
  const el = document.createElement('section');
  el.className = 'crown-ranks';
  el.innerHTML = `<h3></h3>
    <p class="crown-ranks-status" role="status"></p>
    <table hidden><thead><tr><th>#</th><th>Name</th><th>Tier</th><th>Time</th><th><span class="sr">Marks</span></th></tr></thead><tbody></tbody></table>
    <p class="crown-ranks-note"></p>
    <button type="button" class="quiet" hidden>Show top 100</button>
    <form><label for="crown-name">Your leaderboard name</label>
      <div><input id="crown-name" maxlength="20" autocomplete="nickname" spellcheck="false"><button>Save</button></div>
      <p>Finished runs post under this name for everyone to see. Leave it empty to stay off the board.</p></form>`;
  const $ = q => el.querySelector(q);
  const note = $('.crown-ranks-note'), more = $('button.quiet'), input = $('input');
  let plan, board, scores = [], all = false, turn = 0;
  input.value = ranks.read().name;

  function rows() {
    const { player } = ranks.read(), mine = s => !!player && s.player === player;
    $('tbody').replaceChildren(...scores.map((s, i) => all || i < SHORT || mine(s) ? row(s, i, mine(s)) : null).filter(Boolean));
    $('table').hidden = !scores.length;
    more.hidden = all || scores.length <= SHORT;
  }
  async function load(fresh) {
    const now = ++turn;
    scores = [];
    rows();
    note.textContent = 'Loading…';
    let text = '';
    try {
      const found = await ranks.top(board, fresh);
      if (now !== turn) return;
      scores = found;
      if (!found.length) text = 'No runs yet. Be the first.';
    } catch {
      if (now !== turn) return;
      text = 'The leaderboard is out of reach. Runs still count as personal records.';
    }
    rows();
    note.textContent = text;
  }
  // Send anything still waiting, then show a board that includes it.
  async function sync() {
    await ranks.flush();
    $('.crown-ranks-status').textContent = statusOf(plan);
    await load(true);
  }
  more.onclick = () => {
    all = true;
    rows();
  };
  $('form').onsubmit = async e => {
    e.preventDefault();
    const status = $('.crown-ranks-status');
    try {
      await ranks.rename(input.value);
      input.value = ranks.read().name;
      status.textContent = input.value ? 'Name saved.' : 'Your runs will no longer be posted.';
    } catch (e) {
      status.textContent = e.status || e.name !== 'Error' ? 'The name is saved here, but the leaderboard could not be reached.' : e.message;
      return;
    }
    if (statusOf(plan)) status.textContent = statusOf(plan);
    load(true);
  };
  return {
    el,
    show(next) {
      plan = next;
      const first = !board, changed = board !== boardOf(plan);
      board = boardOf(plan);
      $('h3').textContent = 'Leaderboard · ' + CROWNS[plan.key].name + ' · ' + (plan.relight ? 'Relight' : 'Carry');
      if (first) return void sync();
      $('.crown-ranks-status').textContent = statusOf(plan);
      if (!changed) return;
      all = false;
      load();
    },
  };
}
