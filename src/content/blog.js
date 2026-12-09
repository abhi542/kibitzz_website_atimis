// Content for the /blog section. Each post is rendered by
// src/pages/BlogPost.js and prerendered by scripts/prerender.js.
// Add a post by adding an entry below with its own `published` date (YYYY-MM-DD).
// Set `updated` only when you materially revise a post.
//
// Body items: a string is a paragraph; an array is a bullet list;
// { ol: [...] } is a numbered list; { code: "..." } is a code block;
// { image, alt, caption } is a figure.
// Inside any text, [[word]] renders as a teal bold brand highlight.

import cleanHandwriting from '../assets/clean-handwriting.jpeg';
import messyHandwriting from '../assets/messy-handwriting.jpeg';
import differentPenColor from '../assets/different-pen-color.jpeg';
import differentScoresheet from '../assets/different-scoresheet-style.jpg';
import appPreview from '../assets/app-preview.webp';
import blogWriteScoresheet from '../assets/blog-write-scoresheet.jpg';
import blogGameAnalysis from '../assets/blog-game-analysis.jpg';
import blogBlundersExplained from '../assets/blog-blunders-explained.jpg';
import blogWccGame1Cover from '../assets/blog-wcc-game1-cover.jpg';
import blogWccGame2Cover from '../assets/blog-wcc-game2-cover.jpg';
import blogWccGame3Cover from '../assets/blog-wcc-game3-cover.jpg';
import blogWccGame4Cover from '../assets/blog-wcc-game4-cover.jpg';
import blogWccGame5Cover from '../assets/blog-wcc-game5-cover.jpg';
import blogWccGame6Cover from '../assets/blog-wcc-game6-cover.jpg';
import blogWccGame7Cover from '../assets/blog-wcc-game7-cover.jpg';
import blogWccGame8Cover from '../assets/blog-wcc-game8-cover.jpg';
import blogWccGame9Cover from '../assets/blog-wcc-game9-cover.jpg';
import blogWccGame10Cover from '../assets/blog-wcc-game10-cover.jpg';
import blogWccGame11Cover from '../assets/blog-wcc-game11-cover.jpg';
import blogWccFormatCover from '../assets/blog-wcc-format-cover.jpg';
import wccGame1KibitzzApp from '../assets/wcc-game1-kibitzz-app.jpg';
import wccGame1KibitzzReview from '../assets/wcc-game1-kibitzz-review.jpg';
import wccGame2KibitzzApp from '../assets/wcc-game2-kibitzz-app.jpg';
import wccGame2KibitzzReview from '../assets/wcc-game2-kibitzz-review.jpg';
import wccGame3KibitzzApp from '../assets/wcc-game3-kibitzz-app.jpg';
import wccGame3KibitzzReview from '../assets/wcc-game3-kibitzz-review.jpg';
import wccGame4KibitzzApp from '../assets/wcc-game4-kibitzz-app.jpg';
import wccGame4KibitzzReview from '../assets/wcc-game4-kibitzz-review.jpg';
import wccGame5KibitzzApp from '../assets/wcc-game5-kibitzz-app.jpg';
import wccGame5KibitzzReview from '../assets/wcc-game5-kibitzz-review.jpg';
import wccGame6KibitzzApp from '../assets/wcc-game6-kibitzz-app.jpg';
import wccGame6KibitzzReview from '../assets/wcc-game6-kibitzz-review.jpg';
import wccGame7KibitzzApp from '../assets/wcc-game7-kibitzz-app.jpg';
import wccGame7KibitzzReview from '../assets/wcc-game7-kibitzz-review.jpg';
import wccGame8KibitzzApp from '../assets/wcc-game8-kibitzz-app.jpg';
import wccGame8KibitzzReview from '../assets/wcc-game8-kibitzz-review.jpg';
import wccGame9KibitzzApp from '../assets/wcc-game9-kibitzz-app.jpg';
import wccGame9KibitzzReview from '../assets/wcc-game9-kibitzz-review.jpg';
import wccGame10KibitzzApp from '../assets/wcc-game10-kibitzz-app.jpg';
import wccGame10KibitzzReview from '../assets/wcc-game10-kibitzz-review.jpg';
import wccGame11KibitzzApp from '../assets/wcc-game11-kibitzz-app.jpg';
import wccGame11KibitzzReview from '../assets/wcc-game11-kibitzz-review.jpg';
import playerGukesh from '../assets/player-gukesh.jpg';
import playerSindarov from '../assets/player-sindarov.jpg';

