import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Campaign } from '../js/campaign.js';
import { DropTable } from '../js/drop_table.js';
import { PATH_SETS, pathSet, pathSetsFor, setMatches, wornCount } from '../js/set_catalogue.js';
import { huntReward, huntSite, pieceKey } from '../js/set_hunts.js';
import { copyKey } from '../js/gear_family.js';
import { pickPath, PATHS } from '../js/paths.js';
import { gate, NODES, voyage } from '../js/atlas.js';
import { lootRoute, pinProgress, piecePool } from '../js/loot_pin.js';
import { huntList, pinnedLoot } from '../js/hunts.js';
import { BAG_SIZE, makeItem, missingSetPieces, REALM_SETS, selectClass, SETS } from '../js/data.js';
import { decode, fresh, newAccount } from '../js/saves.js';
import { practiceCrew, practiceKit } from '../js/practice.js';
import { trialOf } from '../js/trials.js';
import { readWanted, wantedTemplate } from '../js/wanted.js';
import { BOSSES } from '../js/bosses.js';

afterEach(() => selectClass());
const owned = h => [...Object.values(h.gear), ...h.bag, ...h.parcel];
class Hunt extends Campaign(DropTable(class {})) {
  p = { dead:false };
  ui = { toast() {} };
  after() {}
  save() { this.saved = JSON.stringify(this.account); }
  take(it) { this.s.bag.push(it); }
  constructor(set, full = false) {
    super();
    this.account = newAccount({ job:set.job });
    this.s = this.account.heroes[0];
    selectClass(this.s);
    if (full) while (this.s.bag.length < BAG_SIZE) this.s.bag.push(makeItem(1,0,'sword'));
    this.s.lootPin='path/'+set.id;
  }
  clear(node, relight=false) {
    assert.equal(gate(this.conquest,node),'');
    const v = voyage(this.conquest,this.s,node,0,relight,1);
    Object.assign(this.s, v, { finished:false, first:false });
    this.onClear();
    const total=owned(this.s).length;
    this.onClear();
    assert.equal(owned(this.s).length,total,'clears pay only once');
    this.account=decode(this.saved);
    this.s=this.account.heroes[0];
  }
}

test('The catalogue contains two distinct sets per path with 72 addressable pieces and complementary slots', () => {
  const names = new Set(), ids = new Set(), keys = new Set();
  for (const [job, paths] of Object.entries(PATHS)) {
    const hero = fresh(job);
    selectClass(hero);
    assert.equal(REALM_SETS.length,4);
    assert.equal(SETS.length,10);
    for (const path of Object.keys(paths)) {
      pickPath(hero,path);
      const pair = pathSetsFor(hero).filter(s=>setMatches(s,hero));
      assert.deepEqual(pair.map(s=>s.variant),['signature','alternate']);
      assert.equal(new Set(pair.flatMap(s=>s.pieces.map(p=>p.slot))).size,7);
      for (const s of pair) {
        ids.add(s.id);
        assert.ok(!BOSSES[s.id]);
        assert.equal(new Set(s.pieces.map(p=>p.slot)).size,4);
        assert.deepEqual(s.rows.map(r=>r.n),[2,3,4]);
        for (const piece of s.pieces) {
          const it = makeItem(35,2,null,null,piece);
          assert.equal(it.name,piece.name);
          assert.equal(copyKey(it),pieceKey(piece));
          names.add(it.name);
          keys.add(copyKey(it));
        }
      }
    }
  }
  assert.equal(ids.size,18);
  assert.equal(keys.size,72);
  assert.equal(names.size,72);
});

