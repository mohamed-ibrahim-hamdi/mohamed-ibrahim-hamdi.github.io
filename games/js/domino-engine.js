/* Domino engine — double-six draw game, 2 players, round scoring, AI. No dependencies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DominoEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_PIPS = 6;
  var HAND_SIZE = 7;

  function makeSet() {
    var tiles = [];
    for (var a = 0; a <= MAX_PIPS; a++)
      for (var b = a; b <= MAX_PIPS; b++)
        tiles.push({ a: a, b: b, id: a + '-' + b, pips: a + b, isDouble: a === b });
    return tiles;
  }

  function shuffle(arr, rnd) {
    rnd = rnd || Math.random;
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function newGame(opts) {
    opts = opts || {};
    var deck = shuffle(makeSet(), opts.rnd);
    var g = {
      hands: [deck.slice(0, HAND_SIZE), deck.slice(HAND_SIZE, HAND_SIZE * 2)],
      boneyard: deck.slice(HAND_SIZE * 2),
      chain: [],          // [{id,a,b,left,right}] left/right are the two values in chain order
      turn: 0,
      passes: 0,
      scores: [0, 0],
      target: opts.target || 100,
      round: 1,
      log: [],
      lastPlay: null,
      starter: 0,
      seed: opts.seed || 0
    };
    // The player holding the highest double starts; else highest tile.
    var bestDouble = -1, bestPips = -1, starter = 0;
    for (var p = 0; p < 2; p++) {
      for (var i = 0; i < g.hands[p].length; i++) {
        var t = g.hands[p][i];
        if (t.isDouble && t.a > bestDouble) { bestDouble = t.a; starter = p; }
      }
    }
    if (bestDouble < 0) {
      for (var p2 = 0; p2 < 2; p2++)
        for (var j = 0; j < g.hands[p2].length; j++)
          if (g.hands[p2][j].pips > bestPips) { bestPips = g.hands[p2][j].pips; starter = p2; }
    }
    g.starter = starter;
    g.turn = starter;
    return g;
  }

  function ends(g) {
    if (!g.chain.length) return null;
    return { left: g.chain[0].left, right: g.chain[g.chain.length - 1].right };
  }

  function findTile(g, player, id) {
    var h = g.hands[player];
    for (var i = 0; i < h.length; i++) if (h[i].id === id) return h[i];
    return null;
  }

  function legalMoves(g, player) {
    var e = ends(g);
    var hand = g.hands[player];
    var out = [];
    if (!e) {
      // opening: any tile
      for (var i = 0; i < hand.length; i++) out.push({ tile: hand[i], end: 'right' });
      return out;
    }
    for (var j = 0; j < hand.length; j++) {
      var t = hand[j];
      var canL = t.a === e.left || t.b === e.left;
      var canR = t.a === e.right || t.b === e.right;
      if (canL) out.push({ tile: t, end: 'left' });
      if (canR) out.push({ tile: t, end: 'right' });
    }
    return out;
  }

  function canPlay(g, player) { return legalMoves(g, player).length > 0; }

  function removeTile(g, player, id) {
    var h = g.hands[player];
    for (var i = 0; i < h.length; i++) if (h[i].id === id) { return h.splice(i, 1)[0]; }
    return null;
  }

  function play(g, player, id, end) {
    if (g.turn !== player) return { ok: false, error: 'turn' };
    var tile = findTile(g, player, id);
    if (!tile) return { ok: false, error: 'no-tile' };
    var e = ends(g);
    var entry;
    if (!e) {
      entry = { id: tile.id, a: tile.a, b: tile.b, left: tile.a, right: tile.b, isDouble: tile.isDouble };
      g.chain.push(entry);
    } else {
      var matchesL = tile.a === e.left || tile.b === e.left;
      var matchesR = tile.a === e.right || tile.b === e.right;
      if (end === 'left') {
        if (!matchesL) return { ok: false, error: 'mismatch' };
        var outerL = tile.a === e.left ? tile.b : tile.a;
        entry = { id: tile.id, a: tile.a, b: tile.b, left: outerL, right: e.left, isDouble: tile.isDouble };
        g.chain.unshift(entry);
      } else {
        if (!matchesR) return { ok: false, error: 'mismatch' };
        var outerR = tile.a === e.right ? tile.b : tile.a;
        entry = { id: tile.id, a: tile.a, b: tile.b, left: e.right, right: outerR, isDouble: tile.isDouble };
        g.chain.push(entry);
      }
    }
    removeTile(g, player, id);
    g.passes = 0;
    g.turn = player ^ 1;
    g.lastPlay = { player: player, entry: entry, end: g.chain.length === 1 ? 'first' : end };
    return { ok: true, entry: entry, domino: g.hands[player].length === 0 };
  }

  function draw(g, player) {
    if (g.turn !== player) return { ok: false, error: 'turn' };
    if (!g.boneyard.length) return { ok: false, error: 'empty' };
    var t = g.boneyard.shift();
    g.hands[player].push(t);
    return { ok: true, tile: t };
  }

  function pass(g, player) {
    if (g.turn !== player) return { ok: false, error: 'turn' };
    if (g.boneyard.length && canPlay(g, player)) return { ok: false, error: 'can-play' };
    g.passes++;
    g.turn = player ^ 1;
    return { ok: true };
  }

  function pipsInHand(g, player) {
    return g.hands[player].reduce(function (s, t) { return s + t.pips; }, 0);
  }

  function roundOver(g) {
    for (var p = 0; p < 2; p++) {
      if (g.hands[p].length === 0) {
        return { over: true, winner: p, blocked: false, points: pipsInHand(g, p ^ 1) };
      }
    }
    if (g.passes >= 2) {
      var p0 = pipsInHand(g, 0), p1 = pipsInHand(g, 1);
      if (p0 === p1) return { over: true, winner: -1, blocked: true, points: 0, tie: true };
      var w = p0 < p1 ? 0 : 1;
      return { over: true, winner: w, blocked: true, points: Math.abs(p0 - p1), hands: [p0, p1] };
    }
    return { over: false };
  }

  function scoreRound(g) {
    var r = roundOver(g);
    if (!r.over) return null;
    if (r.winner >= 0) g.scores[r.winner] += r.points;
    g.round++;
    return r;
  }

  function nextRound(g) {
    var starter = g.scores[0] >= g.scores[1] ? 0 : 1;
    var ng = newGame({ target: g.target, seed: (g.seed + 17) });
    ng.scores = g.scores.slice();
    ng.round = g.round;
    ng.starter = ng.turn = (g.round % 2 === 1) ? (g.starter ^ 1) : g.starter;
    ng.turn = ng.starter;
    return ng;
  }

  // ---------- AI ----------
  // Visible information only: own hand, the chain, and the count of unseen tiles.
  function unseenTiles(g, me) {
    // Tiles not in my hand and not on the chain.
    var all = makeSet();
    var known = {};
    g.hands[me].forEach(function (t) { known[t.id] = true; });
    g.chain.forEach(function (t) { known[t.id] = true; });
    return all.filter(function (t) { return !known[t.id]; });
  }

  function fitsEnd(t, v) { return t.a === v || t.b === v; }

  function aiChoose(g, me, difficulty) {
    var moves = legalMoves(g, me);
    if (!moves.length) return null;
    if (moves.length === 1) return moves[0];

    var level = difficulty || 1; // 1..10
    var unseen = unseenTiles(g, me);
    var e = ends(g);
    var handAfter = {};
    var best = null, bestScore = -Infinity;

    for (var i = 0; i < moves.length; i++) {
      var mv = moves[i];
      var tile = mv.tile;
      // resulting ends
      var newLeft = e ? (mv.end === 'left' ? (tile.a === e.left ? tile.b : tile.a) : e.left) : tile.a;
      var newRight = e ? (mv.end === 'right' ? (tile.a === e.right ? tile.b : tile.a) : e.right) : tile.b;
      var score = 0;

      // emptying the hand wins the round: always best
      if (g.hands[me].length === 1) score += 100000;

      // keep ends that I can follow up on
      var myRest = g.hands[me].filter(function (t) { return t.id !== tile.id; });
      var follow = 0;
      myRest.forEach(function (t) { if (fitsEnd(t, newLeft) || fitsEnd(t, newRight)) follow++; });
      score += follow * 6;

      // shed heavy tiles
      score += tile.pips * 1.2;

      // blocking: count how many unseen tiles could answer each end
      var answersL = 0, answersR = 0;
      unseen.forEach(function (t) { if (fitsEnd(t, newLeft)) answersL++; if (fitsEnd(t, newRight)) answersR++; });
      if (answersL === 0 && answersR === 0) score += 400;
      else {
        if (answersL === 0) score += 120;
        if (answersR === 0) score += 120;
      }
      // avoid opening a fresh value the opponent can use
      score -= (answersL + answersR) * 0.8;

      // doubles are hard to place later: play them while an end matches
      if (tile.isDouble) score += 8;

      // one-ply look at the opponent's reply
      if (level >= 5) {
        var worst = 0;
        var oppTiles = unseen.filter(function (t) { return true; });
        var oppCanL = oppTiles.filter(function (t) { return fitsEnd(t, newLeft); }).length;
        var oppCanR = oppTiles.filter(function (t) { return fitsEnd(t, newRight); }).length;
        var oppPlayable = oppCanL + oppCanR;
        score -= oppPlayable * (level >= 8 ? 1.6 : 0.9);
        if (oppCanL === 0 && oppCanR === 0) score += 150;
      }

      // deeper read: assume opponent dumps their heaviest playable tile
      if (level >= 7 && unseen.length) {
        var heavy = 0;
        unseen.forEach(function (t) {
          if (fitsEnd(t, newLeft) || fitsEnd(t, newRight)) heavy = Math.max(heavy, t.pips);
        });
        score -= heavy * 0.9;
      }

      score += Math.random() * (level >= 6 ? 2 : level >= 3 ? 6 : 20);

      if (score > bestScore) { bestScore = score; best = mv; }
    }

    // low levels sometimes pick a random legal move instead
    var blunder = level <= 1 ? 0.45 : level === 2 ? 0.3 : level === 3 ? 0.16 : level === 4 ? 0.07 : 0;
    if (Math.random() < blunder) return moves[Math.floor(Math.random() * moves.length)];
    return best;
  }

  return {
    makeSet: makeSet, newGame: newGame, legalMoves: legalMoves, canPlay: canPlay,
    play: play, draw: draw, pass: pass, ends: ends, roundOver: roundOver,
    scoreRound: scoreRound, nextRound: nextRound, pipsInHand: pipsInHand,
    aiChoose: aiChoose, findTile: findTile, HAND_SIZE: HAND_SIZE, MAX_PIPS: MAX_PIPS
  };
});
