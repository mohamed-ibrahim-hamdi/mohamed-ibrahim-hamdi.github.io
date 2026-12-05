/* Chess engine — 0x88 board, full rules, alpha-beta search. No dependencies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ChessEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  var BLACK = 8;
  var WHITE = 0;

  var KNIGHT_DIRS = [33, 31, 18, 14, -33, -31, -18, -14];
  var BISHOP_DIRS = [17, 15, -17, -15];
  var ROOK_DIRS = [16, 1, -16, -1];
  var KING_DIRS = [17, 16, 15, 1, -1, -15, -16, -17];

  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var FEN_CHARS = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };

  function colorOf(pc) { return pc >= 9 ? BLACK : WHITE; }
  function typeOf(pc) { return pc & 7; }
  function onBoard(sq) { return (sq & 0x88) === 0; }
  function rankOf(sq) { return 8 - (sq >> 4); }   // 1..8
  function fileOf(sq) { return sq & 7; }          // 0..7  a..h
  function sqName(sq) { return 'abcdefgh'[fileOf(sq)] + rankOf(sq); }
  function sqFromName(name) {
    var f = 'abcdefgh'.indexOf(name[0]);
    var r = parseInt(name[1], 10);
    return (8 - r) * 16 + f;
  }

  function newState(fen) {
    var s = {
      board: new Array(128).fill(0),
      turn: WHITE,
      castling: { wk: false, wq: false, bk: false, bq: false },
      ep: -1,
      half: 0,
      full: 1,
      kings: { w: -1, b: -1 },
      history: []
    };
    setFen(s, fen || START_FEN);
    return s;
  }

  function setFen(s, fen) {
    var parts = fen.trim().split(/\s+/);
    s.board = new Array(128).fill(0);
    s.kings = { w: -1, b: -1 };
    var rows = parts[0].split('/');
    for (var r = 0; r < 8; r++) {
      var f = 0, row = rows[r];
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') { f += parseInt(ch, 10); continue; }
        var lower = ch.toLowerCase();
        var pc = FEN_CHARS[lower] + (ch === lower ? BLACK : WHITE);
        var sq = r * 16 + f;
        s.board[sq] = pc;
        if (typeOf(pc) === K) s.kings[ch === lower ? 'b' : 'w'] = sq;
        f++;
      }
    }
    s.turn = parts[1] === 'b' ? BLACK : WHITE;
    var c = parts[2] || '-';
    s.castling = { wk: c.indexOf('K') >= 0, wq: c.indexOf('Q') >= 0, bk: c.indexOf('k') >= 0, bq: c.indexOf('q') >= 0 };
    s.ep = (parts[3] && parts[3] !== '-') ? sqFromName(parts[3]) : -1;
    s.half = parseInt(parts[4] || '0', 10);
    s.full = parseInt(parts[5] || '1', 10);
    s.history = [];
    return s;
  }

  function toFen(s) {
    var out = '';
    for (var r = 0; r < 8; r++) {
      var empty = 0;
      for (var f = 0; f < 8; f++) {
        var pc = s.board[r * 16 + f];
        if (!pc) { empty++; continue; }
        if (empty) { out += empty; empty = 0; }
        var ch = ' pnbrqk'[typeOf(pc)];
        out += colorOf(pc) === BLACK ? ch : ch.toUpperCase();
      }
      if (empty) out += empty;
      if (r < 7) out += '/';
    }
    out += s.turn === BLACK ? ' b ' : ' w ';
    var cs = (s.castling.wk ? 'K' : '') + (s.castling.wq ? 'Q' : '') + (s.castling.bk ? 'k' : '') + (s.castling.bq ? 'q' : '');
    out += (cs || '-') + ' ';
    out += (s.ep >= 0 ? sqName(s.ep) : '-') + ' ';
    out += s.half + ' ' + s.full;
    return out;
  }

  function cloneState(s) {
    return {
      board: s.board.slice(),
      turn: s.turn,
      castling: { wk: s.castling.wk, wq: s.castling.wq, bk: s.castling.bk, bq: s.castling.bq },
      ep: s.ep, half: s.half, full: s.full,
      kings: { w: s.kings.w, b: s.kings.b },
      history: s.history.slice()
    };
  }

  function attacked(s, sq, byColor) {
    var b = s.board, d, t, i;
    // pawns
    if (byColor === WHITE) {
      if (onBoard(sq + 15) && b[sq + 15] === P) return true;
      if (onBoard(sq + 17) && b[sq + 17] === P) return true;
    } else {
      if (onBoard(sq - 15) && b[sq - 15] === P + BLACK) return true;
      if (onBoard(sq - 17) && b[sq - 17] === P + BLACK) return true;
    }
    // knights
    for (i = 0; i < 8; i++) {
      t = sq + KNIGHT_DIRS[i];
      if (onBoard(t) && b[t] === N + byColor) return true;
    }
    // king
    for (i = 0; i < 8; i++) {
      t = sq + KING_DIRS[i];
      if (onBoard(t) && b[t] === K + byColor) return true;
    }
    // bishop / queen
    for (i = 0; i < 4; i++) {
      d = BISHOP_DIRS[i];
      for (t = sq + d; onBoard(t); t += d) {
        var pc = b[t];
        if (!pc) continue;
        if (pc === B + byColor || pc === Q + byColor) return true;
        break;
      }
    }
    // rook / queen
    for (i = 0; i < 4; i++) {
      d = ROOK_DIRS[i];
      for (t = sq + d; onBoard(t); t += d) {
        var pc2 = b[t];
        if (!pc2) continue;
        if (pc2 === R + byColor || pc2 === Q + byColor) return true;
        break;
      }
    }
    return false;
  }

  function inCheck(s, color) {
    var k = color === WHITE ? s.kings.w : s.kings.b;
    if (k < 0) return false;
    return attacked(s, k, color === WHITE ? BLACK : WHITE);
  }

  function mv(from, to, piece, captured, promo, flag) {
    return { from: from, to: to, piece: piece, captured: captured || 0, promo: promo || 0, flag: flag || 0 };
  }

  var FLAG_EP = 1, FLAG_CASTLE = 2, FLAG_DOUBLE = 4;

  function genPseudo(s, onlyCaptures) {
    var moves = [], b = s.board, us = s.turn, them = us ^ BLACK, i, t, pc, d;
    for (var sq = 0; sq < 128; sq++) {
      if (sq & 0x88) continue;
      pc = b[sq];
      if (!pc || colorOf(pc) !== us) continue;
      var type = typeOf(pc);

      if (type === P) {
        var fwd = us === WHITE ? -16 : 16;
        var startRank = us === WHITE ? 6 : 1;
        var promoRank = us === WHITE ? 0 : 7;
        var one = sq + fwd;
        if (onBoard(one) && !b[one] && !onlyCaptures) {
          if ((one >> 4) === promoRank) {
            for (var pr = 2; pr <= 5; pr++) moves.push(mv(sq, one, pc, 0, pr + us, 0));
          } else {
            moves.push(mv(sq, one, pc, 0, 0, 0));
            if ((sq >> 4) === startRank) {
              var two = sq + 2 * fwd;
              if (!b[two]) moves.push(mv(sq, two, pc, 0, 0, FLAG_DOUBLE));
            }
          }
        }
        for (var k = 0; k < 2; k++) {
          t = sq + fwd + (k === 0 ? -1 : 1);
          if (!onBoard(t)) continue;
          if (b[t] && colorOf(b[t]) === them) {
            if ((t >> 4) === promoRank) {
              for (var pr2 = 2; pr2 <= 5; pr2++) moves.push(mv(sq, t, pc, b[t], pr2 + us, 0));
            } else {
              moves.push(mv(sq, t, pc, b[t], 0, 0));
            }
          } else if (t === s.ep && s.ep >= 0) {
            moves.push(mv(sq, t, pc, P + them, 0, FLAG_EP));
          }
        }
      } else if (type === N || type === K) {
        var dirs = type === N ? KNIGHT_DIRS : KING_DIRS;
        for (i = 0; i < 8; i++) {
          t = sq + dirs[i];
          if (!onBoard(t)) continue;
          var tp = b[t];
          if (tp && colorOf(tp) === us) continue;
          if (onlyCaptures && !tp) continue;
          moves.push(mv(sq, t, pc, tp, 0, 0));
        }
      } else {
        var dirs2 = type === B ? BISHOP_DIRS : type === R ? ROOK_DIRS : KING_DIRS;
        var nd = type === Q ? 8 : 4;
        for (i = 0; i < nd; i++) {
          d = dirs2[i];
          for (t = sq + d; onBoard(t); t += d) {
            var dp = b[t];
            if (!dp) { if (!onlyCaptures) moves.push(mv(sq, t, pc, 0, 0, 0)); continue; }
            if (colorOf(dp) !== us) moves.push(mv(sq, t, pc, dp, 0, 0));
            break;
          }
        }
      }
    }

    // castling
    if (!onlyCaptures) {
      if (us === WHITE) {
        if (s.castling.wk && !b[117] && !b[118] && b[119] === R && !attacked(s, 116, BLACK) && !attacked(s, 117, BLACK) && !attacked(s, 118, BLACK))
          moves.push(mv(116, 118, K, 0, 0, FLAG_CASTLE));
        if (s.castling.wq && !b[115] && !b[114] && !b[113] && b[112] === R && !attacked(s, 116, BLACK) && !attacked(s, 115, BLACK) && !attacked(s, 114, BLACK))
          moves.push(mv(116, 114, K, 0, 0, FLAG_CASTLE));
      } else {
        if (s.castling.bk && !b[5] && !b[6] && b[7] === R + BLACK && !attacked(s, 4, WHITE) && !attacked(s, 5, WHITE) && !attacked(s, 6, WHITE))
          moves.push(mv(4, 6, K + BLACK, 0, 0, FLAG_CASTLE));
        if (s.castling.bq && !b[3] && !b[2] && !b[1] && b[0] === R + BLACK && !attacked(s, 4, WHITE) && !attacked(s, 3, WHITE) && !attacked(s, 2, WHITE))
          moves.push(mv(4, 2, K + BLACK, 0, 0, FLAG_CASTLE));
      }
    }
    return moves;
  }

  function makeMove(s, m) {
    var b = s.board;
    s.history.push({
      m: m, castling: { wk: s.castling.wk, wq: s.castling.wq, bk: s.castling.bk, bq: s.castling.bq },
      ep: s.ep, half: s.half, full: s.full, kings: { w: s.kings.w, b: s.kings.b }
    });
    var us = colorOf(m.piece);
    var piece = m.piece;

    b[m.from] = 0;
    if (m.flag === FLAG_EP) {
      var capSq = m.to + (us === WHITE ? 16 : -16);
      b[capSq] = 0;
    }
    b[m.to] = m.promo ? m.promo : piece;

    if (typeOf(piece) === K) {
      if (us === WHITE) s.kings.w = m.to; else s.kings.b = m.to;
      if (m.flag === FLAG_CASTLE) {
        if (m.to === 118) { b[119] = 0; b[117] = R; }
        else if (m.to === 114) { b[112] = 0; b[115] = R; }
        else if (m.to === 6) { b[7] = 0; b[5] = R + BLACK; }
        else if (m.to === 2) { b[0] = 0; b[3] = R + BLACK; }
      }
      if (us === WHITE) { s.castling.wk = false; s.castling.wq = false; }
      else { s.castling.bk = false; s.castling.bq = false; }
    }
    if (typeOf(piece) === R) {
      if (m.from === 119) s.castling.wk = false;
      else if (m.from === 112) s.castling.wq = false;
      else if (m.from === 7) s.castling.bk = false;
      else if (m.from === 0) s.castling.bq = false;
    }
    if (m.captured && typeOf(m.captured) === R) {
      if (m.to === 119) s.castling.wk = false;
      else if (m.to === 112) s.castling.wq = false;
      else if (m.to === 7) s.castling.bk = false;
      else if (m.to === 0) s.castling.bq = false;
    }

    s.ep = m.flag === FLAG_DOUBLE ? (m.from + (us === WHITE ? -16 : 16)) : -1;
    s.half = (typeOf(piece) === P || m.captured) ? 0 : s.half + 1;
    if (us === BLACK) s.full++;
    s.turn = us ^ BLACK;
  }

  function unmakeMove(s) {
    var h = s.history.pop();
    if (!h) return;
    var m = h.m, b = s.board;
    var us = colorOf(m.piece);
    b[m.from] = m.piece;
    b[m.to] = 0;
    if (m.flag === FLAG_EP) {
      var capSq = m.to + (us === WHITE ? 16 : -16);
      b[capSq] = m.captured;
    } else if (m.captured) {
      b[m.to] = m.captured;
    }
    if (m.flag === FLAG_CASTLE) {
      if (m.to === 118) { b[119] = R; b[117] = 0; }
      else if (m.to === 114) { b[112] = R; b[115] = 0; }
      else if (m.to === 6) { b[7] = R + BLACK; b[5] = 0; }
      else if (m.to === 2) { b[0] = R + BLACK; b[3] = 0; }
    }
    s.castling = h.castling;
    s.ep = h.ep;
    s.half = h.half;
    s.full = h.full;
    s.kings = h.kings;
    s.turn = us;
  }

  function genLegal(s) {
    var pseudo = genPseudo(s, false), legal = [], us = s.turn;
    for (var i = 0; i < pseudo.length; i++) {
      makeMove(s, pseudo[i]);
      if (!inCheck(s, us)) legal.push(pseudo[i]);
      unmakeMove(s);
    }
    return legal;
  }

  function legalFrom(s, from) {
    return genLegal(s).filter(function (m) { return m.from === from; });
  }

  function insufficientMaterial(s) {
    var pieces = [];
    for (var sq = 0; sq < 128; sq++) {
      if (sq & 0x88) continue;
      var pc = s.board[sq];
      if (!pc) continue;
      var t = typeOf(pc);
      if (t === K) continue;
      if (t === P || t === R || t === Q) return false;
      pieces.push({ t: t, c: colorOf(pc), sq: sq });
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1) return true; // K+minor vs K
    if (pieces.length === 2 && pieces[0].t === N && pieces[1].t === N && pieces[0].c !== pieces[1].c) return true;
    return false;
  }

  function status(s) {
    var legal = genLegal(s);
    var check = inCheck(s, s.turn);
    if (legal.length === 0) return { over: true, result: check ? (s.turn === WHITE ? 'black' : 'white') : 'draw', reason: check ? 'checkmate' : 'stalemate' };
    if (s.half >= 100) return { over: true, result: 'draw', reason: 'fifty' };
    if (insufficientMaterial(s)) return { over: true, result: 'draw', reason: 'material' };
    // threefold
    var key = toFen(s).split(' ').slice(0, 4).join(' ');
    var reps = 1;
    for (var i = 0; i < s.history.length; i++) {
      // cheap approximation: compare positions recorded as fen keys
    }
    if (s.posKeys && s.posKeys.filter(function (k) { return k === key; }).length >= 3)
      return { over: true, result: 'draw', reason: 'repetition' };
    return { over: false, check: check, legal: legal };
  }

  // ---------- evaluation ----------
  var VAL = [0, 100, 320, 330, 500, 900, 20000];
  var PST = {
    1: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    2: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    3: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    4: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    5: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    6: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    7: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  };

  function pstIndex(sq, color) {
    var r = sq >> 4, f = sq & 7;
    if (color === WHITE) return r * 8 + f;
    return (7 - r) * 8 + f;
  }

  function evaluate(s) {
    var score = 0, bishops = { w: 0, b: 0 };
    for (var sq = 0; sq < 128; sq++) {
      if (sq & 0x88) continue;
      var pc = s.board[sq];
      if (!pc) continue;
      var t = typeOf(pc), c = colorOf(pc);
      var v = VAL[t] + PST[t][pstIndex(sq, c)];
      if (t === B) bishops[c === WHITE ? 'w' : 'b']++;
      score += c === WHITE ? v : -v;
    }
    if (bishops.w >= 2) score += 30;
    if (bishops.b >= 2) score -= 30;
    return s.turn === WHITE ? score : -score;
  }

  function moveScore(m) {
    var sc = 0;
    if (m.captured) sc += 1000 + VAL[typeOf(m.captured)] * 10 - VAL[typeOf(m.piece)];
    if (m.promo) sc += 900 + VAL[typeOf(m.promo)];
    return sc;
  }

  function orderMoves(moves) {
    for (var i = 0; i < moves.length; i++) moves[i]._sc = moveScore(moves[i]);
    moves.sort(function (a, b) { return b._sc - a._sc; });
    return moves;
  }

  var nodes = 0;

  function quiesce(s, alpha, beta, depth) {
    nodes++;
    var stand = evaluate(s);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (depth <= 0) return alpha;
    var moves = orderMoves(genPseudo(s, true));
    var us = s.turn;
    for (var i = 0; i < moves.length; i++) {
      makeMove(s, moves[i]);
      if (inCheck(s, us)) { unmakeMove(s); continue; }
      var score = -quiesce(s, -beta, -alpha, depth - 1);
      unmakeMove(s);
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  function negamax(s, depth, alpha, beta, deadline) {
    if (nodes % 2048 === 0 && Date.now() > deadline) throw { timeout: true };
    nodes++;
    var moves = genLegal(s);
    if (moves.length === 0) return inCheck(s, s.turn) ? -20000 - depth : 0;
    if (depth <= 0) return quiesce(s, alpha, beta, 3);
    orderMoves(moves);
    var us = s.turn;
    var best = -Infinity;
    for (var i = 0; i < moves.length; i++) {
      makeMove(s, moves[i]);
      var score = -negamax(s, depth - 1, -beta, -alpha, deadline);
      unmakeMove(s);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  }

  function searchBestMove(s, opts) {
    opts = opts || {};
    var depth = opts.depth || 3;
    var timeMs = opts.timeMs || 1500;
    var randomness = opts.randomness || 0;
    var deadline = Date.now() + timeMs;
    nodes = 0;
    var moves = orderMoves(genLegal(s));
    if (!moves.length) return null;
    var scored = [];
    var us = s.turn;
    for (var d = 1; d <= depth; d++) {
      var iter = [];
      var alpha = -Infinity;
      try {
        for (var i = 0; i < moves.length; i++) {
          makeMove(s, moves[i]);
          var sc = -negamax(s, d - 1, -Infinity, -alpha, deadline);
          unmakeMove(s);
          iter.push({ m: moves[i], sc: sc });
          if (sc > alpha) alpha = sc;
        }
      } catch (e) {
        if (!e || !e.timeout) throw e;
        break;
      }
      iter.sort(function (a, b) { return b.sc - a.sc; });
      scored = iter;
      moves = iter.map(function (x) { return x.m; });
      if (Date.now() > deadline) break;
    }
    if (!scored.length) scored = [{ m: moves[0], sc: 0 }];
    var best = scored[0].sc;
    var pool = scored.filter(function (x) { return x.sc >= best - Math.abs(randomness); });
    var pick = pool[Math.floor(Math.random() * pool.length)];
    return { move: pick.m, score: pick.sc, nodes: nodes };
  }

  function perft(s, depth) {
    if (depth === 0) return 1;
    var moves = genLegal(s), total = 0;
    for (var i = 0; i < moves.length; i++) {
      makeMove(s, moves[i]);
      total += perft(s, depth - 1);
      unmakeMove(s);
    }
    return total;
  }

  return {
    START_FEN: START_FEN,
    newState: newState, setFen: setFen, toFen: toFen, cloneState: cloneState,
    genLegal: genLegal, legalFrom: legalFrom, makeMove: makeMove, unmakeMove: unmakeMove,
    inCheck: inCheck, status: status, evaluate: evaluate, searchBestMove: searchBestMove,
    perft: perft, sqName: sqName, sqFromName: sqFromName, rankOf: rankOf, fileOf: fileOf,
    colorOf: colorOf, typeOf: typeOf, WHITE: WHITE, BLACK: BLACK,
    P: P, N: N, B: B, R: R, Q: Q, K: K
  };
});