for (const set of PATH_SETS) test(set.name+' · automatic hunt, real clears, repeat rolls and storage across reloads', () => {
  const full=set.variant==='alternate', g=new Hunt(set,full);
  const visited=new Set();
  while (g.s.lootPin) {
    const s=g.s;
    const pin = lootRoute(g.conquest,s.lootPin,s);
    assert.ok(pin);
    const step = pin.next, target=pin.source;
    const row=pinProgress(s,pin);
    assert.ok(pinnedLoot(g,pin).includes(set.name));
    assert.ok(huntList(g,{ kind:'set',set:set.id }).includes(row.item.name));
    assert.ok(!visited.has(step.id),'pin route cannot loop');
    visited.add(step.id);
    assert.equal(huntReward(s,target).name,row.item.name);
    assert.equal(huntReward(s,NODES['shelf.secret']),undefined);
    g.clear(step,visited.size%2===0);
  }
  assert.equal(missingSetPieces(g.s,set).length,0);
  assert.equal(owned(g.s).filter(it=>it.set===set.id).length,4);
  assert.equal((full?g.s.parcel:g.s.bag).filter(it=>it.set===set.id).length,4);
  for (const p of set.pieces) {
    assert.equal(huntSite(set,p,'orchards').key,huntSite(set,p,'shelf').key);
    const key=pieceKey(p);
    g.s.lootPin='piece/'+key;
    const pin=lootRoute(g.conquest,g.s.lootPin,g.s);
    assert.equal(pin.kind,'path');
    assert.equal(pin.source,pin.next);
    assert.deepEqual(piecePool(g.s,key),{count:1,eligible:true});
    g.clear(pin.next,true);
    assert.equal(g.s.lootPin,pin.key);
    assert.equal(owned(g.s).filter(it=>copyKey(it)===key).length,2);
    assert.equal(pinProgress(g.s,pin).status,'2 owned');
  }
});

test('Loot bands preserve realm sets, cover every slot for every path and never spill into another path', t => {
  let roll=.5;
  t.mock.method(Math,'random',()=>roll);
  for (const set of PATH_SETS) {
    const g = new Hunt(set);
    pickPath(g.s,set.path);
    for (const slot of ['helm','ring','sword','boots','gloves','amulet','chest']) {
      g.s.dry.m=0;
      roll=.1799;
      const original=g.make(2,slot);
      assert.equal(original.slot,slot);
      assert.ok(!pathSet(original.set));
      roll=.18;
      const next=g.make(2,slot);
      assert.equal(next.slot,slot);
      assert.equal(pathSet(next.set).path,set.path);
      roll=.24;
      assert.ok(!g.make(2,slot).set);
    }
  }
});

test('Wrong-class forged gear is rejected, foreign preferences and pins are pruned, same-class sets can be collected off-path', () => {
  const a=newAccount(), blade=a.heroes[0], bow=fresh('huntsman'), bell=fresh('penitent');
  a.heroes.push(bow,bell);
  for (const hero of a.heroes) {
    selectClass(hero);
    const s=pathSetsFor(hero).at(-1);
    const it=makeItem(35,2,null,null,s.pieces[0]);
    hero.parcel.push(it);
    hero.lootPin='piece/'+copyKey(it);
    hero.wanted=wantedTemplate(it);
    assert.ok(!setMatches(s,hero));
    assert.ok(readWanted(hero.wanted,hero));
  }
  const round = () => decode(JSON.stringify(a));
  for (const active of [bell,blade,bow]) {
    selectClass(active);
    assert.deepEqual(round(),a);
  }
  const own=blade.wanted;
  blade.wanted={ ...bow.wanted, also:[own] };
  blade.lootPin=bow.lootPin;
  assert.equal(lootRoute(a.chart,blade.lootPin,blade),null);
  assert.deepEqual(round().heroes[0].wanted,own);
  assert.ok(!round().heroes[0].lootPin);
  const fake={...bow.parcel[0]};
  blade.bag.push(fake);
  assert.throws(round);
  Object.assign(fake,blade.parcel[0],{base:99});
  assert.throws(round);
});

test('All 18 practice links lend exactly one complete suit, never consume a real copy and never hoard unchanged loan gear', () => {
  for (const set of PATH_SETS) {
    const p=practiceCrew(set.id,new URLSearchParams('target=rounds&level=40'));
    const hero=p.account.heroes[0];
    const ownedPiece=makeItem(30,2,null,null,set.pieces[0]);
    hero.gear[ownedPiece.slot]=ownedPiece;
    assert.equal(p.kit,set.id);
    assert.equal(trialOf(p.kit).set,set.id);
    for (let i=0;i<8;i++) practiceKit(hero,p.kit,p);
    assert.equal(wornCount(hero.gear,set),4);
    assert.ok(setMatches(set,hero));
    assert.ok(hero.bag.includes(ownedPiece));
    assert.equal(hero.bag.length,1);
  }
});