const posts = [
  {
    slug: 'world-chess-championship-2026-game-11-sindarov-gukesh',
    published: '2026-12-07',
    category: 'World Chess Championship',
    summaryLabel: 'Game 11 snapshot',
    image: blogWccGame11Cover,
    imageAlt: 'Javokhir Sindarov vs D. Gukesh — World Chess Championship 2026 Game 11 cover',
    title: 'World Chess Championship 2026, Game 11: Gukesh strikes back with Black to cut lead to 6–5',
    metaTitle: 'World Chess Championship 2026 Game 11: Gukesh Beats Sindarov (5–6) — Kibitzz',
    description:
      'Full breakdown of Game 11 of the 2026 FIDE World Chess Championship in Geneva: Gukesh plays 11...g5 with Black, outlasts Sindarov after a missed draw at move 42 (42. Qe6), and wins a 68-move rook endgame to trail 6–5.',
    blurb: 'Gukesh goes all-in with 11...g5 as Black, absorbs Sindarov’s middlegame pawn sacrifice, and converts a 68-move rook endgame to hand Sindarov his first loss (5–6).',
    answer:
      'In Game 11 of the 2026 World Chess Championship in Geneva, defending champion D. Gukesh (Black) scored his first victory of the match, defeating challenger Javokhir Sindarov in 68 moves. After Gukesh signaled aggressive intent with 11...g5, Sindarov sacrificed a pawn with 33. d5 and missed a drawing perpetual check at move 42 (42. Qe6 instead of 42. Qxb7). Gukesh converted the resulting rook endgame cleanly after 54. Rc4 Rd5, cutting Sindarov’s lead to 6–5 with three games left—two of them with Gukesh playing White.',
    sections: [
      {
        h: 'The strategy: Gukesh goes all-in with 11...g5',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 11 · Geneva',
              result: '0–1 (Match: 6–5)',
              white: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
              black: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
            },
          },
          'Trailing 4–6 with just four games left, [[D. Gukesh]] needed a win—and he wasn\'t waiting for his White games. Facing [[Javokhir Sindarov]]\'s `1. Nf3` (the same opening White used to win Game 5), Gukesh steered away on move 3 with `3...c6` and signaled his intent on move 11 with [[11...g5]], grabbing space on the kingside while keeping his king flexible.',
          'The battle stayed tense through a long maneuvering phase until `32. d4 bxc5`, where Sindarov spent just 15 seconds before playing `33. d5`, sacrificing a pawn for counterplay. Gukesh accepted cleanly (`33...cxd5 34. exd5 Bd7`) and neutralized White\'s activity.',
          {
            board: {
              fen: 'r2qkb1r/pp1n1p2/2p1b2p/4p1p1/4P3/1P3NP1/P1P2PBP/R1B1QRK1 w kq - 0 12',
              from: 'g7',
              to: 'g5',
              caption: 'After 11...g5: Playing Black and trailing by two points, Gukesh commits to an aggressive kingside expansion.',
            },
          },
        ],
      },
      {
        h: 'Move 42 turning point & rook endgame conversion',
        body: [
          'The critical moment arrived at move 41 after `41...Qb7`. Sindarov could have bailed out with `42. Qe6`, using `42...Qb1+ 43. Kf2 Rb7 44. d7 Rb2+ 45. Kg3 Qg1+ 46. Kf3 Qd1+` to force a draw by perpetual check—an idea Gukesh spotted during the game. Instead, Sindarov traded queens with `42. Qxb7 Rxb7`, relieving the pressure on Gukesh and entering a rook endgame.',
          'Gukesh pressed relentlessly on both the board and the clock. After `53...Kd7`, Sindarov played `54. Rc4`, allowing `54...Rd5 55. Rxe4 Rxa5`, which gave Black a decisive passed a-pawn. Once the pawn marched to `a3`, Sindarov resigned after `68. Ra5 Kf4`. "I feel good to finally break him," Gukesh said afterward—his first classical win over Sindarov, narrowing the match to [[6–5]] with two White games still ahead in the final three rounds.',
          {
            board: {
              fen: '8/pq1r2k1/3P1p2/P2Qp1p1/2p3P1/4P3/7R/6K1 w - - 2 42',
              from: 'c8',
              to: 'b7',
              spot: true,
              caption: 'After 41...Qb7: Sindarov played 42. Qxb7 instead of 42. Qe6, missing a drawing perpetual check and walking into a lost rook endgame.',
            },
          },
        ],
      },
      {
        h: 'Full Game 11 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 11 looks inside the [[Kibitzz]] app—showing the Board Analysis at move `66...Kf3` (`-3.5` evaluation) alongside the Coach\'s Review & Move Statistics (`40` Best moves for Sindarov vs `42` Best moves for Gukesh, zero mistakes or misses):',
          {
            images: [
              {
                src: wccGame11KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 11 between Javokhir Sindarov and Gukesh D at move 66...Kf3 (-3.5)',
              },
              {
                src: wccGame11KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 11 showing Coach\'s Review and Move Statistics (40 vs 42 Best moves, 0 mistakes)',
              },
            ],
            caption: 'Game 11 in the Kibitzz app: Board Analysis at 66...Kf3 (left, -3.5) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 68-move PGN into [[Kibitzz]] to replay every move with engine analysis:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.12.07"]\n[Round "11"]\n[White "Sindarov, Javokhir"]\n[Black "Gukesh D"]\n[Result "0-1"]\n[Opening "King\'s Indian Attack"]\n\n1. Nf3 d5 2. g3 Nf6 3. Bg2 c6 4. d3 Bf5 5. O-O Nbd7 6. Nc3 h6 7. Qe1 e5 8. e4 dxe4 9. Nxe4 Nxe4 10. dxe4 Be6 11. b3 g5 12. Qc3 f6 13. Be3 Bd6 14. Ne1 h5 15. h3 Bc7 16. Nd3 Bb6 17. b4 Bxe3 18. fxe3 Qe7 19. a4 O-O 20. a5 Rac8 21. Rfd1 Rc7 22. Nc5 Nxc5 23. bxc5 Rd8 24. Rd3 Rcd7 25. Rad1 Kf8 26. Kh2 Kg7 27. Qb4 Rxd3 28. cxd3 Qc7 29. Rd2 Rd7 30. Kg1 Rf7 31. Qc3 b6 32. d4 bxc5 33. d5 cxd5 34. exd5 Bd7 35. d6 Qc8 36. Bd5 Be6 37. Qc4 Bxd5 38. Qxd5 Rd7 39. g4 hxg4 40. hxg4 c4 41. Rh2 Qb7 42. Qxb7 Rxb7 43. Rc2 Kf7 44. Rxc4 Ke6 45. Rc6 Rd7 46. Kf2 Rxd6 47. Rc5 Rd5 48. Rc6+ Rd6 49. Rc5 e4 50. Ke2 a6 51. Ke1 Rd5 52. Rc6+ Rd6 53. Rc5 Kd7 54. Rc4 Rd5 55. Rxe4 Rxa5 56. Rd4+ Kc6 57. e4 Ra2 58. Kf1 a5 59. Rc4+ Kd6 60. Rd4+ Kc6 61. Rc4+ Kd6 62. Rd4+ Ke5 63. Rd5+ Kxe4 64. Rf5 a4 65. Rxf6 a3 66. Ra6 Kf3 67. Kg1 Kxg4 68. Ra5 Kf4 0-1' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-10-gukesh-sindarov', 'world-chess-championship-2026-game-9-sindarov-gukesh', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-10-gukesh-sindarov',
    published: '2026-12-06',
    category: 'World Chess Championship',
    summaryLabel: 'Game 10 snapshot',
    image: blogWccGame10Cover,
    imageAlt: 'D. Gukesh vs Javokhir Sindarov — World Chess Championship 2026 Game 10 cover',
    title: 'World Chess Championship 2026, Game 10: Gukesh sacrifices rook, lets winning chance slip in 43-move draw',
    metaTitle: 'World Chess Championship 2026 Game 10: Gukesh vs Sindarov Draw (4–6) — Kibitzz',
    description:
      'Full breakdown of Game 10 of the 2026 FIDE World Chess Championship in Geneva: Gukesh unleashes a stunning rook sacrifice (17. Ng5!!) in the Petrov Defense, misses a winning chance after 23...Qe5?, and survives with 18 seconds left in a 43-move draw (4–6).',
    blurb: 'Gukesh sacrifices a rook with 17. Ng5!! to tear open Sindarov’s king, misses a winning follow-up after 23...Qe5?, and reaches move 40 with 18 seconds left in a 43-move draw (4–6).',
    answer:
      'In Game 10 of the 2026 World Chess Championship in Geneva, defending champion D. Gukesh (White) played the Nimzowitsch Attack against the Petrov Defense and unleashed a brilliant rook sacrifice (17. Ng5!!) to storm Javokhir Sindarov’s kingside. After Sindarov erred with 23...Qe5?, Gukesh gained a winning attack with 24. Be4, but spent 21 minutes on 25. f4 and 26. f5 instead of 25. a4, letting the win slip and scraping past move 40 with 18 seconds left in a 43-move draw—leaving Sindarov ahead 6–4 with four games left.',
    sections: [
      {
        h: 'The breakthrough: 17. Ng5!! rook sacrifice in the Petrov',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 10 · Geneva',
              result: '½–½ (Match: 4–6)',
              white: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
              black: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
            },
          },
          'Needing a spark with four White games left, [[D. Gukesh]] chose the [[Nimzowitsch Attack]] against [[Javokhir Sindarov]]’s Petrov Defense (`5. Nc3 Nxc3 6. dxc3`), castled queenside (`9. O-O-O`), and spent 23 minutes before launching `10. h4`. Twice he declined queen trades to keep the tension alive.',
          'On move 17, Gukesh unleashed the move of the match: [[17. Ng5!!]], clearing the diagonal so Sindarov’s bishop could capture White’s rook (`17...Bxd1`) while White’s knight crashed into `h7` (`19. Nxh7`) to rip open the black king’s shelter. Sindarov sank into nearly half an hour of thought—his longest think of the match—before playing `18...Rfe8` and eventually returning the exchange (`22...Rxe3`) to restore material equality.',
          {
            board: {
              fen: '1r3rk1/ppp2ppp/2np1b2/6Nb/q6P/2PBB3/PPP2PPQ/1K1R3R b - - 14 17',
              from: 'f3',
              to: 'g5',
              spot: true,
              caption: 'After 17. Ng5!!: Gukesh sacrifices a full rook on d1 to strip away the pawns shielding Sindarov’s king.',
            },
          },
        ],
      },
      {
        h: 'The missed win: 23...Qe5? and 24. Be4',
        body: [
          'Even after returning the rook, Sindarov’s king remained exposed—and on move 23 he made his first real mistake of the match: [[23...Qe5?]] instead of pushing his g-pawn to keep the position level. Gukesh immediately centralized his bishop with `24. Be4`, hitting Black’s knight while `Rh1` pinned the king down.',
          '"After 24. Be4, I felt that I was in some trouble. I was really scared for my position," Sindarov admitted afterward. The engines swung sharply in Gukesh’s favor, giving him a winning position for the first time in two weeks. On move 25, however, instead of pushing `25. a4`—which Sindarov said would have put him "in real trouble"—Gukesh spent over [[21 minutes]] advancing `25. f4` and `26. f5`, turning a 14-minute clock lead into a seven-minute deficit.',
          {
            board: {
              fen: '1r3k2/ppp2pp1/2np4/4q3/4B3/2P1Q3/PPP2PP1/1K5R b - - 2 24',
              from: 'd3',
              to: 'e4',
              caption: 'After 24. Be4: Punishing 23...Qe5?, Gukesh seizes a winning attack—only to let the decisive 25. a4 slip.',
            },
          },
        ],
      },
      {
        h: '18 seconds on the clock and a heartbreaking 43-move draw',
        body: [
          'Sindarov walked his king toward safety and set a sharp tactical trap with `33...c5`, threatening to win White’s bishop if Gukesh captured on `g7`. Gukesh burned over five of his remaining eight minutes on `34. Ka2`, found `39. f6` with one minute left, and reached the move-40 time control (`40. Rh4`) with just [[18 seconds]] on his clock.',
          'With the extra 30 minutes added after move 40, Gukesh captured two pawns and Sindarov’s last rook (`43. Qxe8`), sealing a draw after 4 hours and 21 minutes. "During the game, I was sure that at some point I should have just been, like, completely winning," Gukesh said afterward. Sindarov now leads [[6–4]] with four scheduled games left, needing just 1.5 points to clinch the title.',
        ],
      },
      {
        h: 'Full Game 10 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 10 looks inside the [[Kibitzz]] app—showing the Board Analysis at move `19. Nxh7` (`-0.2` evaluation) alongside the Coach\'s Review & Move Statistics (`24` Best moves for Gukesh vs `23` Best moves for Sindarov, `0` mistakes for Gukesh vs `2` for Sindarov, and zero blunders):',
          {
            images: [
              {
                src: wccGame10KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 10 between Gukesh D and Javokhir Sindarov at move 19. Nxh7 (-0.2)',
              },
              {
                src: wccGame10KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 10 showing Coach\'s Review and Move Statistics (24 vs 23 Best moves, 0 vs 2 mistakes, 0 blunders)',
              },
            ],
            caption: 'Game 10 in the Kibitzz app: Board Analysis at 19. Nxh7 (left, -0.2) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 43-move PGN into [[Kibitzz]] to replay every move with Stockfish:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.12.06"]\n[Round "10"]\n[White "Gukesh D"]\n[Black "Sindarov, Javokhir"]\n[Result "1/2-1/2"]\n[Opening "Petrov\'s Defense: Nimzowitsch Attack"]\n\n1. e4 e5 2. Nf3 Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. Nc3 Nxc3 6. dxc3 Be7 7. Be3 Nc6 8. Qe2 O-O 9. O-O-O Rb8 10. h4 Bg4 11. Qc4 Qd7 12. Qf4 Qf5 13. Qg3 Bh5 14. Bd3 Qg4 15. Qh2 Qa4 16. Kb1 Bf6 17. Ng5 Bxd1 18. Rxd1 Rfe8 19. Nxh7 Qxh4 20. Nxf6+ Qxf6 21. Rh1 Kf8 22. Qg3 Rxe3 23. Qxe3 Qe5 24. Be4 Re8 25. f4 Qe6 26. f5 Qe5 27. a4 Ke7 28. Qf3 Kd7 29. Bd5 Nd8 30. Bc4 c6 31. Bd3 Kc7 32. Qg4 d5 33. Rh7 c5 34. Ka2 c4 35. Bf1 Qe4 36. Qg3+ Kd7 37. Qf2 Qe1 38. Qf3 Qd2 39. f6 gxf6 40. Rh4 Nc6 41. Qxf6 Qxc2 42. Qxf7+ Kd6 43. Qxe8 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-9-sindarov-gukesh', 'world-chess-championship-2026-game-8-gukesh-sindarov', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-9-sindarov-gukesh',
    published: '2026-12-04',
    category: 'World Chess Championship',
    summaryLabel: 'Game 9 snapshot',
    image: blogWccGame9Cover,
    imageAlt: 'Javokhir Sindarov vs D. Gukesh — World Chess Championship 2026 Game 9 cover',
    title: 'World Chess Championship 2026, Game 9: Sindarov survives wild Modern Defense to lead 5.5–3.5',
    metaTitle: 'World Chess Championship 2026 Game 9: Sindarov vs Gukesh Draw (5.5–3.5) — Kibitzz',
    description:
      'Full breakdown of Game 9 of the 2026 FIDE World Chess Championship in Geneva: Gukesh unleashes the Modern Defense (1. e4 g6), Sindarov lifts 11. Rh3, and both survive a fiery two-way time scramble in a 41-move draw.',
    blurb: 'Gukesh gambles with the Modern Defense and an opposite-wing pawn storm, but both players survive a frantic time scramble to draw in 41 moves (5.5–3.5).',
    answer:
      'In Game 9 of the 2026 World Chess Championship in Geneva, defending champion D. Gukesh (Black) unleashed the Modern Defense (1. e4 g6) in a must-fight battle. Javokhir Sindarov responded aggressively with 7. h4, 8. g4, and 11. Rh3 before castling queenside. After a fiery two-way time scramble where both players dropped near a minute for move 40, queens came off on move 35 and the game ended in a 41-move draw—leaving Sindarov ahead 5.5–3.5 with five games left.',
    sections: [
      {
        h: 'The opening gamble: Modern Defense and 11. Rh3',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 9 · Geneva',
              result: '½–½ (Match: 5.5–3.5)',
              white: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
              black: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
            },
          },
          'Trailing 3–5 with six scheduled games left, [[D. Gukesh]] needed chaos—not another quiet theoretical draw. Playing Black, he unveiled the [[Modern Defense]] (`1. e4 g6`), inviting [[Javokhir Sindarov]] to claim a broad pawn center (`2. d4`, `3. Nc3`, `6. f3`) while Black expanded on the queenside (`3...a6`, `5...b5`).',
          'Sindarov showed zero interest in sitting on his two-point lead. He pushed `7. h4` and `8. g4` on consecutive moves, and after Gukesh burned nearly [[26 minutes on move 10]] (`10...Ngf6`), Sindarov uncorked the provocative rook lift `11. Rh3` before castling queenside (`13. O-O-O`). Gukesh immediately tore open lines toward White\'s king with `13...b4` and `14...cxb4`, igniting a fierce opposite-wing race.',
          {
            board: {
              fen: 'r2qk2r/1b1nppb1/p2p1npp/1pp5/3PP1PP/P1N1BP1R/1PPQN3/R3KB2 b Qkq - 2 11',
              from: 'h1',
              to: 'h3',
              caption: 'After 11. Rh3: Sindarov lifts his rook off the back rank to fuel a kingside attack before castling long.',
            },
          },
        ],
      },
      {
        h: 'Time pressure & Sindarov’s +3.0 missed win',
        body: [
          'The razor-sharp complications came at a heavy cost on the clock. Gukesh dropped to barely [[20 minutes remaining]] after move 19 and under [[10 minutes]] after move 25. Meanwhile, after `20...Kd7`, White\'s attack had broken through—Stockfish rates the position at [[+3.0]] for Sindarov.',
          'Rather than immediately grabbing Black\'s vulnerable `b4`-pawn, Sindarov twice bypassed it to keep the clock pressure cranked up: "I was just trying to play for his time, to be faster," he explained afterward. When he finally captured on move 26 (`26. Bxb4`), it came after a nearly [[14-minute think]] that wiped out his own time advantage.',
          {
            board: {
              fen: '7r/2qkppb1/r2p1npp/7P/ppnPP1P1/3QBPNR/NPP5/1KR5 w - - 2 21',
              from: 'e8',
              to: 'd7',
              spot: true,
              caption: 'After 20...Kd7 (+3.0): Sindarov holds a winning advantage as Gukesh’s king steps into the center, but mutual time trouble is about to blur the calculation.',
            },
          },
        ],
      },
      {
        h: 'Mutual scramble to move 40 and a 41-move draw',
        body: [
          'Both players plunged into a nerve-searing two-way time scramble, reaching move 40 with little more than a minute on their clocks. Gukesh kept creating practical problems even while objectively worse: "I knew after the rooks had exchanged that I was probably losing or maybe just lost," he admitted. "But we were both low on time and I was just like, OK, it\'s time for tricks."',
          'Sindarov acknowledged the missed chance: "At some moment I was feeling that I was just completely winning, but I didn\'t manage to understand [the position] in time trouble. But OK, still happy to not lose this game." After `35. Qxc6+ Kxc6` liquidated the queens, the endgame settled into rook, bishop, knight, and two pawns apiece, and they agreed to a draw on move 41 after 4 hours and 1 minute. Sindarov now leads [[5.5–3.5]] with five games left—just two points shy of the title.',
        ],
      },
      {
        h: 'Full Game 9 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 9 looks inside the [[Kibitzz]] app—showing the Board Analysis at move `20...Kd7` (`+3.0` evaluation for Sindarov) alongside the Coach\'s Review & Move Statistics (`18` Best moves for Sindarov vs `20` Best moves for Gukesh, `4` mistakes vs `3` mistakes, and zero blunders):',
          {
            images: [
              {
                src: wccGame9KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 9 between Javokhir Sindarov and Gukesh D at move 20...Kd7 (+3.0)',
              },
              {
                src: wccGame9KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 9 showing Coach\'s Review and Move Statistics (18 vs 20 Best moves, 4 vs 3 mistakes, 0 blunders)',
              },
            ],
            caption: 'Game 9 in the Kibitzz app: Board Analysis at 20...Kd7 (left, +3.0) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 41-move PGN into [[Kibitzz]] to replay every move with Stockfish:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.12.04"]\n[Round "9"]\n[White "Sindarov, Javokhir"]\n[Black "Gukesh D"]\n[Result "1/2-1/2"]\n[Opening "Modern Defense"]\n\n1. e4 g6 2. d4 d6 3. Nc3 a6 4. Be3 Bg7 5. Qd2 b5 6. f3 Nd7 7. h4 h6 8. g4 Bb7 9. Nge2 c5 10. a3 Ngf6 11. Rh3 Nb6 12. Ng3 Qc7 13. O-O-O b4 14. axb4 cxb4 15. Na2 a5 16. h5 Ba6 17. Bxa6 Rxa6 18. Qd3 Nc4 19. Kb1 a4 20. Rc1 Kd7 21. hxg6 fxg6 22. g5 hxg5 23. Rxh8 Bxh8 24. Nf1 Ra5 25. Bd2 Nh5 26. Bxb4 Ra8 27. Nd2 Nxd2+ 28. Bxd2 Qb6 29. c3 a3 30. b4 e5 31. Bxg5 exd4 32. e5 dxe5 33. Qc4 Qe6 34. Qb5+ Qc6 35. Qxc6+ Kxc6 36. cxd4+ Kd6 37. dxe5+ Bxe5 38. Kc2 Ng7 39. Be3 Ne6 40. Rd1+ Ke7 41. Rd3 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-8-gukesh-sindarov', 'world-chess-championship-2026-game-7-sindarov-gukesh', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-8-gukesh-sindarov',
    published: '2026-12-03',
    category: 'World Chess Championship',
    summaryLabel: 'Game 8 snapshot',
    image: blogWccGame8Cover,
    imageAlt: 'D. Gukesh vs Javokhir Sindarov — World Chess Championship 2026 Game 8 cover',
    title: 'World Chess Championship 2026, Game 8: Sindarov neutralizes English Opening to lead 5–3',
    metaTitle: 'World Chess Championship 2026 Game 8: Gukesh vs Sindarov Draw (3–5) — Kibitzz',
    description:
      'Full breakdown of Game 8 of the 2026 FIDE World Chess Championship in Geneva: Gukesh opens 1. c4, Sindarov surprises with 5...Bxf3 and equalizes cleanly to hold a 41-move draw and keep a 5–3 lead.',
    blurb: 'Gukesh tries 1. c4 for the first time in the match, but Sindarov springs 5...Bxf3 and equalizes effortlessly in a 41-move draw (3–5).',
    answer:
      'In Game 8 of the 2026 World Chess Championship in Geneva, defending champion D. Gukesh (White) tried the English Opening (1. c4) for the first time in the match. Challenger Javokhir Sindarov mirrored White\'s setup before surprising with 5...Bxf3, equalizing by move 12 with 12...d5 and steering the game to a 41-move draw—keeping his 5–3 lead with six games remaining.',
    sections: [
      {
        h: 'The matchup: Gukesh tries 1. c4, Sindarov springs 5...Bxf3',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 8 · Geneva',
              result: '½–½ (Match: 3–5)',
              white: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
              black: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
            },
          },
          'Trailing by two points with seven games left, [[D. Gukesh]] switched away from `1. d4` and `1. e4` and opened with the [[English Opening]] (`1. c4`). [[Javokhir Sindarov]] mirrored White\'s fianchetto setup move for move (`1...c5`, `2...b6`, `3...Bb7`, `4...Nf6`) before springing an early surprise on move 5: `5...Bxf3`.',
          'Taking the knight right away gave Black a clean, risk-free structure—one Sindarov had already tested with reversed colors against Fabiano Caruana. After `10. d4 cxd4 11. Nxd4 Nxd4 12. Qxd4 d5`, Black achieved the symmetrical pawn break and equalized completely.',
          {
            board: {
              fen: 'rn1qkb1r/p2ppppp/1p3n2/2p5/2P5/1P3bP1/PB1PPP1P/RN1QKB1R w KQkq - 0 6',
              from: 'b7',
              to: 'f3',
              caption: 'After 5...Bxf3: Sindarov breaks the symmetry early, neutralizing White\'s opening plan.',
            },
          },
        ],
      },
      {
        h: '14. O-O-O?! and missed chances for Black',
        body: [
          'Unwilling to accept an early liquidation, Gukesh spent 22 minutes on `13. cxd5 Qxd5` and another 7 minutes before castling queenside with `14. O-O-O?!`, hoping to keep tension on the board. Sindarov responded quickly and solidly with `14...Rac8+ 15. Kb1 Rfd8`, forcing the queens off (`16. Qxd5 Nxd5`).',
          'Later, after `20. Bf3`, Sindarov had a sharp practical chance with `20...Bd2!` to freeze White\'s rooks and press for a win, but chose the safe `20...e6` instead. With all four rooks traded off by move 31 (`31. Rxc5 Bxc5`), the opposite-colored bishops and symmetrical pawns left no winning chances, and the players agreed to a draw on move 41—putting Sindarov just [[2.5 points away]] from the title at [[5–3]].',
          {
            board: {
              fen: 'r4rk1/p3ppbp/1p3np1/3q4/3Q4/1P3PP1/PB3PBP/2KR3R b - - 1 14',
              from: 'e1',
              to: 'c1',
              spot: true,
              caption: 'After 14. O-O-O: Gukesh castles long to keep the game alive, but Sindarov\'s 14...Rac8+ and 15...Rfd8 neutralize any initiative.',
            },
          },
        ],
      },
      {
        h: 'Full Game 8 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 8 looks inside the [[Kibitzz]] app—showing the Board Analysis at move `17...Nc3+` (`-0.0` evaluation) alongside the Coach\'s Review & Move Statistics (`27` Best moves for each player, `1` mistake for Gukesh, `0` mistakes for Sindarov, and zero blunders):',
          {
            images: [
              {
                src: wccGame8KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 8 between Gukesh D and Javokhir Sindarov at move 17...Nc3+ (-0.0)',
              },
              {
                src: wccGame8KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 8 showing Coach\'s Review and Move Statistics (27 vs 27 Best moves, 1 mistake)',
              },
            ],
            caption: 'Game 8 in the Kibitzz app: Board Analysis (left, -0.0) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 41-move PGN into [[Kibitzz]] to replay every move with Stockfish:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.12.03"]\n[Round "8"]\n[White "Gukesh D"]\n[Black "Sindarov, Javokhir"]\n[Result "1/2-1/2"]\n[Opening "English Opening: Symmetrical Variation"]\n\n1. c4 c5 2. b3 b6 3. Bb2 Bb7 4. Nf3 Nf6 5. g3 Bxf3 6. exf3 Nc6 7. Bg2 g6 8. Na3 Bg7 9. Nc2 O-O 10. d4 cxd4 11. Nxd4 Nxd4 12. Qxd4 d5 13. cxd5 Qxd5 14. O-O-O Rac8+ 15. Kb1 Rfd8 16. Qxd5 Nxd5 17. f4 Nc3+ 18. Bxc3 Bxc3 19. Bb7 Rb8 20. Bf3 e6 21. Kc2 Bd4 22. Rd2 Rbc8+ 23. Kb1 Bc3 24. Rxd8+ Rxd8 25. Rc1 Bb4 26. Rc2 Ba3 27. Re2 Rc8 28. Rc2 Rc5 29. h3 Kg7 30. g4 f5 31. Rxc5 Bxc5 32. gxf5 exf5 33. Kc2 Bxf2 34. Kd3 Bc5 35. Bd5 b5 36. a4 b4 37. Ke2 Bd6 38. Kf3 Kf6 39. Bg8 a5 40. Bc4 Bc7 41. Bg8 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-7-sindarov-gukesh', 'world-chess-championship-2026-game-6-gukesh-sindarov', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-7-sindarov-gukesh',
    published: '2026-12-02',
    category: 'World Chess Championship',
    summaryLabel: 'Game 7 snapshot',
    image: blogWccGame7Cover,
    imageAlt: 'Javokhir Sindarov vs D. Gukesh — World Chess Championship 2026 Game 7 cover',
    title: 'World Chess Championship 2026, Game 7: Gukesh presses, Sindarov holds 4.5–2.5 lead',
    metaTitle: 'World Chess Championship 2026 Game 7: Sindarov vs Gukesh Draw (4.5–2.5) — Kibitzz',
    description:
      'Full breakdown of Game 7 of the 2026 FIDE World Chess Championship in Geneva: Gukesh plays the French Defense Exchange Variation, builds an 11-minute clock lead, and Sindarov holds a 48-move draw to lead 4.5–2.5.',
    blurb: 'Gukesh switches to the French Defense and presses with an 11-minute clock lead, but Sindarov defends accurately to draw in 48 moves (4.5–2.5).',
    answer:
      'In Game 7 of the 2026 World Chess Championship in Geneva, defending champion D. Gukesh (Black) switched to the French Defense for the first time in the match. Gukesh built an 11-minute clock lead and pushed hard in a sharp rook endgame, but challenger Javokhir Sindarov defended cleanly under time pressure to hold a 48-move draw—keeping a 4.5–2.5 lead with seven games left.',
    sections: [
      {
        h: 'The matchup: Gukesh switches to the French Defense',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 7 · Geneva',
              result: '½–½ (Match: 4.5–2.5)',
              white: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
              black: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
            },
          },
          'Trailing 2–4 after back-to-back losses in Games 5 and 6, [[D. Gukesh]] needed a fresh start after Tuesday\'s rest day. Playing Black, he met `1. e4` with `1...e6`—bringing out the [[French Defense]] for the first time in the match.',
          '[[Javokhir Sindarov]] chose the solid Exchange Variation (`3. exd5 exd5`), and both players castled on opposite sides (`10...O-O-O 11. O-O-O`). Unlike earlier rounds, Gukesh played briskly and built an [[11-minute lead on the clock]] early on.',
        ],
      },
      {
        h: 'Queens off—and a tense rook battle begins',
        body: [
          'By move 23, the queens were traded (`23. Qxc4 dxc4`), but the board remained packed with tactical possibilities. Gukesh pushed his rook onto the fourth rank (`25...Rh4`) to pressure White\'s kingside while challenging the center.',
          {
            board: {
              fen: '2kr1n2/ppp1b3/6p1/4Pp2/2pP3r/P3B1RP/1PP1N3/1K5R w - - 1 26',
              from: 'h8',
              to: 'h4',
              caption: 'After 25...Rh4: Even with queens off the board, Gukesh activates his rook and keeps practical pressure on White.',
            },
          },
        ],
      },
      {
        h: 'A thriller on the clock: 41...f2 and a 48-move draw',
        body: [
          'As both players raced toward the move-40 time control—with Sindarov down to under two minutes for his last two moves—Gukesh surged forward with his f-pawn (`36...f4`, `40...f3`, `41...f2`), threatening to promote right in front of White\'s bishop.',
          'Sindarov stayed calm, gave back his bishop for the dangerous pawn (`42. Bxf2 Rxf2`), and neutralized Black\'s rooks (`43. Rxc4`). With only a rook and knight vs rook and pawn remaining, the game ended in a 48-move repetition draw—leaving Sindarov ahead [[4.5–2.5]] with 7 games remaining.',
          {
            board: {
              fen: '5n2/1p3k2/p7/2P2r2/2pR2R1/P7/KPP2p2/6Br w - - 0 42',
              from: 'f3',
              to: 'f2',
              spot: true,
              caption: 'After 41...f2: Gukesh pushes his passed pawn to the 2nd rank, forcing Sindarov to stay sharp and give up his bishop (`42. Bxf2`) to hold the draw.',
            },
          },
        ],
      },
      {
        h: 'Full Game 7 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 7 looks inside the [[Kibitzz]] app—showing the Board Analysis at move `41...f2` (`-0.9` evaluation) alongside the Coach\'s Review & Move Statistics (`23` Best moves for Sindarov vs `26` Best moves for Gukesh, zero mistakes or misses from either side):',
          {
            images: [
              {
                src: wccGame7KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 7 between Javokhir Sindarov and Gukesh D at move 41...f2 (-0.9)',
              },
              {
                src: wccGame7KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 7 showing Coach\'s Review and Move Statistics (23 vs 26 Best moves, 0 mistakes)',
              },
            ],
            caption: 'Game 7 in the Kibitzz app: Board Analysis (left, -0.9) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 48-move PGN into [[Kibitzz]] to replay every move with Stockfish:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.12.02"]\n[Round "7"]\n[White "Sindarov, Javokhir"]\n[Black "Gukesh D"]\n[Result "1/2-1/2"]\n[Opening "French Defense: Exchange Variation"]\n\n1. e4 e6 2. d4 d5 3. exd5 exd5 4. Nf3 Nc6 5. Nc3 Nge7 6. h3 Ng6 7. a3 Bf5 8. Bd3 Qd7 9. Qe2+ Be7 10. Be3 O-O-O 11. O-O-O h5 12. Bxf5 Qxf5 13. Qd3 Qd7 14. Kb1 h4 15. Rde1 Bf6 16. Nh2 Nf8 17. Ng4 Be7 18. f4 f5 19. Ne5 Nxe5 20. fxe5 g6 21. Ne2 Qc6 22. Reg1 Qc4 23. Qxc4 dxc4 24. g4 hxg3 25. Rxg3 Rh4 26. Rf1 c5 27. dxc5 Rd5 28. e6 Re5 29. Nc3 a6 30. Ka2 Kd8 31. Rd1+ Ke8 32. Nd5 Nxe6 33. Rxg6 Rxh3 34. Bg1 Rh1 35. Rg8+ Bf8 36. Rg2 f4 37. Nf6+ Kf7 38. Nd7 Rf5 39. Nxf8 Nxf8 40. Rg4 f3 41. Rdd4 f2 42. Bxf2 Rxf2 43. Rxc4 Ne6 44. c6 bxc6 45. Rxc6 a5 46. Re4 Nf4 47. Rec4 Ne6 48. Re4 Nf4 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-6-gukesh-sindarov', 'world-chess-championship-2026-game-5-sindarov-gukesh', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-6-gukesh-sindarov',
    published: '2026-11-30',
    category: 'World Chess Championship',
    summaryLabel: 'Game 6 snapshot',
    image: blogWccGame6Cover,
    imageAlt: 'D. Gukesh vs Javokhir Sindarov — World Chess Championship 2026 Game 6 cover',
    title: 'World Chess Championship 2026, Game 6: Sindarov wins brilliantly to lead 4–2',
    metaTitle: 'World Chess Championship 2026 Game 6: Sindarov Beats Gukesh in 25 Moves (4–2) — Kibitzz',
    description:
      'Full breakdown of Game 6 of the 2026 FIDE World Chess Championship in Geneva: Javokhir Sindarov sacrifices the exchange with 13...Rxf3! to beat D. Gukesh in 25 moves and take a 4–2 lead.',
    blurb: 'Sindarov unleashes a stunning rook sacrifice on move 13 and defeats Gukesh in just 25 moves to extend his lead to 4–2.',
    answer:
      'In Game 6 of the 2026 World Chess Championship in Geneva, challenger Javokhir Sindarov (Black) scored a second straight win, defeating defending champion D. Gukesh in just 25 moves. Playing the sharp Hyperaccelerated Dragon, Sindarov sacrificed a rook for a knight on move 13 (13...Rxf3!), turned down a draw at move 19, and crashed through against Gukesh\'s queenside king to take a 4–2 lead.',
    sections: [
      {
        h: 'The matchup: Bold Hyperaccelerated Dragon surprise',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 6 · Geneva',
              result: '0–1 (Match: 2.0–4.0)',
              white: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
              black: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
            },
          },
          'Leading 3–2 after Game 5, most fans expected [[Javokhir Sindarov]] to play something quiet and solid with Black. Instead, he shocked [[D. Gukesh]] with the aggressive [[Hyperaccelerated Dragon]] (`1. e4 c5 2. Nf3 g6`), aiming to put his dark-squared bishop on g7 and attack White\'s castled king.',
          'The surprise worked immediately: Gukesh burned nearly 25 minutes before playing `11. exf6`, falling well behind on the clock early in a sharp position.',
        ],
      },
      {
        h: '13...Rxf3!: The exchange sacrifice that lit up Geneva',
        body: [
          'On move 13, Sindarov played the move of the tournament so far: [[13...Rxf3!]], deliberately trading his rook for White\'s knight (known in chess as an [[exchange sacrifice]]).',
          'Why give up a stronger piece for a weaker one? Removing White\'s f3 knight immediately cleared the long diagonal for Black\'s g7 bishop, wrecked White\'s pawn shelter, and let Black\'s minor pieces swarm toward White\'s king on c1.',
          {
            board: {
              fen: 'r1bq2k1/pp2p1bp/1nn3p1/3p4/8/2N1BrQ1/PPP2PPP/2KR1B1R w - - 0 14',
              from: 'f6',
              to: 'f3',
              spot: true,
              caption: 'After 13...Rxf3!: Sindarov sacrifices the exchange to open the long diagonal and seize a fierce attacking initiative.',
            },
          },
        ],
      },
      {
        h: 'Turning down a draw—and crashing through in 25 moves',
        body: [
          'By move 15, Gukesh was over 30 minutes behind on the clock. On move 19, Sindarov actually had the chance to force a safe draw by repetition—but sensing his opponent\'s clock pressure, he played [[19...Na5!]] to bring both knights into the attack.',
          'Black\'s knights hopped straight to c4 and a4, and after `24...Naxb2 25. Bxc4 Qxc4`, Gukesh\'s defense collapsed and he resigned at move 25—prompting praise from Garry Kasparov, Magnus Carlsen, and commentators worldwide.',
          {
            board: {
              fen: '2r3k1/pp2p1bp/6p1/3b4/2qpNBQ1/P7/1nP1RPPP/2K4R w - - 0 26',
              from: 'c6',
              to: 'c4',
              caption: 'Final position after 25...Qxc4: Black\'s pieces overwhelm White\'s king—Gukesh resigned, giving Sindarov a 4–2 lead.',
            },
          },
          'Sindarov enters Tuesday\'s second rest day with a commanding [[4–2 lead]], though Gukesh still has 8 classical games left (4 with White) starting with Game 7 on Wednesday, December 2.',
        ],
      },
      {
        h: 'Full Game 6 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 6 looks inside the [[Kibitzz]] app—showing the final Board Analysis at move `25...Qxc4` (`-8.8` evaluation, flagging `23. Qg4??`) alongside the Coach\'s Review & Move Statistics (`17` Best moves for Sindarov vs `12` Best moves and `1` Blunder for Gukesh):',
          {
            images: [
              {
                src: wccGame6KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 6 between Gukesh D and Javokhir Sindarov at move 25...Qxc4 (-8.8)',
              },
              {
                src: wccGame6KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 6 showing Coach\'s Review and Move Statistics (12 vs 17 Best moves, 1 blunder for White)',
              },
            ],
            caption: 'Game 6 in the Kibitzz app: Board Analysis (left, -8.8) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 25-move PGN into [[Kibitzz]] to replay Sindarov\'s attack move by move with Stockfish:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.11.30"]\n[Round "6"]\n[White "Gukesh D"]\n[Black "Sindarov, Javokhir"]\n[Result "0-1"]\n[Opening "Sicilian Defense: Hyperaccelerated Dragon"]\n\n1. e4 c5 2. Nf3 g6 3. d4 cxd4 4. Qxd4 Nf6 5. e5 Nc6 6. Qa4 Nd5 7. Bd2 Bg7 8. Nc3 Nb6 9. Qf4 O-O 10. O-O-O f6 11. exf6 Rxf6 12. Qg3 d5 13. Be3 Rxf3 14. Qxf3 d4 15. Ne4 Be6 16. Bf4 Bd5 17. a3 Qd7 18. Nc5 Qc8 19. Ne4 Na5 20. Bd3 Qc6 21. Qe2 Nac4 22. Rde1 Rc8 23. Qg4 Na4 24. Re2 Naxb2 25. Bxc4 Qxc4 0-1' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-5-sindarov-gukesh', 'world-chess-championship-2026-game-4-gukesh-sindarov', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-5-sindarov-gukesh',
    published: '2026-11-29',
    category: 'World Chess Championship',
    summaryLabel: 'Game 5 snapshot',
    image: blogWccGame5Cover,
    imageAlt: 'Javokhir Sindarov vs D. Gukesh — World Chess Championship 2026 Game 5 cover',
    title: 'World Chess Championship 2026, Game 5: Sindarov wins to take 3–2 lead',
    metaTitle: 'World Chess Championship 2026 Game 5: Sindarov Beats Gukesh (3–2) — Kibitzz',
    description:
      'Full breakdown of Game 5 of the 2026 FIDE World Chess Championship in Geneva: Javokhir Sindarov defeats D. Gukesh in 47 moves with the King\'s Indian Attack to take a 3–2 lead.',
    blurb: 'First blood in Geneva! Sindarov outlasts Gukesh in a 47-move King\'s Indian Attack to take a 3–2 match lead.',
    answer:
      'After four straight draws, challenger Javokhir Sindarov (White) scored the first win of the 2026 World Chess Championship in Game 5, defeating defending champion D. Gukesh in 47 moves. Playing the King\'s Indian Attack, Sindarov put Gukesh under severe clock pressure, broke through in the rook endgame, and forced resignation to take a 3–2 lead.',
    sections: [
      {
        h: 'The matchup: Sindarov breaks the deadlock',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 5 · Geneva',
              result: '1–0 (Match: 3.0–2.0)',
              white: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
              black: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
            },
          },
          'After four consecutive draws, [[Javokhir Sindarov]] opened his third White game with a surprise of his own: [[1. Nf3]] followed by `2. g3` and `3. Bg2`, steering into the [[King\'s Indian Attack]].',
          'Gukesh—who had played the Berlin Defense in his first two Black games—paused for over five minutes on move 2 and later burned 24 minutes on move 10 and 32 minutes on move 14. Even though the position stayed roughly balanced through the early middlegame (`15...Nxf4 16. bxc4 Bh6`), the clock gap began to tell.',
        ],
      },
      {
        h: '31...Qd2: The queen trade that turns into a losing endgame',
        body: [
          'As White pushed `23. h5` and `25. h6`, Gukesh found himself down to under a minute per move before the move-40 time control. Hoping to simplify into a safe draw, Black offered a queen exchange on move 31 with [[31...Qd2]]—thinking the resulting rook endgame would be fine to hold.',
          'In reality, trading queens was a critical mistake. After `32. Qxd2 Rxd2 33. axb5 axb5`, Sindarov\'s rook immediately infiltrated behind Black\'s pawns with `34. Ra8+ Ke7 35. Rh8`, turning White\'s h6 pawn into an unstoppable threat.',
          {
            board: {
              fen: '3rk3/5p1p/p3p1pP/1p2P1P1/P1p5/2P1QPK1/1P1q4/R7 w - - 1 32',
              from: 'd5',
              to: 'd2',
              spot: true,
              caption: 'After 31...Qd2: Gukesh offers a queen trade thinking the rook endgame is safe—but 32. Qxd2 Rxd2 33. axb5 axb5 34. Ra8+! is losing for Black.',
            },
          },
          {
            board: {
              fen: '3r3R/4kp1p/4p1pP/1p2P1P1/2p5/2P2PK1/1P6/8 w - - 4 36',
              from: 'd2',
              to: 'd8',
              caption: 'Position after 35...Rd8: Sindarov\'s rook sits behind Black\'s h7 pawn, ready to launch a decisive passed h-pawn.',
            },
          },
        ],
      },
      {
        h: '39. f5 and 40. g6 break Black\'s defenses',
        body: [
          'Sindarov captured on h7 (`36. Rxh7`) and timed his kingside breakthrough with precision: [[39. f5 gxf5 40. g6! fxg6 41. Rxg6]]. Clearing the g-file left White\'s h6 pawn—a [[passed pawn]] with no opposing pawns in front of it—ready to march toward promotion.',
          'When White\'s rook scooped up Black\'s e6 pawn (`43. Rxe6`), Sindarov was left with two dangerous passed pawns (`e5` and `h6`) and complete control. Gukesh fought on until move 47 before resigning, giving Sindarov a [[3–2 lead]] with 9 games remaining.',
          {
            board: {
              fen: '6k1/8/4R2P/1p2Pp2/2p5/2P3K1/1P1r4/8 w - - 1 44',
              from: 'd8',
              to: 'd2',
              spot: true,
              caption: 'Position after 43...Rd2: White has two passed pawns (e5 and h6) and an active rook—Gukesh resigned four moves later.',
            },
          },
        ],
      },
      {
        h: 'Game 5 in the Kibitzz App & endgame moves',
        body: [
          'Here is how Game 5 looks inside the [[Kibitzz]] app—showing the Board Analysis after `35...Rd8` (`+3.3` advantage for Sindarov) alongside the Coach\'s Review & Move Statistics (`29` Best moves for White with `0` mistakes, vs `27` Best moves and `1` mistake for Black):',
          {
            images: [
              {
                src: wccGame5KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 5 between Javokhir Sindarov and Gukesh D at move 35...Rd8 (+3.3)',
              },
              {
                src: wccGame5KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 5 showing Coach\'s Review and Move Statistics (29 vs 27 Best moves, 0 vs 1 mistake)',
              },
            ],
            caption: 'Game 5 in the Kibitzz app: Board Analysis (left, +3.3) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 47-move PGN into [[Kibitzz]] to replay every move from start to finish with Stockfish:',
          { code: '[Event "Gukesh - Sindarov World Championship Match"]\n[Site "Geneva SUI"]\n[Date "2026.11.29"]\n[Round "5"]\n[White "Sindarov, Javokhir"]\n[Black "Gukesh D"]\n[Result "1-0"]\n[Opening "King\'s Indian Attack"]\n\n1. Nf3 d5 2. g3 Nf6 3. Bg2 c5 4. O-O g6 5. d3 Bg7 6. Nbd2 O-O 7. e4 Nc6 8. c3 dxe4 9. dxe4 Qc7 10. Qe2 Rd8 11. Nc4 b5 12. Bf4 Qb7 13. e5 Nd5 14. Ne3 Be6 15. Rfd1 Nxf4 16. gxf4 Bh6 17. Ng5 Bxg5 18. fxg5 Qb6 19. h4 c4 20. Nd5 Bxd5 21. Bxd5 e6 22. Bg2 Qc5 23. h5 Rac8 24. Bxc6 Qxc6 25. h6 Kf8 26. Kh2 Ke8 27. Qe3 a6 28. Kg3 Rd5 29. Rxd5 Qxd5 30. a4 Rd8 31. f3 Qd2 32. Qxd2 Rxd2 33. axb5 axb5 34. Ra8+ Ke7 35. Rh8 Rd8 36. Rxh7 Rb8 37. f4 Rd8 38. Rg7 Kf8 39. f5 gxf5 40. g6 fxg6 41. Rxg6 Kf7 42. Rf6+ Kg8 43. Rxe6 Rd2 44. Re7 Rxb2 45. e6 Re2 46. Rg7+ Kh8 47. e7 1-0' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-4-gukesh-sindarov', 'world-chess-championship-2026-game-3-sindarov-gukesh', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-4-gukesh-sindarov',
    published: '2026-11-28',
    category: 'World Chess Championship',
    summaryLabel: 'Game 4 snapshot',
    image: blogWccGame4Cover,
    imageAlt: 'D. Gukesh vs Javokhir Sindarov — World Chess Championship 2026 Game 4 cover',
    title: 'World Chess Championship 2026, Game 4: Gukesh vs Sindarov',
    metaTitle: 'World Chess Championship 2026 Game 4: Gukesh vs Sindarov Explained — Kibitzz',
    description:
      'Plain-English breakdown of Game 4 of the 2026 FIDE World Chess Championship: Gukesh tests Sindarov\'s Petroff Defense with 5. Be2 and 9. Qb1, ending in a 34-move draw (2.0–2.0).',
    blurb: 'Gukesh springs another early move-5 surprise against Sindarov\'s Petroff Defense, but the challenger stays calm for a 34-move draw (2.0–2.0).',
    answer:
      'In Game 4 of the 2026 World Chess Championship in Geneva, D. Gukesh (White) tested Javokhir Sindarov\'s Petroff Defense with a rare move-5 idea (5. Be2) followed by 9. Qb1. Sindarov stayed composed, neutralized every threat through clean piece trades, and Gukesh claimed a draw by threefold repetition on move 34—leaving the match tied 2.0–2.0 with 10 games to go.',
    sections: [
      {
        h: 'The matchup: Another early move-5 surprise',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 4 · Geneva',
              result: '½–½ (Match: 2.0–2.0)',
              white: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
              black: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
            },
          },
          'Coming off the first rest day, [[D. Gukesh]] had the White pieces and opened with 1. e4. [[Javokhir Sindarov]] replied with the rock-solid [[Petroff Defense]] (1. e4 e5 2. Nf3 Nf6), a favorite weapon for challengers looking for a reliable, well-organized setup with Black.',
          'Just as he did in Game 3, Gukesh sprang a surprise on move five—choosing the quiet [[5. Be2]] instead of more common lines, and following up on move 9 with the unusual queen retreat [[9. Qb1]].',
        ],
      },
      {
        h: 'Sindarov stays calm against 9. Qb1',
        body: [
          'Why play 9. Qb1? White keeps the queen flexible on the b1–h7 diagonal while preparing to push pawns on the queenside (11. a4).',
          'Sindarov didn\'t flinch. He traded his knight on c3, tucked his queen neatly to c8, castled safely, and challenged White\'s center with 13...f6. Every time Gukesh tried to build pressure, Sindarov found clean, practical defensive moves.',
          {
            board: {
              fen: 'r2qk2r/1pp1bppp/p1n1b3/3pP3/4n3/2N1BN2/PPP1BPPP/RQ3RK1 b kq - 5 9',
              from: 'd1',
              to: 'b1',
              caption: 'After 9. Qb1: Gukesh tries an offbeat queen retreat to steer Sindarov out of standard Petroff theory.',
            },
          },
        ],
      },
      {
        h: 'Clean trades lead to a 34-move queen repetition',
        body: [
          'As the middlegame unfolded, both players traded rooks down the open e-file and entered a sharp queen-and-minor-piece phase. On move 24, Gukesh snapped off Black\'s d5 pawn with check (24. Bxd5+), leading to a balanced queen endgame after 28. Qxc7 Qxd4.',
          'With queens still on the board but neither king in real danger, Gukesh checked back and forth between c8 and b7 (30. Qc8+ Kf7 31. Qb7+ Kf8 32. Qc8+ Kf7 33. Qb7+ Kf8 34. Qc8+), claiming a draw by threefold repetition.',
          {
            board: {
              fen: '6k1/2pq2pp/p7/Pp1B4/3P4/7P/2b2PP1/4Q1K1 b - - 0 24',
              from: 'f3',
              to: 'd5',
              spot: true,
              caption: 'After 24. Bxd5+: White wins back the pawn with check, steering into a balanced queen endgame.',
            },
          },
          'That makes four straight draws to open the match, leaving the score level at [[2.0–2.0]] with 10 games remaining. Sindarov takes White in Game 5 on Sunday, November 29.',
        ],
      },
      {
        h: 'Full Game 4 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 4 looks inside the [[Kibitzz]] app—showing the Board Analysis at move 24 (Bxd5+, -0.1) alongside the Coach\'s Review & Move Statistics (21 Best moves for Gukesh, 20 Best moves for Sindarov, zero mistakes, misses, or blunders):',
          {
            images: [
              {
                src: wccGame4KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 4 between Gukesh D and Javokhir Sindarov at move 24. Bxd5+',
              },
              {
                src: wccGame4KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 4 showing Coach\'s Review and Move Statistics (21 vs 20 Best moves, 0 mistakes or blunders)',
              },
            ],
            caption: 'Game 4 in the Kibitzz app: Board Analysis (left) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 34-move PGN into [[Kibitzz]] to step through every move with Stockfish:',
          { code: '[Event "Salesforce FIDE World Championship 2026"]\n[Site "Geneva SUI"]\n[Date "2026.11.28"]\n[Round "4"]\n[White "Gukesh, D."]\n[Black "Sindarov, Javokhir"]\n[Result "1/2-1/2"]\n[Opening "Petroff Defense"]\n\n1. e4 e5 2. Nf3 Nf6 3. d4 Nxe4 4. dxe5 d5 5. Be2 Nc6 6. O-O a6 7. Nc3 Be6 8. Be3 Be7 9. Qb1 Nxc3 10. bxc3 Qc8 11. a4 b6 12. h3 O-O 13. Re1 f6 14. exf6 Bxf6 15. Nd4 Nxd4 16. Bxd4 Qd7 17. a5 b5 18. Qb4 Bf5 19. Bf3 Bxd4 20. cxd4 Rae8 21. Rxe8 Rxe8 22. Re1 Rxe1+ 23. Qxe1 Bxc2 24. Bxd5+ Kf8 25. Qb4+ Qe7 26. Qc3 Be4 27. Bxe4 Qxe4 28. Qxc7 Qxd4 29. g3 Qf6 30. Qc8+ Kf7 31. Qb7+ Kf8 32. Qc8+ Kf7 33. Qb7+ Kf8 34. Qc8+ 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-3-sindarov-gukesh', 'world-chess-championship-2026-game-2-gukesh-sindarov', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-game-3-sindarov-gukesh',
    published: '2026-11-27',
    category: 'World Chess Championship',
    summaryLabel: 'Game 3 snapshot',
    image: blogWccGame3Cover,
    imageAlt: 'Javokhir Sindarov vs D. Gukesh — World Chess Championship 2026 Game 3 cover',
    title: 'World Chess Championship 2026, Game 3: Sindarov vs Gukesh',
    metaTitle: 'World Chess Championship 2026 Game 3: Sindarov vs Gukesh Explained — Kibitzz',
    description:
      'Plain-English breakdown of Game 3 of the 2026 FIDE World Chess Championship: Gukesh surprises with the rare Rio de Janeiro Berlin, Sindarov survives with 6 seconds left, and a thrilling 60-move draw (1.5–1.5).',
    blurb: 'Gukesh springs a 19th-century opening surprise to gain a 50-minute clock lead, and Sindarov reaches move 40 with just 6 seconds left in a 60-move thriller (1.5–1.5).',
    answer:
      'Game 3 in Geneva was the sharpest battle of the 2026 World Chess Championship so far. Playing Black, D. Gukesh stunned Javokhir Sindarov with a rare historical sideline (5...Be7) and built an early 50-minute lead on the clock. Both players pushed hard for a win—with Sindarov making move 40 with only six seconds left—before a 60-move draw left the match tied 1.5–1.5 going into the first rest day.',
    sections: [
      {
        h: 'The matchup: A rare 19th-century surprise',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 3 · Geneva',
              result: '½–½ (Match: 1.5–1.5)',
              white: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
              black: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
            },
          },
          'Just like in Game 1, [[Javokhir Sindarov]] opened with 1. e4 and [[D. Gukesh]] answered with the Berlin Defense. But on move 5, Gukesh unveiled a major home-preparation surprise: [[5...Be7]]—the rare Rio de Janeiro Variation, last seen in a World Championship match back in 1981.',
          'Gukesh rattled off his first 15 moves in under three minutes, building a massive [[50-minute lead]] on the clock while Sindarov had to figure out the unfamiliar position over the board.',
        ],
      },
      {
        h: '29. f4 sets the board on fire',
        body: [
          'After the queens were traded on move 16, Gukesh marched his kingside pawns forward and walked his king to d7—an active, fearless plan. Wanting to create real winning chances with White, Sindarov struck back on move 29 with [[29. f4]], cracking open the kingside.',
          'Even though the computer called the position roughly equal, the sudden pawn break created real practical tension for both sides.',
          {
            board: {
              fen: '1r6/2p2p2/2p1k3/3pP1pp/rPbB1P2/P3R3/6PP/R5K1 b - - 0 29',
              from: 'f3',
              to: 'f4',
              caption: 'After 29. f4: Sindarov opens the kingside to challenge Gukesh, though his clock is steadily ticking down.',
            },
          },
        ],
      },
      {
        h: 'Six seconds left on the clock',
        body: [
          'Gukesh accepted the pawn on f4, doubled his rooks on the a-file, and hit back sharply in the center with [[33...c5!]]—right when Sindarov had only about four minutes left to reach the move-40 time checkpoint.',
          'Under intense clock pressure, Sindarov kept his cool, steered through the tactical complications, and pressed his clock on move 40 with just [[six seconds to spare]] before both players received their extra 30 minutes.',
          {
            board: {
              fen: 'r7/2p2p2/4k3/2ppP2p/rPbB1p2/P4RPP/6K1/R7 w - - 0 34',
              from: 'c6',
              to: 'c5',
              spot: true,
              caption: 'After 33...c5!: Gukesh strikes in the center while Sindarov faces severe time trouble.',
            },
          },
        ],
      },
      {
        h: 'A late endgame trap avoided—and 1.5–1.5 at the rest day',
        body: [
          'Even after move 40, the fight wasn\'t over. Sindarov sacrificed a pawn (48. f5+) as a clever practical try, and briefly considered pushing 49. f7??—before spotting that Black would win on the spot with 49...Re3+! 50. Kh2 Re8!.',
          'Instead, Sindarov calmly captured Black\'s rook (49. Bxe1). With opposite-colored bishops remaining on the board, neither player could break through, and the game ended in a draw by repetition on move 60.',
          'The match now stands level at [[1.5–1.5]] heading into Friday\'s first rest day, with Gukesh taking the White pieces in Game 4 on Saturday, November 28.',
        ],
      },
      {
        h: 'Full Game 3 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 3 looks inside the [[Kibitzz]] app—showing the Board Analysis at move 48 (f5+, -1.1) alongside the Coach\'s Review & Move Statistics (35 Best moves for Sindarov, 43 Best moves for Gukesh, zero mistakes or misses):',
          {
            images: [
              {
                src: wccGame3KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 3 between Javokhir Sindarov and Gukesh D at move 48. f5+',
              },
              {
                src: wccGame3KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 3 showing Coach\'s Review and Move Statistics (35 vs 43 Best moves, 0 mistakes)',
              },
            ],
            caption: 'Game 3 in the Kibitzz app: Board Analysis (left) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this verified 60-move PGN into [[Kibitzz]] to replay every turning point with Stockfish:',
          { code: '[Event "Salesforce FIDE World Championship 2026"]\n[Site "Geneva SUI"]\n[Date "2026.11.27"]\n[Round "3"]\n[White "Sindarov, Javokhir"]\n[Black "Gukesh, D."]\n[Result "1/2-1/2"]\n[Opening "Ruy Lopez: Berlin Defense, Rio de Janeiro Variation"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. O-O Nxe4 5. d4 Be7 6. Qe2 Nd6 7. Bxc6 bxc6 8. dxe5 Nf5 9. Qe4 g6 10. Nd4 Nxd4 11. Qxd4 d5 12. Nc3 Be6 13. Na4 Qb8 14. a3 Qb5 15. Be3 Qc4 16. b3 Qxd4 17. Bxd4 Bf5 18. Ra2 a5 19. f3 h5 20. Re1 g5 21. c3 Kd7 22. Nc5+ Bxc5 23. Bxc5 Rhb8 24. b4 axb4 25. cxb4 Ra4 26. Raa1 Ke6 27. Bd4 Bd3 28. Re3 Bc4 29. f4 gxf4 30. Rf3 Rba8 31. h3 Kf5 32. g3 Ke6 33. Kg2 c5 34. Bxc5 d4 35. Rxf4 Bd5+ 36. Kf2 d3 37. b5 Rxf4+ 38. gxf4 Bc4 39. Bb4 Bxb5 40. Rc1 c6 41. Ke3 Rg8 42. Ke4 f5+ 43. exf6 Rg2 44. Bc3 Re2+ 45. Kf3 c5 46. Re1 Bc6+ 47. Kg3 Rxe1 48. f5+ Kxf5 49. Bxe1 Kxf6 50. Kf4 Ke6 51. Ke3 Bb5 52. a4 Ba6 53. Kd2 Ke5 54. Bf2 Kf4 55. h4 Kg4 56. Kc3 Kf3 57. Be1 Ke2 58. Bd2 Kf3 59. Bg5 Ke2 60. Bd2 Kf3 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-2-gukesh-sindarov', 'world-chess-championship-2026-game-1-sindarov-gukesh', 'world-chess-championship-2026-format-time-control-tiebreaks'],
  },

  {
    slug: 'world-chess-championship-2026-format-time-control-tiebreaks',
    published: '2026-11-26',
    category: 'World Chess Championship',
    summaryLabel: 'Quick guide',
    image: blogWccFormatCover,
    imageAlt: 'D. Gukesh vs Javokhir Sindarov — World Chess Championship 2026 format, rules and tiebreaks',
    title: 'World Chess Championship 2026: Format, time control & tiebreaks explained',
    metaTitle: 'World Chess Championship 2026 Format, Rules, Time Control & Tiebreaks — Kibitzz',
    description:
      'Everything you need to know about the 2026 FIDE World Chess Championship (Gukesh vs Sindarov): the 14-game format, 7.5-point target, time controls, no-draw rule, tiebreaks, and $2.5M prize fund.',
    blurb: 'How the 14-game match works, why players cannot agree to early draws, and what happens if it ends 7–7.',
    answer:
      'The 2026 FIDE World Chess Championship in Geneva between D. Gukesh and Javokhir Sindarov is a 14-game classical match. A win is 1 point and a draw is 0.5 points—the first player to reach 7.5 points wins immediately. If the match ends tied 7–7, rapid and blitz tiebreaks decide the champion on the same day.',
    sections: [
      {
        h: '1. Match format: 14 games, first to 7.5 points',
        body: [
          'The championship is a head-to-head match between defending champion [[D. Gukesh]] and challenger [[Javokhir Sindarov]] over a maximum of [[14 classical games]].',
          [
            'Win: 1 point',
            'Draw: 0.5 points',
            'Loss: 0 points',
          ],
          'The first player to reach [[7.5 points]] wins the World Championship title right away, so if someone hits 7.5 before Game 14, the remaining games are not played.',
        ],
      },
      {
        h: '2. Time control: How much time is on the clock?',
        body: [
          'Classical chess gives players hours to calculate deep plans, with a strict checkpoint at move 40:',
          [
            'Moves 1 to 40: Each player gets 120 minutes (2 hours) on the clock.',
            'Move 41 onwards: Both players receive an extra 30 minutes for the rest of the game, plus a 30-second increment added after every move starting from move 41.',
          ],
          'Because there is no time bonus per move during the first 40 moves, players who spend too long early on can fall into severe time trouble—just as Gukesh experienced around move 20 in Game 1.',
        ],
      },
      {
        h: '3. Why players cannot agree to an early draw',
        body: [
          'To keep games exciting, FIDE rules ban players from agreeing to a draw by mutual handshake before Black\'s 40th move.',
          'The only way a game can end in a draw before move 40 is if the rules force it automatically—such as a [[threefold repetition]] (where the exact same position occurs three times) or stalemate. That is why Game 1 ended in 38 moves and Game 2 ended in 20 moves via repetition rather than a handshake.',
        ],
      },
      {
        h: '4. What happens if the match ends in a 7–7 tie?',
        body: [
          'If both players finish all 14 classical games locked at [[7–7]], the championship is decided on the same day through progressively faster [[tiebreak games]]:',
          { ol: [
            'Rapid tiebreaks: A series of shorter rapid games (starting at 15 minutes + 10 seconds per move) to try to break the deadlock.',
            'Blitz tiebreaks: If the rapid games are still tied, the players move to even faster blitz games until a winner emerges.',
          ] },
        ],
      },
      {
        h: '5. Prize fund: US $2,500,000',
        body: [
          'The total prize fund for the 2026 FIDE World Chess Championship is [[US $2,500,000]], structured to reward fighting chess:',
          [
            '$200,000 bonus per classical win: Each player earns $200,000 for every classical game they win.',
            'Remaining pool split evenly: Whatever remains of the $2.5M pool is divided equally between the two players.',
            'If decided on tiebreaks: When both players finish with the same number of classical wins (or all draws), the champion takes $1,300,000 and the runner-up takes $1,200,000.',
          ],
          'Follow our round-by-round recaps and replay every game\'s PGN directly inside [[Kibitzz]].',
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-2-gukesh-sindarov', 'world-chess-championship-2026-game-1-sindarov-gukesh', 'how-to-analyze-a-chess-game'],
  },

  {
    slug: 'world-chess-championship-2026-game-2-gukesh-sindarov',
    published: '2026-11-25',
    category: 'World Chess Championship',
    summaryLabel: 'Game 2 snapshot',
    image: blogWccGame2Cover,
    imageAlt: 'D. Gukesh vs Javokhir Sindarov — World Chess Championship 2026 Game 2 cover',
    title: 'World Chess Championship 2026, Game 2: Gukesh vs Sindarov',
    metaTitle: 'World Chess Championship 2026 Game 2: Gukesh vs Sindarov Explained — Kibitzz',
    description:
      'Easy-to-follow recap of Game 2 of the 2026 FIDE World Chess Championship: why Gukesh played the quiet London System, how Sindarov neutralized it, and full board diagrams.',
    blurb: 'Gukesh surprises everyone with a quiet London System, but Sindarov stays solid for a 20-move draw (1.0–1.0).',
    answer:
      'In Game 2 in Geneva, defending champion D. Gukesh (White) surprised fans by choosing the calm, solid London System instead of an aggressive opening. Challenger Javokhir Sindarov (Black) knew the setup well and neutralized every threat. With little time left on his clock and no clear way to break through, Gukesh accepted a draw by repetition on move 20, keeping the match tied 1.0–1.0.',
    sections: [
      {
        h: 'The matchup: Gukesh takes White for the first time',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 2 · Geneva',
              result: '½–½ (Match: 1.0–1.0)',
              white: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
              black: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
            },
          },
          'In chess, playing the White pieces gives you the first move—and usually the best chance to push for a win. After defending hard for a draw with Black in Game 1, most fans expected the 20-year-old champion [[D. Gukesh]] to come out swinging in Game 2.',
          'Instead, he chose patience over fireworks.',
        ],
      },
      {
        h: 'Why the London System was such a big surprise',
        body: [
          'On move 3, Gukesh played 3. Bf4—the [[London System]]. At the amateur level, the London is famous for being safe and easy to play without memorizing mountains of theory. At a World Championship, though, it is rare because Black usually has comfortable ways to equalize.',
          'Challenger [[Javokhir Sindarov]] did not flinch. He calmly placed his pawns in the center (c5 and e6), developed his pieces to natural squares, and blocked White\'s dark-squared bishop from ever becoming dangerous.',
          {
            board: {
              fen: '2rqbrk1/pp1nb1pp/4p3/2pp1p2/P2P4/2PBP1B1/1P1NQPPP/R4RK1 w - - 0 16',
              from: 'f7',
              to: 'f5',
              caption: 'After 15...f5: Sindarov locks down the center so Gukesh\'s pieces have no easy targets to attack.',
            },
          },
        ],
      },
      {
        h: 'Clock pressure and the 20-move draw',
        body: [
          'Even in a quiet position, chess at the highest level takes enormous mental energy. Gukesh spent long stretches thinking on moves 12 and 16, falling behind on the clock while Sindarov answered quickly and confidently.',
          'Rather than take an unnecessary risk with less time left, Gukesh moved his bishop back and forth (Be5 and Bg3) while Sindarov\'s knight danced between d7 and f6. When the exact same board position appeared three times—a rule known as [[threefold repetition]]—the game ended peacefully in a draw on move 20.',
          {
            board: {
              fen: '2rqbrk1/pp2b1pp/4pn2/2pp1p2/P2P4/2PBPPB1/1P1NQ1PP/R4RK1 w - - 9 21',
              from: 'd7',
              to: 'f6',
              caption: 'Final position after 20...Nf6: Neither player wants to blink, so the game ends in a draw (1.0–1.0 overall).',
            },
          },
        ],
      },
      {
        h: 'Full Game 2 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 2 looks inside the [[Kibitzz]] app—showing the Board Analysis at move 17 (Be5, -0.7) alongside the Coach\'s Review & Move Statistics (zero mistakes, misses, or blunders from either side):',
          {
            images: [
              {
                src: wccGame2KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 2 between Gukesh D and Javokhir Sindarov at move 17. Be5',
              },
              {
                src: wccGame2KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 2 showing Coach\'s Review and Move Statistics (zero mistakes, misses, or blunders)',
              },
            ],
            caption: 'Game 2 in the Kibitzz app: Board Analysis (left) and Coach\'s Review & Move Statistics (right).',
          },
          'Want to play through the game yourself? Copy this PGN into [[Kibitzz]] to step through every move with engine analysis:',
          { code: '[Event "Salesforce FIDE World Championship 2026"]\n[Site "Geneva SUI"]\n[Date "2026.11.25"]\n[Round "2"]\n[White "Gukesh, D."]\n[Black "Sindarov, Javokhir"]\n[Result "1/2-1/2"]\n[Opening "London System"]\n\n1. d4 d5 2. Nf3 Nf6 3. Bf4 c5 4. e3 e6 5. Nbd2 Nc6 6. c3 Be7 7. Ne5 Qb6 8. Rb1 Nxe5 9. Bxe5 Bd7 10. a4 O-O 11. Bd3 Qd8 12. O-O Rc8 13. Ra1 Be8 14. Qe2 Nd7 15. Bg3 f5 16. f3 Nf6 17. Be5 Nd7 18. Bg3 Nf6 19. Be5 Nd7 20. Bg3 Nf6 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-1-sindarov-gukesh', 'how-to-analyze-a-chess-game', 'chess-blunders-mistakes-inaccuracies'],
  },

  {
    slug: 'world-chess-championship-2026-game-1-sindarov-gukesh',
    published: '2026-11-24',
    category: 'World Chess Championship',
    summaryLabel: 'Game 1 snapshot',
    image: blogWccGame1Cover,
    imageAlt: 'Javokhir Sindarov vs D. Gukesh — World Chess Championship 2026 Game 1 cover',
    title: 'World Chess Championship 2026, Game 1: Sindarov vs Gukesh',
    metaTitle: 'World Chess Championship 2026 Game 1: Sindarov vs Gukesh Explained — Kibitzz',
    description:
      'Plain-English breakdown of Game 1 of the 2026 FIDE World Chess Championship: how Gukesh survived heavy time trouble against Sindarov in a 38-move Berlin Defense draw.',
    blurb: 'Sindarov puts Gukesh under heavy clock pressure in Game 1, but the champion defends accurately to draw in 38 moves.',
    answer:
      'In the opening game of the 2026 World Chess Championship in Geneva, challenger Javokhir Sindarov (White) traded queens early to test defending champion D. Gukesh (Black) in a technical endgame. Sindarov built a huge lead on the clock, forcing Gukesh to defend with seconds ticking down—but Gukesh held firm until White forced a draw by repetition on move 38.',
    sections: [
      {
        h: 'The opening battle: Queens off by move 8',
        body: [
          {
            matchup: {
              event: 'Salesforce FIDE World Championship 2026 · Round 1 · Geneva',
              result: '½–½ (38 moves)',
              white: { name: 'Javokhir Sindarov', meta: 'Challenger · Uzbekistan', image: playerSindarov },
              black: { name: 'D. Gukesh', meta: 'Defending Champion · India', image: playerGukesh },
            },
          },
          'In the first game of a 14-game World Championship, nerves are high. [[Javokhir Sindarov]], playing White, chose the [[Berlin Defense]]—a famous opening that trades off both queens by move 8 (8. Qxd8+ Kxd8).',
          'Without queens on the board, there are fewer sudden checkmate tricks. Instead, it becomes a slow, grinding test of precision and patience.',
        ],
      },
      {
        h: 'Gukesh falls into deep time trouble',
        body: [
          'Every tournament game uses a chess clock, and running low on time is one of the toughest pressures in chess. Sindarov came well-prepared and played his opening moves rapidly, building a massive time lead.',
          'By move 20, Gukesh was burning through his remaining minutes to find the exact defensive moves as Sindarov pushed pawns forward on the kingside. On move 23, Gukesh spotted a clean way to simplify the center by capturing White\'s e5 pawn with his knight (23...Nxe5), relieving the pressure just in time.',
          {
            board: {
              fen: 'r5r1/1pp1kpp1/4b2p/2p1n2N/1bP3P1/1P2B2P/4RP2/3RN1K1 w - - 0 24',
              from: 'g6',
              to: 'e5',
              caption: 'After 23...Nxe5: Gukesh trades off dangerous pieces in the center to stay safe while low on time.',
            },
          },
        ],
      },
      {
        h: 'The dramatic finish: 32. Bxh6+ forces a repetition',
        body: [
          'Even after more pieces were traded off, Sindarov kept probing for a win. On move 32, he played [[32. Bxh6+]], capturing the pawn in front of Gukesh\'s king with check—while his bishop stayed safely defended by his rook on h5.',
          'Once Gukesh\'s king stepped back to g8, Sindarov\'s rook swung back and forth between g5 and h5, threatening discovered checks with the bishop and keeping the Black king boxed in. Neither player could safely break the pattern, so after 38 moves the game ended in a draw by threefold repetition (0.5–0.5).',
          {
            board: {
              fen: 'r2r4/1pp2pk1/2n4B/2p4R/2P3P1/1PbN3P/8/3R2K1 b - - 0 32',
              from: 'e3',
              to: 'h6',
              spot: true,
              caption: '32. Bxh6+! Supported by the rook on h5, the bishop captures with check—setting up a repeating rook check between g5 and h5.',
            },
          },
        ],
      },
      {
        h: 'Full Game 1 moves (PGN) & Kibitzz App preview',
        body: [
          'Here is how Game 1 looks inside the [[Kibitzz]] app—showing the Board Analysis at move 8 (Qxd8+, +0.6) alongside the Coach\'s Review & Move Statistics (28 Best moves for Sindarov, 29 Best moves for Gukesh, zero mistakes):',
          {
            images: [
              {
                src: wccGame1KibitzzApp,
                alt: 'Kibitzz app Board Analysis screenshot of World Chess Championship 2026 Game 1 between Javokhir Sindarov and Gukesh D at move 8. Qxd8+',
              },
              {
                src: wccGame1KibitzzReview,
                alt: 'Kibitzz app Game Review of World Chess Championship 2026 Game 1 showing Coach\'s Review and Move Statistics (28 vs 29 Best moves, 0 mistakes)',
              },
            ],
            caption: 'Game 1 in the Kibitzz app: Board Analysis (left) and Coach\'s Review & Move Statistics (right).',
          },
          'Copy this PGN into [[Kibitzz]] to replay the entire Game 1 endgame move by move:',
          { code: '[Event "Salesforce FIDE World Championship 2026"]\n[Site "Geneva SUI"]\n[Date "2026.11.24"]\n[Round "1"]\n[White "Sindarov, Javokhir"]\n[Black "Gukesh, D."]\n[Result "1/2-1/2"]\n[Opening "Ruy Lopez: Berlin Defense"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. O-O Nxe4 5. d4 Nd6 6. Bxc6 dxc6 7. dxe5 Nf5 8. Qxd8+ Kxd8 9. Rd1+ Ke8 10. Nc3 Ne7 11. h3 Ng6 12. Be3 Be7 13. Ne4 Bd7 14. c4 a5 15. Rd2 a4 16. Rad1 Be6 17. b3 Bb4 18. Re2 h6 19. Ng3 c5 20. Nh5 Rg8 21. g4 Ke7 22. Ne1 axb3 23. axb3 Nxe5 24. f4 g6 25. Ng3 Nc6 26. f5 gxf5 27. Nxf5+ Kf6 28. Rf2 Rgd8 29. Nd3 Bxf5 30. Rxf5+ Kg7 31. Rh5 Bc3 32. Bxh6+ Kg8 33. Rg5+ Kh7 34. Rh5 Kg8 35. Rg5+ Kh7 36. Rh5 Kg8 37. Rg5+ Kh7 38. Rh5 Kg8 1/2-1/2' },
        ],
      },
    ],
    related: ['world-chess-championship-2026-game-2-gukesh-sindarov', 'how-to-analyze-a-chess-game', 'chess-blunders-mistakes-inaccuracies'],
  },

  {
    slug: 'how-to-write-a-chess-scoresheet',
    published: '2026-11-26',
    category: 'How To: Chess',
    image: blogWriteScoresheet,
    imageAlt: 'Paper chess scoresheet on a tournament table with a pen, chessboard corner and digital clock',
    title: 'How to write a chess scoresheet (simple notation guide)',
    metaTitle: 'How to Write & Fill Out a Chess Scoresheet (Algebraic Notation) — Kibitzz',
    description:
      'Step-by-step beginner guide to writing a chess scoresheet: piece letters, captures, castling, promotion, what to do when two pieces can move to the same square, and FIDE rules.',
    blurb: 'A clear, beginner-friendly guide to recording your chess moves on a tournament scoresheet.',
    answer:
      'To write a chess scoresheet, fill in the player names, round, and date at the top, then write each move using the capital piece letter (K, Q, R, B, N, or no letter for a pawn) followed by the destination square (like Nf3 or e4). Always play your move on the board before writing it down, and sign both sheets with the final score at the end.',
    sections: [
      {
        h: '1. Fill in the top of the sheet before you start',
        body: [
          'Before your clock starts, write the basic details at the top: Event name, Round number, Board number, Date, and both players\' names (White on the left, Black on the right). Getting the colors right matters—recording your moves in the wrong column makes the whole sheet hard to follow.',
          'Use a pen rather than a pencil in rated tournaments so the record cannot be erased, and keep the sheet where the tournament referee (arbiter) can see it.',
        ],
      },
      {
        h: '2. Learn the board coordinates and piece letters',
        body: [
          'Every square on a chessboard has a two-character address: a column letter from a to h (left to right from White\'s side) and a row number from 1 to 8 (bottom to top from White\'s side). A quick check: the corner square a1 is always dark.',
          'Each chess piece has a single capital letter:',
          [
            'K — King',
            'Q — Queen',
            'R — Rook',
            'B — Bishop',
            'N — Knight (we use N because K is already taken by the King)',
            'Pawns have no letter—just write the square the pawn lands on, such as e4 or d5.',
          ],
          { image: cleanHandwriting, alt: 'Handwritten chess scoresheet showing neat Standard Algebraic Notation moves', caption: 'Clean chess notation: capital piece letters, lowercase target squares, and aligned White and Black columns.' },
        ],
      },
      {
        h: '3. How to write captures, castling, promotions and checks',
        body: [
          'Special moves only need a few extra symbols:',
          [
            'Captures: add an x before the destination square (Bxf7). When a pawn captures, write its starting column, x, and the target square (exd5). For an en passant capture, write the square your pawn lands on (like exd6).',
            'Castling: write 0-0 (or O-O) for short kingside castling, and 0-0-0 (or O-O-O) for long queenside castling.',
            'Pawn promotion: when a pawn reaches the last row, write the square, an equals sign, and the new piece (e8=Q or a1=N). If it captures to get there, write dxe8=Q.',
            'Check and checkmate: add + for check (Qh5+) and # for checkmate (Qxf7#).',
            'Draw offers: if you or your opponent offers a draw, write (=) next to that move.',
          ],
          { code: '1. e4     e5\n2. Nf3    Nc6\n3. Bb5    a6\n4. Ba4    Nf6\n5. 0-0    Be7\n6. Bxc6   dxc6' },
        ],
      },
      {
        h: '4. What if two identical pieces can reach the same square?',
        body: [
          'Sometimes two knights or two rooks could both legally move to the same target square. To make clear which one moved, add its starting column or row right after the piece letter:',
          { ol: [
            'Different columns: add the starting column letter (Nbd2 means the knight on the b-file moved to d2).',
            'Same column, different rows: add the starting row number (R1e2 means the rook on the 1st rank moved to e2).',
            'Same column and same row (rare, after a promotion): write both (Qh4e1).',
          ] },
        ],
      },
      {
        h: '5. Tournament rules every player should know',
        body: [
          { image: differentPenColor, alt: 'Handwritten chess scoresheet with clear ink strokes and neat single-line correction', caption: 'Made a mistake? Cross it out with one clean line instead of scribbling over it.' },
          [
            'Play first, write second: official FIDE rules require you to make your move on the board before writing it down—you cannot write a move in advance while thinking. Writing it right before pressing your clock is a good habit so you never skip a row.',
            'Fix mistakes cleanly: draw a single neat line through a wrong move and write the right one beside or below it.',
            'Low on time? If you have under 5 minutes left (and the clock adds less than 30 seconds per move), you can stop writing until the time control passes, then copy the missing moves from your opponent\'s sheet.',
            'Finishing the game: write the result at the bottom (1-0 for White win, 0-1 for Black win, ½-½ for a draw), and make sure both players sign both sheets.',
          ],
          'After the game, take a quick photo of your sheet with [[Kibitzz]] to turn your handwritten moves into a digital game with instant Stockfish analysis.',
        ],
      },
    ],
    related: ['how-to-digitize-a-chess-scoresheet', 'what-is-chess-ocr', 'how-to-analyze-a-chess-game'],
  },

  {
    slug: 'how-to-digitize-a-chess-scoresheet',
    published: '2026-10-06',
    updated: '2026-11-26',
    category: 'How To: Chess',
    image: cleanHandwriting,
    imageAlt: 'Handwritten chess scoresheet with clean algebraic notation',
    title: 'How to digitize a chess scoresheet (and convert to PGN)',
    metaTitle: 'How to Digitize a Chess Scoresheet & Convert to PGN — Kibitzz',
    description:
      'Two easy ways to turn a handwritten chess scoresheet into a digital game and PGN file: typing moves by hand, or scanning with an app. Includes a PGN guide and tips.',
    blurb: 'Turn a paper chess scoresheet into a playable digital game or PGN file—manually or with a phone camera.',
    answer:
      'To digitize a chess scoresheet, either take a photo of it with Kibitzz so it reads your handwriting and creates a PGN file automatically, or type the moves by hand into a digital chess board. Either way, you end up with a playable game you can save, share, and check with a chess engine.',
    sections: [
      {
        h: 'Why digitize your scoresheets at all?',
        body: [
          'A paper scoresheet records what happened but cannot be replayed, searched or analyzed. Once a game is digital you can step through it move by move, ask the engine where the evaluation changed, and keep a searchable collection of every tournament game you have played.',
          'Most improvement comes from reviewing your own games, and reviewing is only practical when the game is already on a screen. The sooner you digitize after a tournament, the better your chances of figuring out what went wrong.',
        ],
      },
      {
        h: 'Method 1: Type the moves in yourself',
        body: [
          'The traditional approach is to open a chess board, set up the starting position and enter each move from the sheet. Most boards flag a move that is not legal in the current position, which makes this a good way to catch a misread move.',
          { ol: [
            'Open a chess board and start a new game.',
            'Enter the moves in order, one at a time, from the scoresheet.',
            'If a move is rejected as illegal, re-read the sheet: you have usually mistaken a symbol or skipped a move.',
            'Fill in the player names, event, date and result.',
            'Save or export the game as a .pgn file.',
          ] },
          'This is accurate and free, but it is slow. Entering a 40-move game carefully takes several minutes, and a pile of tournament sheets can take an evening.',
        ],
      },
      {
        h: 'Method 2: Photograph it and use a scanner app',
        body: [
          'A scoresheet scanner reads the handwriting from a photo and rebuilds the game for you. The better ones do more than read characters: they check each reading against the rules of chess, so a smudged move that could only be one legal move is corrected automatically.',
          { image: appPreview, alt: 'Kibitzz app preview showing scanned scoresheet converted to playable board and analysis', caption: 'Kibitzz converts a photo of a handwritten scoresheet into a validated board and Stockfish review in seconds.' },
          { ol: [
            'Place the sheet flat on a table with even lighting and no shadow across it.',
            'Photograph the whole sheet from directly above, with all move columns in frame.',
            'Let the app read it, then step through the reconstructed game and fix any move it flagged.',
            'Export as PGN or analyze the finished game right away.',
          ] },
          '[[Kibitzz]] works this way: you photograph the handwritten sheet, it reconstructs the game move by move, validates every move against the rules and runs Stockfish analysis. For a typical 40-move game that takes about 8 seconds from photo to playable game.',
        ],
      },
      {
        h: 'What the resulting PGN file looks like',
        body: [
          'PGN stands for Portable Game Notation—the universal plain-text format that nearly every engine, database and chess website opens. A PGN has two parts: header tags in square brackets, followed by the moves and result:',
          { code: '[Event "Club Night"]\n[Site "Bengaluru"]\n[Date "2026.10.06"]\n[Round "1"]\n[White "Player A"]\n[Black "Player B"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0' },
          'Watch out for common hand-conversion traps: use capital letter O for castling (O-O, not 0-0), use English piece letters (N for knight), and make sure the Result tag matches the final token (1-0, 0-1, or 1/2-1/2).',
        ],
      },
      {
        h: 'Tips that make any method more accurate',
        body: [
          [
            'Write clearly during the game. Distinguish b from 6, and 1 from l, because those are the most common sources of misreads.',
            'Write the move number and both moves on each row, and do not leave gaps.',
            'If you correct a move, cross it out neatly instead of writing over it.',
            'Photograph or enter the game soon after the round, while you can still resolve doubtful moves from memory.',
            'Keep the sheet flat. A curled page distorts the columns and hurts any scanner.',
          ],
        ],
      },
    ],
    related: ['what-is-chess-ocr', 'how-to-analyze-a-chess-game', 'chess-blunders-mistakes-inaccuracies'],
  },

  {
    slug: 'what-is-chess-ocr',
    published: '2026-10-12',
    updated: '2026-11-26',
    category: 'Technology',
    image: messyHandwriting,
    imageAlt: 'Messy handwritten tournament chess scoresheet',
    title: 'What is chess OCR? How software reads handwritten scoresheets',
    metaTitle: 'What Is Chess OCR? How Software Reads Chess Scoresheets — Kibitzz',
    description:
      'Learn what chess OCR is, how it reads handwritten chess notation from a photo, why chess rules make it far more accurate than regular text scanners, and where humans still help.',
    blurb: 'How software reads messy handwritten chess moves from a photo—and why chess rules make it work.',
    answer:
      'Chess OCR (optical character recognition) is software built specifically to read photos of handwritten or printed chess scoresheets and turn them into digital moves. Because it also checks whether each move is actually legal on the chessboard, it can fix messy handwriting errors automatically.',
    sections: [
      {
        h: 'How is chess OCR different from ordinary OCR?',
        body: [
          'General OCR tries to read any text. Chess notation is a tiny, strict language: piece letters (K, Q, R, B, N), files a to h, ranks 1 to 8, and a few symbols such as x, +, # and O-O. Knowing that vocabulary lets a chess-specific reader reject impossible readings. A character that looks like a 9 cannot be a rank, so it is probably either a 4 or a g.',
          'The bigger advantage is that chess has rules. Every move must be legal in the position it was played from, so a reader that tracks the board while it reads can resolve doubtful handwriting by asking which reading is a legal move.',
        ],
      },
      {
        h: 'How does the engine read a scoresheet?',
        body: [
          { ol: [
            'Find the sheet in the photo and straighten it.',
            'Locate the move columns and separate each row into the White move and the Black move.',
            'Recognize the handwriting in each cell and propose one or more candidate moves.',
            'Replay the game from the starting position and keep only the candidates that are legal.',
            'Flag any move it cannot resolve for a human to confirm.',
          ] },
        ],
      },
      {
        h: 'What makes handwritten chess notation hard?',
        body: [
          { image: differentScoresheet, alt: 'Example of varied chess scoresheet layouts and handwriting styles', caption: 'Different tournament sheet layouts, pen colors and rushed time-pressure handwriting all challenge standard OCR.' },
          [
            'Look-alike characters: b and 6, 1 and l, 5 and S, 0 and O.',
            'Different habits for the same move, such as 0-0 instead of O-O.',
            'Notation in another language, where piece letters differ, such as S for the knight in German.',
            'Crossed-out and rewritten moves on tournament sheets.',
            'Missing or incomplete moves, common when a player is short of time.',
            'Poor photos: shadows, curled paper, glare or a sheet cut off at the edge.',
          ],
        ],
      },
      {
        h: 'Where does chess OCR still need a human?',
        body: [
          'If a move is genuinely illegible, or if two readings are both legal, no software can be certain. Good tools show you the uncertain moves so you can fix them in seconds instead of hiding a guess. Treat the output as a fast first draft that you confirm, not as a guarantee.',
        ],
      },
      {
        h: 'Chess OCR in Kibitzz',
        body: [
          '[[Kibitzz]] reads standard handwritten scoresheets, including messy tournament notation, from a photo. It reconstructs the game move by move, validates every move against the rules, and then analyzes the game with Stockfish. The result is a playable game you can step through and export as PGN.',
        ],
      },
    ],
    related: ['how-to-digitize-a-chess-scoresheet', 'how-to-analyze-a-chess-game', 'chess-blunders-mistakes-inaccuracies'],
  },

  {
    slug: 'how-to-analyze-a-chess-game',
    published: '2026-10-20',
    updated: '2026-11-26',
    category: 'Analysis & Improvement',
    image: blogGameAnalysis,
    imageAlt: 'Chessboard with tactical analysis arrows and review notebook',
    title: 'How to analyze a chess game (step-by-step guide)',
    metaTitle: 'How to Analyze a Chess Game to Improve Faster — Kibitzz',
    description:
      'A simple, step-by-step routine to analyze your online and tournament chess games: review without an engine first, spot critical turning points, and turn mistakes into practice.',
    blurb: 'A simple step-by-step routine to review your games, spot what went wrong, and actually improve.',
    answer:
      'To analyze a chess game, get the moves onto a screen, replay them once on your own to note where you felt unsure, and then use a chess engine to find the biggest turning points. Group your mistakes by type—such as missed tactics or time trouble—so you know exactly what to practice next.',
    sections: [
      {
        h: 'Step 1: Get the game onto a board',
        body: [
          'You cannot analyze a game on paper. If you played online, export the PGN and load it into [[Kibitzz]]. If you played over the board, scan or enter your scoresheet that same day while your memory of the game is still fresh.',
          'During a tournament, jot a small mark next to moves where you felt unsure, and always keep a clear copy of your own sheet so digitizing after the round takes seconds instead of guesswork.',
        ],
      },
      {
        h: 'Step 2: Review the game before turning on the engine',
        body: [
          'Replay the game yourself first and write down what you thought at the key moments: where you were uncertain, where you felt you were better, and where the game turned. This step is the most valuable one, because it shows you how you think, and an engine cannot tell you that.',
        ],
      },
      {
        h: 'Step 3: Run the analysis engine and find the critical moments',
        body: [
          'Now check your notes against the engine analysis. Do not read every line. Look for the moves where the evaluation swings sharply, because those are the critical moments where the game was won or lost.',
          'An evaluation of +1.0 roughly means White is ahead by the equivalent of a pawn. What matters is the change from one move to the next, and whether the engine move was something you could realistically have found.',
        ],
      },
      {
        h: 'Step 4: Find out why you erred',
        body: [
          'For each critical moment, decide which kind of error it was. The cause tells you what to practice.',
          [
            'A tactical oversight: you missed a threat or a combination.',
            'A positional misjudgment: you chose the wrong plan or traded the wrong pieces.',
            'An opening gap: you left your preparation too early or did not know the idea.',
            'Time pressure: the move came with very little time left.',
            'An endgame technique error: a winning or drawn position was mishandled.',
          ],
        ],
      },
      {
        h: 'Step 5: Look for patterns across tournaments and students',
        body: [
          'One game shows one mistake; an entire tournament shows what you keep doing. Line up the critical moments from every round and look for what repeats: the same opening trouble, late-game collapses, or blunders under time pressure.',
          'For coaches and clubs, scanning a stack of student scoresheets lets you skip manual entry and spend lesson time discussing ideas. The [[Kibitzz]] Insights page aggregates your accuracy and error patterns across games so you always know what to train next.',
        ],
      },
      {
        h: 'Step 6: Turn the findings into practice',
        body: [
          'End each review by writing one or two concrete things to work on, such as a tactical motif you missed or an endgame to study, and then practice those specifically. Analysis only pays off when it changes what you train.',
          '[[Kibitzz]] is built around this loop. After it digitizes your scoresheet and runs Stockfish, it highlights the critical moments and explains in plain English what changed, what was missed and what to improve.',
        ],
      },
    ],
    related: ['chess-blunders-mistakes-inaccuracies', 'how-to-digitize-a-chess-scoresheet', 'what-is-chess-ocr'],
  },

  {
    slug: 'chess-blunders-mistakes-inaccuracies',
    published: '2026-10-28',
    category: 'Analysis & Improvement',
    image: blogBlundersExplained,
    imageAlt: 'Chessboard corner next to engine evaluation bar and win-probability curve',
    title: 'Chess blunders, mistakes, misses and inaccuracies explained',
    metaTitle: 'Chess Blunder vs Mistake vs Miss Explained Simply — Kibitzz',
    description:
      'What blunder, mistake, miss and inaccuracy mean in chess game analysis, how Chess.com and Lichess score each move, and how to use them to improve faster.',
    blurb: 'What those red and yellow move labels in chess game review actually mean—in plain English.',
    answer:
      'Chess analysis tools label moves by how much they hurt your chances of winning: an inaccuracy is a tiny slip, a mistake is a clear error, a miss means you overlooked a chance to punish your opponent, and a blunder is a major error that loses material or the game.',
    sections: [
      {
        h: 'How do tools decide the labels?',
        body: [
          'An engine such as Stockfish evaluates the position before and after every move. The tool converts those evaluations into your chances of winning and compares what you played with the best move. The bigger the drop, the more serious the label.',
          'The exact cutoffs differ from site to site, so the same move can get a different label in different programs:',
          [
            'Chess.com\'s Game Review measures expected points lost: roughly 0.05 to 0.10 for an inaccuracy, 0.10 to 0.20 for a mistake and 0.20 or more for a blunder.',
          ],
          'These thresholds are the sites\' own and can change over time, so treat the numbers as a guide to how the labels work, not as a rulebook.',
        ],
      },
      {
        h: 'What is an inaccuracy in chess?',
        body: [
          'An inaccuracy is a move that is playable but not the best. It gives up a small part of your advantage, or lets the opponent equalize slowly, and it rarely decides a game on its own. Most strong games contain several.',
        ],
      },
      {
        h: 'What is a mistake in chess?',
        body: [
          'A mistake is a move that clearly worsens your position, for example allowing a strong plan or losing a pawn, but does not lose the game on the spot. A mistake often hands the opponent the initiative.',
        ],
      },
      {
        h: 'What is a miss in chess?',
        body: [
          'A miss is a label used by Chess.com. It marks a move where you failed to capitalize on your opponent\'s error: they slipped, a winning or much better continuation was available, and you played something that left the position equal or worse for you.',
          'A miss is different from a mistake because the move itself may not look bad. What went wrong is the chance you did not take. Misses are common in over-the-board games, where you have to notice for yourself that your opponent has just erred. Lichess has no separate miss label, so the same move there shows up as an inaccuracy or mistake, or as nothing at all.',
        ],
      },
      {
        h: 'What is a blunder in chess?',
        body: [
          'A blunder is a serious error that swings the evaluation heavily, such as hanging a piece, missing a mate or walking into a tactic. Blunders are usually the moves that decide a game.',
        ],
      },
      {
        h: 'What are the other labels, such as brilliant and best?',
        body: [
          'Analysis tools also label good moves. Chess.com uses Best, Excellent and Good for strong moves, Great for a move that was critical to the outcome, and Brilliant for a good piece sacrifice that was not already obviously winning. The error labels above are only the downside half of the scale.',
        ],
      },
      {
        h: 'Why does context matter?',
        body: [
          'A move that looks like a blunder in a balanced position may barely matter if you were already completely winning, and the reverse is also true. Labels tell you where to look, not what to conclude. Always ask whether a human could realistically have found the better move, and why you played the one you did.',
        ],
      },
      {
        h: 'How do you use the labels to improve?',
        body: [
          'Count your blunders, mistakes and misses across several games and sort them: tactical oversight, wrong plan, opening gap or time pressure. The biggest group is what to practice first. Many players find that cutting blunders and converting misses raises results faster than learning new openings.',
          '[[Kibitzz]] flags blunders, mistakes and brilliant moves from its Stockfish analysis, gives each player an accuracy score, and explains in plain English what changed at the critical moments of the game.',
        ],
      },
    ],
    related: ['how-to-analyze-a-chess-game', 'how-to-digitize-a-chess-scoresheet', 'what-is-chess-ocr'],
  },
];

// Newest first. Array.sort is stable, so posts with the same date keep their order above.
export const articles = [...posts].sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : 0));

export const categories = [
  'All',
  'How To: Chess',
  'Analysis & Improvement',
  'Technology',
  'World Chess Championship',
];

export const getArticle = (slug) => articles.find((a) => a.slug === slug);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// '2026-10-06' -> '6 October 2026'. Done by hand (no Intl) so server and browser always agree.
export const formatDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + MONTHS[m - 1] + ' ' + y;
};

const textOf = (item) =>
  typeof item === 'string'
    ? item
    : Array.isArray(item)
      ? item.join(' ')
      : item.ol
        ? item.ol.join(' ')
        : item.code || item.caption || item.board?.caption || '';

// Reading time at about 200 words per minute, never less than 1.
export const readingMinutes = (a) => {
  const words = [a.answer, ...a.sections.flatMap((s) => [s.h, ...s.body.map(textOf)])].join(' ').split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
};
