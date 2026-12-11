<p align="center"><img src="docs/screenshots/ch1-title.png" alt="털실 행성 오프라인 타이틀 화면" width="320"></p>

# 털실 행성 오프라인 (Yarn Planet Offline)

> **비공식 포크입니다.** [makerjackie/yarn-planet](https://github.com/makerjackie/yarn-planet)(MIT)에 **서버 없이 GitHub Pages만으로 동작하는 오프라인 싱글 모드**를 추가했습니다. 원작자의 LICENSE와 저작권 표기를 그대로 유지합니다.

**플레이:** https://sigco3111.github.io/yarn-planet-offline/ (휴대폰과 PC 브라우저, 설치 없음)

## 목차

- [소개](#소개)
- [이 포크에서 달라진 점](#이-포크에서-달라진-점-오프라인-싱글-모드)
- [주요 기능](#주요-기능)
- [스크린샷](#스크린샷)
- [조작](#조작)
- [설치와 실행](#설치와-실행)
- [기술 메모](#기술-메모)
- [구면 이동과 발자국 저장](#구면-이동과-발자국-저장)
- [검증 범위와 한계](#검증-범위와-한계)
- [라이선스와 크레딧](#라이선스와-크레딧)
- [원작 README](#원작-readme-english--中文)

## 소개

커다란 실타래를 지고 연필 스케치 같은 작은 행성을 걷는 산책 게임입니다. 걸은 길이 그대로 색실이 되고, 발전기에서 등대로, 샘에서 물레방아로 실을 이어 주면 그 자리에서 수채화처럼 색이 번지며 마을이 깨어납니다. 한국어를 포함해 5개 언어(간체, 번체, 영어, 일본어, 한국어)를 지원하고, 진행 상황은 브라우저에 저장됩니다.

## 이 포크에서 달라진 점 (오프라인 싱글 모드)

원작은 접속한 다른 플레이어 표시와 타이틀의 실 감김을 Cloudflare 서버에 의존합니다. 이 포크는 서버 없이 같은 화면을 구성합니다.

- 행성에서 만나는 **여행자 3명은 시뮬레이션**입니다. 실제 플레이어가 아니며, 걸어 다니고 인사(👋)에 답해 줍니다.
- 밤 타이틀 화면에 감긴 **실 18개도 시뮬레이션**입니다. 내가 끝까지 걸은 실은 이 브라우저에만 저장되어 타이틀에 함께 감깁니다.
- 서버 요청(`/api`, WebSocket)이 없습니다. 원작 온라인 방식으로 돌리려면 주소에 `?online=<서버 주소>`를 붙이거나 `VITE_ONLINE=1`로 빌드하세요.
- GitHub Pages 배포 워크플로(`.github/workflows/pages.yml`)를 추가하고, 하위 경로(`/yarn-planet-offline/`)에서 두 챕터가 모두 열리도록 빌드 기준 경로를 설정할 수 있게 했습니다.

## 주요 기능

- 1장 "다시 켜지다": 항구, 공방 언덕, 옛 거리와 큰 나무, 연결할 실 9개
- 2장 "구름 목장": 새 행성에서 도망친 구름 양을 올가미로 몰아 돌아오게 하고, 황금 실로 행성을 한 바퀴 둘러 리본을 묶습니다
- 5개 언어 전환, 엽서 저장, 휴대폰 조이스틱과 버튼 조작
- 모든 모델, 캐릭터, 애니메이션, 셰이더, 소리를 코드로 생성(이미지와 오디오 파일 없음)

## 스크린샷

| 1장 | 2장 |
|---|---|
| <img src="docs/screenshots/ch1-play.png" width="260" alt="1장 플레이"> | <img src="docs/screenshots/ch2-play.png" width="260" alt="2장 플레이"> |

화면 가운데 위 "3 other travelers here"는 시뮬레이션 여행자 수입니다.

## 조작

| 키보드 / 마우스 | 휴대폰 | 동작 |
|---|---|---|
| `W` `A` `S` `D` / 방향키 | 조이스틱 | 걷기 |
| `Shift` | | 달리기 |
| `Space` | 점프 버튼 | 점프 |
| `E` | 행동 버튼 | 대화, 실 집기, 연결 |
| `R` | 감기 버튼 | 실 되감기 |
| `G` | 👋 버튼 | 인사하기 (시뮬레이션 여행자가 답함) |
| 드래그 / 휠 | 드래그 | 시점 이동, 확대 축소 |
| `Esc` | | 설정, 창 닫기 |

## 설치와 실행

```bash
npm ci
npm run dev        # http://127.0.0.1:4173
npm test           # 테스트 145개
npm run build      # tsc + vite 빌드 (dist/)
# GitHub Pages처럼 하위 경로로 배포할 때
VITE_BASE=/yarn-planet-offline/ npm run build
```

`main`에 푸시하면 GitHub Actions가 테스트와 빌드 후 Pages에 배포합니다(저장소 설정에서 Pages 소스를 GitHub Actions로).

## 기술 메모

- Three.js(툰 셰이딩과 잉크 외곽선), three-mesh-bvh(충돌), Vite, TypeScript
- 오프라인 모드는 `src/net/offline.ts`에 있습니다. 시뮬레이션 여행자와 타이틀 실을 만들고, 서버 대신 `localStorage`(`yarn:offline:threads:v1`)에 내 실을 저장합니다. 기존 `src/net/online.ts`의 인터페이스를 그대로 따릅니다.
- 시뮬레이션 여행자는 고정 반지름의 구면 위를 걷기 때문에 지형이 높은 곳에서 약간 파묻힐 수 있습니다. 한글 글꼴은 사용자 기기의 시스템 글꼴을 사용합니다.

## 구면 이동과 발자국 저장

[`src/net/offline.ts`](src/net/offline.ts)의 가상 여행자는 반지름 14.05의 구면에서 움직입니다. 구면의 현재 방향 `n`과 표면에 접한 진행 방향 `f`로부터, 이동 거리 `s`만큼 갈 각도를 `a = s / 14.05`로 계산합니다. 회전한 진행 방향을 `h`라 하면 새 방향은 `n × cos(a) + h × sin(a)`를 정규화한 값입니다. 예를 들어 `s = 1.405`면 각도는 0.1라디안입니다. 위치는 이 방향에 반지름을 곱한 값이라 평면에서 직진하는 방식과 달리 구면에서 벗어나지 않습니다. 다음 걸음의 방향도 새 위치에 접하도록 다시 맞춥니다.

타이틀의 가상 실 18개는 고정 시드 77로 생성합니다. 플레이어 실은 `N`개 좌표 중 `max(1, ceil(N / 200))` 간격으로 뽑고 좌표를 소수점 둘째 자리로 반올림합니다. 예를 들어 500개 점은 3점 간격으로 뽑아 167개 점으로 줄입니다. 이 브라우저에는 최근 24개 실까지만 남기고, 타이틀에서는 가상 실과 함께 보여 줍니다. 저장소가 차단되면 새 실이 다음 방문까지 보존되지 않을 수 있습니다.

## 검증 범위와 한계

- README 보강 시 `npm test` 145개를 다시 실행해 모두 통과했습니다. 구면·실 경로·언어·네트워크 등 자동 시험이며, 실기기 조작감·성능 또는 원격 온라인 서버와의 연결을 새로 확인한 것은 아닙니다.
- 스크린샷은 기존 배포판의 실제 게임 화면을 유지합니다.

## 라이선스와 크레딧

- 원작: **毛线星球 · Yarn Planet** by [makerjackie](https://github.com/makerjackie/yarn-planet), MIT License (`LICENSE`). 원작은 Claude Opus 5.5로 제작되었습니다.
- 이 포크의 변경분(오프라인 모드, 워크플로, 한글 README)도 같은 MIT 라이선스를 따릅니다.
- 의존 라이브러리 고지는 `THIRD_PARTY_NOTICES.md`와 빌드 산출물의 `licenses.md`를 참고하세요.

---

# 원작 README (English / 中文)

# 毛线星球 · Yarn Planet

[![Play in your browser](https://img.shields.io/badge/play-yarn.ynot.games-ffcf4a?style=flat-square)](https://yarn.ynot.games/)
[![License: MIT](https://img.shields.io/badge/license-MIT-4fb3e8?style=flat-square)](LICENSE)
[![Made with Claude Opus 5.5](https://img.shields.io/badge/made%20with-Claude%20Opus%205.5-e8505b?style=flat-square)](docs/making-of.en.md)

**Your path becomes a thread.** A small-planet walking game in the browser: carry a big spool across a
pencil-sketch planet, plug the thread into whatever needs it, and watch color flood back.

**你走过的每一步，都会变成星球上的一根彩线。** 一个在浏览器里玩的小星球散步游戏。

[![Watch the 27-second trailer on YouTube](docs/media/trailer.jpg)](https://www.youtube.com/watch?v=EATwc16lWoM)

▶ **Trailer (27 s):** [YouTube](https://www.youtube.com/watch?v=EATwc16lWoM) · [Bilibili 中文版](https://www.bilibili.com/video/BV1xnJo69EHs/) · [1080p downloads](https://github.com/makerjackie/yarn-planet/releases/tag/v1.0.0)
&nbsp;&nbsp;🎮 **Play:** https://yarn.ynot.games/ (desktop and phone, no install)

📝 **Making of, plus a prompt to build your own planet:** [中文长文](docs/making-of.md) · [English article](docs/making-of.en.md)

## About · 简介

You carry a spool bigger than your head across a tiny planet drawn like an unfinished pencil sketch.
The thread lays down along the path you actually walk. Run power from the generator to the lighthouse,
water from the hilltop spring to the waterwheel, a string of lights down the old street. The moment a
thread connects, color spreads from that spot like watercolor and the town wakes up.

You may meet other players and wave with a few preset greetings. When you finish chapter 1, your walk
stays on the planet as one colored thread, and the night-time title screen shows everyone's threads
wrapped around the planet together.

背着比头还大的线轴，在一颗铅笔速写的小星球上散步，线会铺在你实际走过的路上。把电牵到灯塔、把泉水牵到水车、在老街拉一串灯，
接通的那一刻，颜色就从那里像水彩一样晕开，小镇也跟着醒过来。路上可能遇到别的玩家，可以用预设短句打招呼。
走完第一章，你走过的路会作为一根彩线留在星球上；夜晚的标题画面里，是所有人留下的线。

- **Chapter 1:** 3 districts (harbor, workshop hill, old street) and a great tree, 9 threads to connect
- **Chapter 2 · The Cloud Pasture** ([/chapter2/](https://yarn.ynot.games/chapter2/)): a new, smaller planet. Walk a loop around runaway cloud sheep to lasso them home (they won't step over yarn on the ground), then carry a golden thread all the way around the planet to tie it with a bow. Pick either chapter on the title screen; saves are separate
- **Languages:** 简体中文 · 繁體中文 · English · 日本語 · 한국어
- **Saves:** progress stays in your browser; no account
- **Everything is code:** every model, character, animation, shader and sound is generated in code;
  there are no imported art or audio files

## How to play · 怎么玩

| Keyboard / mouse | Phone | Action |
|---|---|---|
| `W` `A` `S` `D` / arrow keys | joystick | Walk 走动 |
| `Shift` | | Run 快跑 |
| `Space` | jump button | Jump 跳跃 |
| `E` | action button | Talk, pick up a thread, connect 交谈 · 拿起线头 · 接上 |
| `R` | reel button | Reel the thread back in 收线 |
| Drag / wheel | drag | Look around, zoom 转动视角 · 拉近拉远 |
| `J` | | Connections journal 连接手册 |
| `Esc` | | Settings, close a window 设置 · 关闭窗口 |

Pick up a thread at a glowing source socket, walk it to the socket that needs it, and press `E`. The
spool holds only so much thread: when it pulls tight, reel in and take a shorter way.

## About the trailer · 关于宣传片

The thread-wrapped night planet at the start and end of the trailer is rendered from **simulated**
routes, to show what the planet becomes after many players. Everything else is captured from the real
game, including four real game clients greeting each other through a local copy of the online server. The title screen in
the live game only shows threads that real players left.

宣传片开头和结尾那颗缠满彩线的星球，是用模拟路线渲染的效果；其余画面都是游戏实录。线上游戏的标题画面只显示真实玩家留下的线。

## How it was made · 制作方式

- The game was built with AI. Claude Opus 5.5 (in Claude Code) did most of the planning, coding and
  integration; five Claude Sonnet 5.5 subagents wrote modules of the first version in parallel; DeepSeek
  handled a few small follow-ups. A person (Maker Jackie) set the direction, playtested and gave feedback.
- The first playable version took one evening (about 3.6 hours). Online play, polish and the trailer
  added up to about 11 hours over 5 days.
- Rendering uses [three.js](https://threejs.org/): toon shading with ink outlines, plus "revival" waves
  that turn the paper sketch into color. Online features run on a Cloudflare Worker with one Durable
  Object class (`worker/index.ts`).
- The trailer is captured from the game with a virtual clock (one exact frame per screenshot) and cut
  with ffmpeg. See [scripts/promo/README.md](scripts/promo/README.md).
- Development happened in a private repository; this public repository starts from a cleaned snapshot.

The full story is in the [making-of article](docs/making-of.en.md) ([中文](docs/making-of.md)). It ends with
the prompt we would give an AI coding tool to make a small planet of your own, and what we learned.

## Run it

```bash
npm ci
npm run dev        # http://127.0.0.1:4173
npm test
npm run build      # type-check + production bundle in dist/
```

Online play needs the Worker. Run `npx wrangler dev` and open the game with
`?online=http://127.0.0.1:8787`. To deploy your own copy, change `name` and `routes` in
`wrangler.jsonc`, then run `npm run deploy`.

## Code map

| Path | What |
|---|---|
| `src/main.ts` | Wiring: loop, input, camera, chapter director, online |
| `src/chapter/` | Chapter data (ids, coordinates, copy) and the director |
| `src/chapter2/`, `chapter2/index.html` | Chapter two: Tuft Planet, the lasso, the sheep, its cast, story and copy (own page at `/chapter2/`) |
| `src/chapter-select.ts` | Chapter tabs on both title screens |
| `src/physics.ts`, `src/sphere.ts`, `src/camera.ts`, `src/player.ts` | Capsule physics on a sphere, transported headings, collision-aware follow camera |
| `src/world/`, `src/character/`, `src/residents/` | The planet, buildings, props and characters, all built from primitives |
| `src/thread/` | The thread you lay: path recording, sag and tension, cord mesh, sockets |
| `src/art/`, `src/render.ts`, `src/sky.ts`, `src/fx/` | Toon materials, outlines, paper-to-color revival, sky, effects |
| `src/audio/` | Synthesized sound and character babble (Web Audio) |
| `src/net/`, `worker/` | Presence, greetings and stored walks (client and Worker) |
| `src/ui*`, `src/locales/` | Interface and the five languages |
| `tests/` | Unit tests (`npm test`), plus the nav grid used by the keyboard-only playtest |
| `scripts/` | Screenshots (`shot.mjs`), keyboard-only playtest, chapter-two playtest (`chapter2-playtest.mjs`), deployment check, trailer pipeline |
| `docs/DESIGN.md`, `docs/DESIGN-chapter2.md` | Design documents (Chinese): pillars, palette, map, chapter flow, cast |

## Online play and privacy

- **Presence:** while you play, the game shares your position and facing with the other players in
  your room (up to 24 per room). It does not send a name or account.
- **Greetings:** only preset greeting ids travel; there is no free-text chat.
- **Stored walks:** a finished walk is uploaded as quantized points on the planet's surface.
- **Rate limit:** uploads are limited per day by a salted hash of the IP address. That counter is
  deleted after about two days.

## License

The code is released under the [MIT License](LICENSE). Third-party code and its licenses are listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The trailer's music (“Carefree” by Kevin MacLeod,
CC BY 4.0) is not part of this repository.

The MIT license covers the code. It does not grant use of the names “Yarn Planet”, “毛线星球” or
“Maker Jackie” as a brand. If you publish a modified version, please give it your own name.

Inspired by small-planet games such as [Messenger](https://messenger.abeto.co/) by abeto. This
project contains no assets or code from that game.

Made by **Maker Jackie**（全网同名 · X [@maker_jackie](https://x.com/maker_jackie)）.
