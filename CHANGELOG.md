# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### :bug: Bug Fixes

- Re-lookup the Arcade game Access Code when the Join dialog opens and no code is active yet, bypassing the 30-minute crawler cache with throttled forced refreshes so pages opened before a code was published no longer need a reload.
- Wait for the lab outline anchor and query text to render (bounded `MutationObserver` wait) before injecting the Solution action, instead of giving up when lab content mounts asynchronously.

## [1.3.6] - 2026-11-03

### :sparkles: Features

- Suggest Arcade game Access Codes from the public `hoangsvit/arcade-crawler` feed using exact game-ID matching.
- Prefill an empty Google Skills Join dialog code field (including open Shadow DOM), support optional `#access_code=...` links and provide a one-click Fill code action.
- Keep Join confirmation manual. Do not suggest expired, reconstructed or conflicting game codes.
- Localize the source-aware assistant across all 13 supported languages.
- Open **View Monthly Labs** at `https://arcade.eplus.dev/#monthly-games` instead of the raw crawler JSON.

### :lock: Privacy & permissions

- Access only the public `raw.githubusercontent.com` crawler host, fetch without Google credentials and cache public game data for 30 minutes.
- Keep `tabs` and `notifications` permissions removed.

### :white_check_mark: Tests

- Cover game-ID matching, code validation, cache/expiry, open Shadow DOM and the Chrome Web Store permission audit.

## [1.3.5] - 2026-10-30

### :bug: Bug Fixes

- [`00ce4ce`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/00ce4ceab549127a0614d3155d7e742649790536) - remove unused Chrome Web Store permissions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d1f9282`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d1f92829de22ac508fb64c421d1be3e0ebc9127a) - remove console output flagged by DeepSource _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`28b833d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/28b833d15acc293ee09f92b3e9a630fc19365dd3) - check built Chrome manifest for rejected permissions _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`f85f2b1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f85f2b1b610633a1382a676651f4225ffe92f7b9) - **release**: bump extension version to 1.3.5 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.3.4] - 2026-10-30

### :bug: Bug Fixes

- Prevent double counting of the self-reported `+10` Bonus Milestone in the Arcade popup headline.
- Preserve raw Arcade API point totals in active-account and legacy storage instead of persisting locally adjusted totals.
- Respect the API's `facilitator.bonusIncludedInTotal` flag when deriving Facilitator bonus for the popup, account cards, and extension badge.

### :white_check_mark: Tests

- Add regression coverage for the API-confirmed 130-point score remaining unchanged after Bonus Milestone confirmation.
- Cover Facilitator/Arcade countdown Remote Config behavior, active timers, and single-card fallback after Facilitator expiry.

### :wrench: Maintenance

- Refactor countdown UI to reduce repeated code, remove empty exception handlers, and resolve DeepSource JavaScript findings.

### :lock: Security

- Update transitive `undici` through 7.30.1, including the upstream security fixes shipped in 7.29.1.
- Update transitive `brace-expansion` to 1.1.21.
- Pin `actions/checkout` and `actions/setup-node` to immutable v7.0.0 commit SHAs in CI and release workflows.

### :wrench: Chores

- Refresh production dependencies, including `dompurify` 3.4.17, `intro.js` 8.6.0 and `marked` 18.1.1.
- Route Dependabot npm and GitHub Actions updates to `dev` so dependency/security changes follow the `dev → main` release flow.
- Bump extension version to 1.3.4.

### :memo: Documentation

- Ship the architecture, agent guidance, and roadmap documentation prepared on `dev`.

## [1.3.3] - 2026-09-14

### :sparkles: New Features

- [`6e34f7b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6e34f7b034e5c682863d0e5ff12837988dfd3f9f) - add localized Bonus Milestone disclaimer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`78063ab`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/78063abd8867eb1ac62660c59095a8110143d7a7) - show self-reported disclaimer in Bonus Milestone modal _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`83e2272`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/83e227236d5c182d77a93c4dccce6045ec94765a) - localize official Bonus Milestone link _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6e209f4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6e209f4592d3884766f56d78a5ffa9c2fea7889c) - link official Bonus Milestone page _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`ce62481`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ce62481596c0636da7fca7cb9137c9109088f2ad) - preserve successful Arcade v3 responses _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a4bf101`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a4bf1015eff6df7bd20fcdbb685ec0bdb3622b88) - rebase Bonus Milestone UX onto dev _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f5fc978`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f5fc9782733d2790169dd8c4d6e08332f35d8629) - address DeepSource bonus milestone findings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a716fa2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a716fa23c6e7f2eb7e57e9d379dde3bf7ae914c1) - document Bonus Milestone service helpers _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4f7f215`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4f7f21561f4f088f3efbd0860f78ce8c240f06fe) - document Bonus Milestone i18n helpers _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`290bfb4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/290bfb4177dc4989d3f4bf67db22d393f2f1a6cf) - guard bonus milestone across periods _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5a51194`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5a51194eac80a974c0fb1209917ac12523268203) - submit bonus milestone confirmation to hub _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fa8f344`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fa8f344daecdaf946159668f34efa5493a2fcd5b) - restore Bonus Milestone toggle control _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`32bc96e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/32bc96e4c902d0f5a844c78601e290a315e83d71) - preserve existing Bonus Milestone UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`639501f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/639501fd9af210f778482ed3765f980a94f78539) - restore approved Bonus Milestone UX _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7e7d70d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7e7d70df657d79bab50cac18e5645c9b5d8a957f) - restore Bonus Milestone localization helper _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f268059`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f268059b9cbadd9504c901ec3daece22df8b5489) - bootstrap bonus milestone control in popup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`176756d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/176756dc83cd85b387029adc0f2c5232e2967341) - satisfy popup bootstrap static analysis _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b610a9e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b610a9e11f757e44b8d37153b6ae624118772d20) - show only self-reported bonus in claim chip _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3fc7cea`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3fc7cea61d568a2c23dca489bbee8d41b61038c9) - keep Bonus Milestone claim at +10 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`550b906`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/550b90617a7b666f3c87293fc6368a40136b8070) - let undo override stale bonus confirmation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`30d8d7c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/30d8d7c59e788917aba6d25c0c4cf3fb7063c761) - correct Arabic Bonus Milestone tooltip _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7734360`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/77343608661b428e19f844dda94425c86a6c5546) - show pointer cursor on Bonus Milestone claim _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a347e41`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a347e4100ed66fd68f5afdd38a813b0b6d88c6fc) - use extension tooltip for Bonus Milestone claim _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`33fe4f3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/33fe4f32576d7b5752e84cc19e62eb08e8e309f1) - move Bonus Milestone tooltip below claim _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`dc8744f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/dc8744fc0b3b3e0e9819d5aa8879d5212cb48e3e) - consolidate Bonus Milestone i18n copy _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e54d85`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e54d85e79f1d6541a50bd34616e01d85708d14a) - use unified Bonus Milestone i18n _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4e03d30`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4e03d302972813b7ef6360bbd99bdbf969c8287f) - test unified Bonus Milestone i18n _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d09fcf1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d09fcf11b939675c6c05218c96836991369a9ffd) - remove duplicate Bonus Milestone i18n helper _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`58e7442`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/58e74420b0c78c74fe6c2e48f7512286862ba2bb) - isolate Bonus Milestone info panel _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c5f807d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c5f807d40a6f8ac9db5fc9a59fe026f4bde0f77e) - move Bonus Milestone copy to browser i18n _(commit by [@github-actions[bot]](https://github.com/apps/github-actions))_
- [`3b84f6f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3b84f6fa1e10a255e587c8afc6e7fa2faeff12f0) - use native browser i18n for Bonus Milestone _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d8dd150`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d8dd15005c5dfb065cd495f8fe84713628b62278) - remove duplicate Bonus Milestone i18n service _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`781037b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/781037b3a77cabb2fafe4e225cf9e835674d3927) - cover bonus milestone period safety _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`acd91a2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/acd91a28b289fb5b07fc604414abb2d1354ba474) - cover bonus milestone request payload _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3b4deb1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3b4deb1ce3e3bbcb7b19c0c8999a0e68e6e2dadf) - relax bonus request payload assertion _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c28d309`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c28d309c010791abf36d5c0ef91016ec1dd32364) - document bonus milestone test helpers _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3299c94`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3299c94765807fb2a3dc59796a8ba43101e8d9a2) - avoid async mock warnings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9f9c583`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9f9c5834461e1836f08c9af767fc487794b3ad2b) - keep Bonus Milestone toggle visible _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e38a58b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e38a58bc62e9c677b1a8e5bf499742b6202a972c) - avoid stale React root between toggle cases _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2424a28`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2424a28e14661df783a9a3efde4be702ec587f7b) - keep toggle regression coverage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`47c490d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/47c490d9766a61c6eef867438e034f2ec6c44727) - document no-bonus toggle behavior _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`eb9bb6c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/eb9bb6c317da623b5e0939302af6017291d7e4ac) - preserve existing Bonus Milestone design _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4880bd2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4880bd2ae622522fd06eaa0fd6f8f0ef464a4487) - remove unintended toggle UI regression test _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5e9d2fc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5e9d2fc441d4fbb9e9724231317f0afae1fdd740) - cover bonus milestone popup bootstrap _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bebfdf6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bebfdf618cca3c7ec04faed3dd4db12f18a7db1c) - keep claim action visible before confirmation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9ef8391`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9ef839106f9860fc70d639e10e1a8efdfb179589) - keep standard milestone bonus out of claim chip _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`12ea18b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/12ea18b41b2eb85d8d2ede4557e7d23339a98baf) - lock Bonus Milestone claim copy to +10 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`54445e3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/54445e342805d194e4e20d33735c6b323eb8bcb0) - cover bonus milestone undo precedence _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6d9a1c4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6d9a1c466d33e5116793a7bf4e715a35b14d5fdc) - ensure undo removes self-reported bonus _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b0d46b0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b0d46b0d7c29813022b42c85f8ee8858feed462c) - require self-reported disclaimer in Bonus Milestone modal _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ed4c2ec`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ed4c2ecc96462533180f2b3d82d40332a663e19f) - cover official Bonus Milestone link _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`465d543`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/465d543b495a8d6b60e1d8fb1de402f5ed7c088b) - use browser locale messages for Bonus Milestone UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`58f982c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/58f982c6f5d6da78b1a2ec58dfd9532ddf857773) - require Bonus Milestone messages in every locale catalog _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f2dd60d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f2dd60d994ac4c6c661809771b0625b2f221f6c2) - require pointer cursor on claim action _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e088a88`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e088a8874238b3487ff109cddd41bdd9d103322d) - cover extension tooltip on Bonus Milestone claim _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`dc24935`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/dc24935eabb1bbe1e5a39eb5da2ee36e89c2d9a0) - keep Bonus Milestone tooltip below claim _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`920c49b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/920c49bee2ed80f9fd9871b5762f5f3df89ac915) - **deps**: bump the production-dependencies group with 3 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`ac08f82`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ac08f82d4ff54626e333b6d5530acb1f278ffd56) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`d4411fe`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d4411fedacb1e0659f44ce4add95783671ce3bd6) - **deps-dev**: bump vitest from 4.1.5 to 4.1.11 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`21e1482`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/21e1482c775030a56eca35ad4315b2c70a6d4f9a) - remove unused Bonus Milestone copy overrides _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4bfd0ea`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4bfd0eab5e3598e8894f809f4cec3afb8c09221b) - remove accidental empty file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ce50e97`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ce50e97ac8041bc115e2e6aeb91550fb5b86ea76) - no-op _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cb1d140`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cb1d14080ed4de00e0ce40d59510c5ac9957f61c) - remove accidental empty file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b124cdd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b124cdd75de6f83faa7f81e2f60bfe5f1c7f7f59) - keep localized official link copy _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7dd642c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7dd642c22ae898c84007c1b20afbfe9402c3232a) - ensure no accidental file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f6d7e1f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6d7e1feb03c42686b95d75b976a1b44b728a946) - remove accidental empty file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3206624`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/32066244cdf3fb0c230e48427d8b5836f5d74ca7) - no content change _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0b1c3af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0b1c3afa238896bbf053c9e8c22bf13b8d58697b) - preserve current link copy _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`931c03a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/931c03a79633919cde9d71a7e240aca8e0f86208) - retain localized Bonus Milestone link label _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`78b2de7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/78b2de7b2332fd822d2c72acd2ad97fbe7b0c5cb) - **deps**: bump the production-dependencies group with 5 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`8c81e40`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8c81e40b49d27373bec4dbca5116d44bacce57af) - bump version to 1.3.3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9484b2f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9484b2fb99b649e0843ac49d38c334022b70ee52) - add one-time Bonus Milestone i18n migration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2995b3d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2995b3d2fc5e8c3d13ec48c91b0c01686b1d7278) - run one-time Bonus Milestone i18n migration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e09fdd1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e09fdd1376d6f6ccff6e42afa5101d94f1a8decd) - remove one-time i18n migration workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`87178c5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/87178c52bf2f94ab80465a1206290a5a62973b36) - remove one-time i18n migration script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`afaa946`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/afaa9467673c979c38d7d0c01af98fe21ab4c264) - remove accidental empty file _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.3.2] - 2026-08-11

### :bug: Bug Fixes

- [`cbef1a3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cbef1a3b6c1f0166748eb4e215de6629e2dd908e) - make Arcade client v3-only _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9e3aeb7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9e3aeb70dd316703c9abc80972cb6053875e6384) - require signing for Arcade v3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6db598c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6db598cb25b2eaad32638eb4f75d86d9e54ad8fd) - validate Arcade v3-only releases _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2c54a9b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2c54a9ba86543980e9552bd059da6fd28e110bdc) - grant host permission from private Arcade endpoint _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`004133e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/004133e700e7bf2412cc78aadd4c81e95763c837) - require exact private Arcade v3 endpoint for releases _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3a04971`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3a04971688b56ffd68504ba0bc90bbf80d1e1376) - use exact WXT*ARCADE_POINT_URL for Arcade v3 *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`e677183`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e67718314aa07d952970e45bbbe883ac725c9f55) - avoid browser console logging in Arcade refresh _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e22b3a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e22b3a036b9f697a32eed217ad8a0def52272a9) - load Arcade host permission through WXT manifest env _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ae86a1a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ae86a1a927433385f94af2ee932a0020b3376034) - avoid new Arcade host permission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a97199c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a97199c92f6cd41327798db8bebaac0f894b4de8) - avoid Arcade host permission in release _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f7e665a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f7e665a8a0480815daa25b109e264575826f3b1f) - restore V3-only flow without new host permissions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a9564bf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a9564bf637f17a5221a8a985b730c25ff268e4a3) - update version to 1.3.2 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f691d1a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f691d1a9eda6840c0419f46dd216e741bec02e8a) - normalize Arcade v3 canonical path _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b284cc9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b284cc99bd8146f6e81c9d8e5cdeb49e0c12a4a6) - keep Arcade refresh errors silent but actionable _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de11615`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de116159134da0395ef09839f70e3770f1448a3a) - allow unsigned Arcade v3 requests during rollout _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f6b95ca`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6b95cac80ace38bfa5a9d0c6a2bb1bc60a2e519) - document facilitator label sync callback _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`10280b3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/10280b34889c56d779774f930865836ef1918628) - cover v3-only Arcade signing _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8ab21e6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8ab21e61b566bff1e9edc7fd4cdd32e0b3411ee3) - run facilitator UI against Arcade v3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`eb1b234`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/eb1b234c2be8c07516e38acb74d6ad6020541244) - remove Arcade v2 references _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bf3b565`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf3b5650b852f065a79da59f160be9be50888934) - migrate Arcade service coverage to v3 only _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d27c4d2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d27c4d2a58212b481d0cf1554742c231bd72e27d) - align Arcade v3 mock with error logging _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d12b5f1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d12b5f1a3965668a4ec88d0dcaa36c923c60447e) - require exact Arcade v3 endpoint env _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2ffc93b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2ffc93bce3af112ca77b5aedd8cac7a837836a95) - use exact Arcade v3 endpoint in Facilitator parity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e7e0b10`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e7e0b10856ce8f84c6e163b0f3c3d7360490872d) - use exact WXT*ARCADE_POINT_URL in v3 flow *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`ba538f9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ba538f9dbdecdb1f0e9fee826206ffdad870ed9d) - cover trailing slash HMAC normalization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e9e843b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e9e843b11a1e41ef5e6e31666a4be54f24d5b08f) - allow unsigned Arcade v3 during rollout _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6829602`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/68296020a8d4d7c05a56df80a31eb3a6b455497e) - keep Arcade v3 fetch active without signing headers _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.3.1] - 2026-08-11

### :bug: Bug Fixes

- [`aed750c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/aed750cf8f2fce41d9bacc39d6f0fbbf2114d6d7) - align Facilitator milestone cards with web tracker _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`979d26d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/979d26d15396e74f58d578b5a2d0edfe63f1c8d2) - keep existing Arcade endpoint env _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a95d2ba`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a95d2bad8f93bee117bce2087d4cedbdb0eb16fe) - reuse existing Arcade endpoint secret _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c1de844`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c1de8443375e3fd49c2ffb25e9a1c5579eac2170) - derive Arcade v3 from existing endpoint env _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`da6f187`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/da6f187aab4e48f720585ef1fa3e53977425878f) - update Arcade API endpoint URL to correct domain _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`f315eca`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f315eca86c8d302b5f74fa62295c4d5c41ccfd03) - keep solution and Arcade endpoints separate _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4a5557f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4a5557f65c53ecdbc5407b8d7ddc7f81aea36c65) - restore stubbed globals after ApiClient tests _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`db34c40`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/db34c40d2301c4ced8bbdf6fa8b79d671163ac83) - cover Facilitator milestone web parity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9feb528`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9feb528363c1a73eceeeb42cd2de031f5123bd19) - align Facilitator progress expectations with web parity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`67e5633`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/67e563363483c5a8a94b3ca0c9cf9784dbb2ebc8) - reuse existing Arcade endpoint env for v3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`30dd6c2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/30dd6c2498c0b935c00471806466be37766c4289) - isolate Arcade signing env from regression suites _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`5378224`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5378224dad34ea8ea4394e895ffbf7084f0d197b) - bump version to 1.3.1 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.3.0] - 2026-08-10

### :sparkles: New Features

- [`f02dd65`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f02dd655b2ff18a9315ddf36410b1d6d216f6aa1) - add Arcade v2 response types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f8489b7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f8489b7090eba4d59dbc38fb2188e99cc368e41e) - use Arcade v2 API for scoring _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`983803b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/983803b015117ec5914a0a4c7150c152cee7bcbd) - sync Facilitator rules from API _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`65978cb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/65978cbf19a85b3a7e8724634ff23cb70deeda62) - sync facilitator bonus labels with API rules _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`20b5b12`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/20b5b1249b95e9b8328291f55c8cd5e383e68ddc) - address DeepSource findings in Arcade API service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`018f247`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/018f247e6d043e49dd74b4f663debc1f9ca2da92) - harden Arcade v2 endpoint requests _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`43912fb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/43912fbf34adda1b6dc5b5626f0f7e7c453a26ad) - sync facilitator badge requirements from v2 API _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f6a019d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6a019d894ac7c79fa0b8a7ee695676a47579738) - stabilize facilitator requirement DOM sync _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c46a7e9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c46a7e9b01a6ba6c2257314a20b150f654132ce4) - match facilitator progress with web tracker _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`117aaec`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/117aaec4e1150c064a8956525ffd0c76464a3411) - cover Arcade v2 API behavior _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`da2957b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/da2957b52ae9836c0c788e821440215b8d98e15f) - update Facilitator scoring coverage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4bda01f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4bda01f6c36dac112bd109dc9134dfa1365011ae) - cover dynamic facilitator bonus labels _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6ec4e72`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6ec4e7263b462355653ac2b65ee710fd620d358a) - cover Arcade v2 endpoint hardening _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de79995`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de79995d63cd3e0ee569a90dc777f1cd62c34930) - cover facilitator badge requirement labels _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`df8c5fa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/df8c5faa719e8ec64fcc20a767192a88a2dd5e14) - cover web-style facilitator progress _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`367535e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/367535e6afc7ef06810d69f2bb5e1cf2c290528a) - **deps**: bump actions/stale from 10.4.0 to 11.0.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`ecc3573`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ecc3573fc2352a2453f979bd21f8bed1c1753eac) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`6b662a0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6b662a09981e9a4291be2a0878d23ef1a4209395) - **deps**: bump undici from 7.28.0 to 7.29.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`87f146b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/87f146b2c9c1ba76ff5d84b1bce55f1cd5b3a843) - **deps**: bump dompurify from 3.4.12 to 3.4.13 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`6f50301`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6f503010ee18d3b480534c34b500ca770a025a96) - **deps**: bump the production-dependencies group with 3 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c197a67`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c197a6799cd44a351247378723524d976ab91b4f) - configure Arcade v2 endpoint _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7d62aaa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7d62aaa795d7d5f45925fddb8d1c367ae944bd24) - update version to 1.3.0 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.15] - 2026-07-29

### :sparkles: New Features

- [`494ba63`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/494ba63915191698474d79224e1f6ed49245061e) - add React Doctor skill and related documentation for code diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7f6db25`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7f6db254b786a73a47a95e0896962e6c28bddf8a) - enhance PR labeler with fallback label for unmatched areas _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`39b10b4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/39b10b45fa262c8abffe8ad4041d75c5e18d5bc3) - add workflow to create repository labels _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`62b395b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/62b395bab264264692821e941bc46e7e2130cfcf) - enhance PR labeling workflow with dynamic label assignment and author syncing _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4c605d2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4c605d2e73f202bbe4e3ad003da949868dbf5d5a) - add workflow dispatch input for manual PR labeling and improve PR number handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3c77168`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3c771682b1113b51e65ee90fa14a26cc9ba246a9) - restore v1.2.15 changes on dev _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`7f5fbf3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7f5fbf3dcca09b3778b520db9aa4eb9d73f07949) - add optional notification service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`66878b9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/66878b915b059b07a439a6c04b271ac028b4a1d7) - add notification settings toggle _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e8c8e8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e8c8e8ded034866ab0d8fd7426381e7a0737671) - initialize notification settings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`75ddf8d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/75ddf8dec564488e61cbbeb842c9cea2aeeff841) - persist notification preference _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2a5f0af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a5f0af0dc1443dec016821c9e2abc06b0010d2e) - declare optional notifications permission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8af4a2e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8af4a2ef59a3c57bcb0a7d8d386f720e86b2dd95) - improve account creation experience _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`be45bab`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/be45bab6fa64d5a24c0c0a110a9da07491d73718) - initialize improved account creation UX _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2a1c044`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a1c04428c8dbd5d51b9c3e4b23d6cf03ac89be7) - **tour**: migrate guided tours to intro.js _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7b5c586`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7b5c58654671ff02e3276849c8ae01443bf9629b) - add changelog notification preference service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4d9f7ad`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4d9f7ade1432301663a69862ff0faabc01029d71) - redesign notification preferences in options _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`23ac218`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/23ac2181cfde704b333670329fd29045364cce62) - respect changelog notification preference on update _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`653591a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/653591a89de6c3dec69c5e5fbe87444b8c0b8629) - allow disabling update notices from changelog _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e7623eb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e7623ebd1c186ce70f334723e0c224f852674fba) - initialize compact mode mirror through service _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`505fbee`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/505fbeeece51fae5e575c25f8dafd6d6c6abed0e) - address CodeRabbit review findings _(commit by [@eplusdev](https://github.com/eplusdev))_
- [`17a263b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/17a263b76a661ccffeac6c5478e087a8b457e35a) - align sanitized markdown link behavior _(commit by [@eplusdev](https://github.com/eplusdev))_
- [`fbd545b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fbd545b7fe7b84bcc9062dc4cc6073a934610a2e) - address DeepSource JavaScript findings _(commit by [@eplusdev](https://github.com/eplusdev))_
- [`f6406f1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6406f16d6b2040e334ad933e576ea620a7e6990) - address CodeRabbit source review findings _(commit by [@eplusdev](https://github.com/eplusdev))_
- [`d86d295`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d86d2955aab3b3a62510b88a95b7235058348204) - paginate PR files in auto-label workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`53f0900`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/53f0900043f02e946885a1d0e542740f6faf7a76) - keep GitHub Actions while reverting v1.2.15 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`136116f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/136116fe93be383568ce13760d56d0e7cae0c765) - retain critical security and compatibility fixes _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`7cfa048`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7cfa04847b8fde9c3803df9c8a6033b8f351302c) - address remaining PR review findings _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`a2479ce`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a2479ceb5670b38ebfb453733ed4a775efa50ba1) - prevent duplicate search queries and recurse shadow roots _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`54a0325`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/54a0325f03e9fdbfbbf89ca2e5f4a760bfc9da06) - address DeepSource JavaScript findings _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`bef87d7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bef87d71cb7559ab390d45233f7f62209417dde4) - validate popup profile image URLs _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`188a83e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/188a83e918f8f125b90875e2134d911ce959bdbf) - validate popup profile image URLs _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`0127b60`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0127b603533d99da280d98c01a6924fcc8914aa4) - repair popup avatar URL validation _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`b22d78c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b22d78c925e3b65e1c0b692d65338ecf291ede45) - align notification permission types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d96abfc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d96abfc51325dde1ebd107cc5161b6b0a87a1cf6) - support typed i18n message lookup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`343e5c2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/343e5c2dbc75549fd2e9c33cc90e6751fe14beae) - isolate notification service browser mocks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5c609e0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5c609e0dee66292feb19511d2cd5ebb321e3d1ee) - address PR [#182](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/pull/182) review findings _(commit by [@claude](https://github.com/claude))_
- [`2a4efe8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a4efe8f3c0503b8cc8d2d6d3ba44a5e6541fd7c) - check correct remote config key for Facilitator Program _(commit by [@claude](https://github.com/claude))_
- [`52b22aa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/52b22aad282304fc9112e466d6282b0803b4de14) - address Qodo review findings on PR [#184](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/pull/184) _(commit by [@claude](https://github.com/claude))_
- [`9d13894`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9d13894bf2a3289fc5c75edc99c49f4ab08da1f8) - address functional bugs found in full feature audit _(commit by [@claude](https://github.com/claude))_
- [`1393207`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1393207af4c8f389e8a64ad3ef877e53a32da6d3) - make back-to-top work with dynamic lab scroll containers _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5768f95`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5768f95680ccb799e76f7241b1cd1d01711cbb66) - address Back to Top review findings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8699879`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/86998799302affd35bcf4deb2c36e9e6415db341) - adjust back-to-top button position and z-index for better visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d5d240d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d5d240db38d70d412c7b1389d6552ec010578643) - adjust back-to-top button position and background color for improved visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`548f70b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/548f70b0cf35f72eec4bcade4f1beaca9d531bb6) - centralize notification preference reconciliation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0ba39fc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0ba39fcf2ffb89bcfeeb03d794defbcd92449938) - wire notification toggle to service and emit confirmation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`49dd1af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/49dd1afa3cfdd9d45dcd2d91b19d2b4dc3c36186) - rescan containers that become scrollable asynchronously _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`68c2500`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/68c2500a773ab226fdad59f1f4fb26c9a067622c) - use browser i18n in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c2a5f44`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c2a5f44b0043f0b76233e6b87b62b018cfafbe69) - improve notification toggle accessibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`551b589`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/551b589b45ae0f53df068115a7efef353fead05d) - stabilize guided tour lifecycle and types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4821cfd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4821cfdaaee3033b1a90c9366cf257b6075316e9) - satisfy typed i18n lookup in options _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c38b815`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c38b815891699ce1749f8833aa4ef79979a36003) - fail closed when update preference cannot be read _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`73325d7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/73325d7d0e760ad7e9240aea103ffd9f5d5e50be) - localize notification preferences with existing keys _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9ca35e9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9ca35e9ae940b0196e067619a9548cf1a50357d0) - render and localize changelog update preference _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fc92070`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fc92070c40408ef1f0818b67c7c5d3d22441792a) - delegate badge refresh to storage service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`803e21e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/803e21efaca1907b5f2c88418ae19967a17bbfb5) - bootstrap popup size before first paint _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1237309`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/123730979e22f56f8744475e5c88c1935e904c9d) - cache compact popup state for synchronous startup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2bf3b60`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2bf3b60b39cfb8771a71dae9e8a9eed1a0ee72c3) - keep popup pre-paint bootstrap minimal _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`34e6bb6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/34e6bb6b7573efd997fc54ff114431e3f44be315) - sync all compact sections before first paint _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6aae977`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6aae977c3e7f851e270bb3fbafaa04a0989c43f6) - use typed i18n message keys in account creation UX _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`88c194a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/88c194ac23ac40a720c81d00bb17171994693280) - address Qodo account creation UX findings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8a2d2bc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8a2d2bc692c4d69bfecbdeb4e73879b3ef2bdd0d) - use autocomplete attribute for TypeScript compatibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d370395`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d37039515a567f509525a145b013cbf6bf2a57e0) - show invalid profile message for missing user name _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a02ae8b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a02ae8b47c140a22516aa77728c01aa0afe41093) - polish guided tour tooltip layout _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f6f2536`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6f2536ed1ab3eb775cf047d536535379e0688f5) - simplify and properly scope guided tour UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`645cadb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/645cadb870d6e2327b5467f237741bd9eafa3844) - add notification section title fallbacks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c5f7e47`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c5f7e471f3720b4f11f180f382e3c8e457a81fe5) - use existing locale keys for notification group _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cef5fa4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cef5fa44a5535770e43f2667b543c81537666660) - localize notifications section for all supported locales _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d5e5a3a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d5e5a3afa63cf12a14f82ba6baa157cf9384df72) - **i18n**: localize notification section via locale files _(commit by [@github-actions[bot]](https://github.com/apps/github-actions))_
- [`657267a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/657267afbfb8dfe995bdcc8cf378e85b026790ea) - show feedback for changelog notification toggle _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`447c844`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/447c8440373e3e5ea434ee489c465d6a810333db) - open changelog when update version metadata is missing _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`064f63c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/064f63ce12ae5a48852883f34333d40791ee1416) - remove redundant title attribute from help tooltip _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`02a4b88`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/02a4b888b058a0603c9932fbddee4e7bf3d915c8) - prevent compact mode mirror initialization race _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :zap: Performance Improvements

- [`0c7a64d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0c7a64d74ca08312dc99725d5ba594b9c71649a5) - reuse active account snapshot in options UI _(commit by [@eplusdev](https://github.com/eplusdev))_

### :recycle: Refactors

- [`ad4cd4f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ad4cd4fb545dfe0797f7f94648c54553fef65a1c) - reorganize service and component imports, remove unused files _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0ba6274`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0ba62744d2d8a677534fbb7450ded8924bb5ca2e) - optimize style assignments and improve asynchronous data loading _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e876151`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e8761517f830fedc444a2cffb9ce8b82ed5e3809) - streamline code by replacing duplicate logic with cleaner implementations and enhancing readability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c1e59b5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c1e59b5026c7b7a4a4e07860f8d53be91376fb3b) - improve attribute sanitization in sanitizeMarkdownHtml function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ba6085f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ba6085f9d51db02a0c5c0900a7eba25c5df0fafe) - update branch triggers in CI workflow and enhance attribute sanitization in markdown service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`241f06b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/241f06bb8ffad627725b15c43ece9795bc88b159) - optimize attribute sanitization in sanitizeMarkdownHtml function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cd3a289`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cd3a289786453816fc4881f036c2ad44de8f2bef) - improve GSP ID extraction with multiple fallbacks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c94d0ee`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c94d0ee7d615af4560664c8a19eb8ecb51875acb) - initialize robust back-to-top service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`65cf4ad`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/65cf4ad2c2636f43100ea45acc79ae3e42fecef2) - remove duplicate back-to-top implementation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`783dc9c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/783dc9c3a6fcba44a2135565e7684f2c597ee7a0) - move compact preference synchronization to service _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`11f1850`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/11f18505b3409be3785663c10421f32013f0188c) - accept removal of unsafe markdown links _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9ec4960`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9ec49606f89d27b20f09f33122e1863f789d533e) - fix markdown sanitizer fixture _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a743bca`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a743bca9b14ff006ba9d708eea6a181b4773efce) - cover optional notification service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fde74bb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fde74bbf381e7e9bc385a1af16b7fd34496b76d5) - type notification permission mocks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`74af841`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/74af84129ad9236241ec21b7b1b65d15b68e9b88) - fix notification browser API mocks _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`ceb74a0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ceb74a0c3e38fed7177d328bfa504c775a758fa7) - **deps**: bump the production-dependencies group with 3 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`b585127`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b5851271147c0892e4c002efee19fff67bfb331e) - **deps-dev**: bump vite from 8.0.10 to 8.0.16 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`edd8994`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/edd89945a5ad1a5195f21cd4b98880c80f77504d) - **deps**: bump form-data from 4.0.5 to 4.0.6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`612c1d3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/612c1d3287dd843ef8399193f3261b50efe9e7e2) - **deps**: bump protobufjs from 7.5.8 to 7.6.4 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`7d8a363`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7d8a363cccbc151f3e6ff21b1ba0e00573e3eec6) - **deps**: bump undici from 7.25.0 to 7.28.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`16e93c0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/16e93c077d9fdd1a2b2dfed760648043d2b4a7f3) - **deps**: bump actions/checkout from 6 to 7 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`8718e07`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8718e070da5d636c1f5598dd1ef68de8b43971a4) - **deps**: bump firebase in the production-dependencies group _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`1191976`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/11919760fa22ec42798701712405a99a9f361458) - **deps**: bump axios in the production-dependencies group _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`848a55f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/848a55f840d8a036cbd7afae97010e26b78e3a0d) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`4c4f3bb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4c4f3bb01e9ca205f6f99ae0a38f3544ffd45320) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`666f354`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/666f354932a1a5c5bcbe90056dbdc105d86fe470) - **deps**: bump websocket-driver from 0.7.4 to 0.7.5 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c478a85`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c478a85ecadd6f278f1036a8af7247bac7c205be) - **deps**: bump actions/setup-node from 6 to 7 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`578bbff`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/578bbffef260270cde227f817421a324bcf6e230) - **deps**: bump the production-dependencies group with 3 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`937d1a2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/937d1a2b556dd76a218f8da55e8b01fa1fe4a683) - **deps**: bump protobufjs from 7.6.4 to 7.6.5 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`7e482cc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7e482cc7836d8594e97ba517b6d7d9d7fc1bec83) - **deps**: bump brace-expansion from 1.1.14 to 1.1.16 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`d150221`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d15022193bce8b0a1b1541e444af798bfd758a41) - resolve dev-main conflict without restoring unused code _(commit by [@eplusdev](https://github.com/eplusdev))_
- [`205680d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/205680dc844dec69524d7a6d155c475b9c8297a0) - apply CodeRabbit fixes for PR 178 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b7cd10c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b7cd10c675af3db941ce84d1bfdb091c766441b9) - sync main history into dev _(commit by [@eplusdev](https://github.com/eplusdev))_
- [`d023a9d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d023a9dbff68b28a0e3ecbb220a6d7f7871888f5) - apply PR 180 critical fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`16eac89`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/16eac895db6b6aff42bf71239771893a94d87934) - apply targeted PR 180 fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5c8abdb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5c8abdbaa153d7d2ec92512280840599ad78ef66) - trigger targeted PR 180 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d064d30`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d064d301f06259de027c6212eac2d333b271f588) - trigger PR 180 diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ca447a3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ca447a37e11bb1ce8353a3a28e3b7f6d9922e03b) - trigger PR 180 error capture _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de5bdf8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de5bdf82b37136e2e05f99f24e908a7c9baf0e31) - capture PR 180 fixer error _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`ec27b72`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ec27b72dfb7ec1cc29475b8e3822fb85472a5236) - trigger corrected PR 180 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`514a387`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/514a387519e5af72571290bf230cde763162faf3) - trigger simplified PR 180 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`15fdbb5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/15fdbb520579712fdbfa2dcc217c5c852af1d4e2) - trigger simplified PR 180 diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e7b683f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e7b683f25ed44ce795837522e08f5fdca9cc1266) - capture simplified PR 180 fixer error _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`941c51b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/941c51bdb913166679af9d3a5032f4f6d7a73c93) - trigger regex-corrected PR 180 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1bd98a1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1bd98a12892c2e90170d42e06ea711c05ddb01bb) - retrigger PR 180 fixer v4 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`544e845`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/544e845c0bcf863666b534c7991eb79486899994) - trigger PR 180 validation diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`29889d0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/29889d02635d86abb3aef98efb92626df3202e3b) - capture PR 180 validation failure _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`f8f65d1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f8f65d1d9f7e7612b0a556d8e49487ccfbf08895) - trigger Node 24 PR 180 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`607e17e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/607e17e99ebca044962e5654c7e916fc8ad50bdc) - capture PR 180 validation failure _(commit by [@eplus-bot](https://github.com/eplus-bot))_
- [`1745fb9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1745fb97b7fb1c5a09fc69a8eea82593e00c56e8) - remove temporary PR 180 workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d057cb2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d057cb2aa4944b9684c4dcd5984bbe4c4e9f92b7) - remove temporary PR 180 workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0c98f20`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0c98f204e32d4d70720df3fdda59908745f7e846) - remove temporary PR 180 workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`eb29007`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/eb2900712436ed7d27e84daf826783630c8f8324) - remove temporary PR 180 workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`64966a1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/64966a19ed54f415429bf29155a1ec52e110b29e) - remove temporary PR 180 workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e797bc9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e797bc992c712eda2d31d537c78e2edb6a75b1c4) - remove temporary PR 180 workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`75ffc90`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/75ffc908912e680c8c2519e8817c59d6e43ed977) - remove temporary PR 180 diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`66b8485`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/66b848504e0a142332b3585bd256aa8a249d2707) - remove temporary PR 180 diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b466007`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b466007896acce185f80d173559f1878a45ed1bf) - remove temporary PR 180 diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e49fdaf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e49fdaf5be6248d8cd9998c97a89c11d2925f49a) - remove temporary PR 180 diagnostics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4382222`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4382222d6b758c03d842250c8dc9d43ceef874d2) - trigger final PR 180 fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`81c1e31`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/81c1e3113f61d9d414cd80a6245f94d2f33cd9e4) - remove temporary PR 180 finalizer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2ca9362`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2ca9362fd0d0a74acced6f3e6280622a5f4d3dc8) - remove temporary PR 180 finalizer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4ed0238`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4ed02380e9c60759fded9ade12a9367568b1ebe4) - sync final main cleanup into PR 180 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`76a7a2d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/76a7a2da9025a62f87bfa660d6d4c00c2e2f9ea3) - trigger remaining PR 180 review fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b820434`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b820434581894e67caff18596812f97421e7177a) - retrigger remaining PR 180 review fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8feccd3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8feccd3550a0853adafe6995de9e95c3a160bcd1) - remove temporary PR review trigger _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7ee3d45`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7ee3d4537849e32e77482d75df12ecac18f3ad65) - remove temporary PR review trigger _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`59887bb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/59887bbbe7f4dbe2af70b6303bb68d697e5a665b) - remove temporary PR 180 review workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3642dcf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3642dcfb92477800036162d50a69c97f76358eda) - sync final review workflow cleanup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d8dbe98`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d8dbe9810a1e7c946e4e97e888df8f8255f5d914) - trigger PR 180 search fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`436e848`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/436e848fc55e4dbc97e8171cc26b1c0726e0fec7) - retrigger PR 180 search fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9c9b111`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9c9b111edab7d7adbecf4fbba565d6f1f5e3866d) - remove invalid temporary search workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`92c79f9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/92c79f98d5c309c1359d25a6245a996f0c01099f) - stage PR 180 search patch _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cf377b3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cf377b3c643e07a3c14028074656583020be702b) - trigger PR 180 search script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2855878`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/285587848d9b6b21384b009c622852fbd58a66c4) - remove temporary PR 180 search workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`192b303`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/192b303b8bfb2aab51c1b099b7bf2cca9447277f) - sync final search workflow cleanup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`38e0c77`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/38e0c77c2e6590fb08e94bc8ec686f75e2d2a11d) - remove temporary PR search trigger _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`104a099`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/104a099ed5e5915f567cea0987ea1dbd1d3481d0) - stage DeepSource fixes _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1a005b1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1a005b15debb7d613489f8c6d3549a2fd9887a05) - trigger DeepSource fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d2ca8a2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d2ca8a2ef814215898cf058c50e48843a1b5f7d7) - remove temporary PR 180 DeepSource workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a051fda`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a051fdabcc70aaec98ca38634e072f81940998d8) - add temporary dev restore workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c9f7b4a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c9f7b4adc771ee91ae680b81aa92ee0de49b5b70) - trigger v1.2.15 restore on dev _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e1e00bf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e1e00bf400795b8bcf9c4c44df2c1b47a45fe74d) - remove temporary dev restore workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`99f6a70`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/99f6a702f56fea5d05214ce0ba49aa255355b8a3) - trigger PR 181 CodeRabbit fix _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3c29eea`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3c29eea5fd1250784b59b7617063721bcc08e890) - retrigger PR 181 CodeRabbit fix _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c797c55`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c797c55917b1e38a01e453bae4f89274ba956104) - run hardened PR 181 CodeRabbit fix _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cb0cb63`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cb0cb63a3a567d11ac1885ea8f2428c7d026fabd) - synchronize PR 181 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2b487c7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2b487c7369781aef7be6de901b3b05909973a587) - trigger trusted PR 181 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ebcc930`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ebcc9306b3a0725ada16a4cfb23de051a8a6a809) - remove temporary trusted PR 181 fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3f00fe2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3f00fe2905d579013ac237a196ad005580a4e8b2) - trigger PR 181 avatar syntax repair _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d7bd062`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d7bd062da6e1b7dc38c0ea0e4300c4ce93250685) - remove temporary PR 181 syntax fixer _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f41e814`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f41e814a73c8cd4b9bf21c336c4fdb22db9dd38a) - **deps**: bump actions/stale from 9.0.0 to 10.4.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`a5dc039`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a5dc0390d5030311429baa211b8bb85bcc6c95f7) - **deps**: bump postcss from 8.5.15 to 8.5.23 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`fcd5958`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fcd59589137cf4a6852ce05d1cf46699b339db41) - **deps**: bump the production-dependencies group with 4 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`bae2894`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bae28943a792d3d238c6b699ace75fa954c932a7) - remove temporary file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8ab1e84`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8ab1e844ffabe8db1f4257f1820d61701bbc5b03) - initialize notification preferences branch _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`013972b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/013972b4b4b0cbde614232db5c53759374165031) - remove temporary branch marker _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`04adfc0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/04adfc06de252d0a16bf25fcff67e487dd133a69) - apply notification locale keys _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c19e09e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c19e09edf893f4c05feefd95f023b409c87a9fc5) - apply changelog preference toast _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`737a56e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/737a56ee6d184b9546dd8110318a7944b3dbd252) - add temporary workflow to fix PR 190 review issues _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9b90b42`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9b90b423460f6cf433eaec3230b08020af6080e5) - remove invalid temporary workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.14] - 2026-06-12

### :sparkles: New Features

- [`c4a5553`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c4a5553324d2cbbd7254f1fa21d35be158a192fa) - add nickname preview functionality to options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7dd585d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7dd585d57b73496c71a18c203dc339651c1acc4c) - implement collapsible markdown content with toggle functionality and smooth transitions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c1df606`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c1df60642b15929d537e65a21be15312c582846c) - add arcade milestones configuration and update related services for enhanced functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bf78634`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf7863403531c16cda12d552efe4d51ce82ca848) - add prize pool information display and tooltip functionality in popup UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3ee1c68`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3ee1c68bb907f44aac648831129306e3a61fc77a) - update arcade milestones handling to prioritize environment variable and improve error handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7940dab`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7940dab057264bd48a8eb05c733d0f697a894b4f) - add prize pool related messages in multiple languages for improved localization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c21fb3c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c21fb3c9c1c33e858abe3d044191acdab9d8da3b) - update prize pool messages for improved clarity and consistency across multiple languages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`59fbc30`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/59fbc30ddaf832ea6b4a513bb630ce31a892565f) - add floating back-to-top button functionality to UI components _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`07d44f3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/07d44f3ac4f57ad007eb146586ae17e006d0a381) - add forceRemote option to Firebase initialization for consistent remote config loading _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7f414c2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7f414c2cbbc830c60b0c910cae7a74b495f7c8b2) - refine Remote Config handling to separate fetch throttling from remote/local selection _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`30afb33`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/30afb336af37c66a66c778331bf5a2f8c43d15c0) - update Firebase fetch interval to improve Remote Config update frequency _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`5a674d2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5a674d2017b60a463d809ade7a6615a4720a3b17) - enhance arcade milestones loading with validation and fallback defaults _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`604fecc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/604fecc1ade6223662279e5a39cc2fddd501ddcc) - improve type annotations and variable declarations in markdown toggle module _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`747ff84`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/747ff8435da3e6692786023ec3c7b9349dc9091b) - streamline variable usage and improve type safety in markdown toggle module _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`77addc4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/77addc4323ff3cfa445a548ca2ae7accb12bcc7d) - enhance i18n message retrieval by using globalThis for better compatibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fe0a55d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fe0a55d729603e98412ebec2dadc907e98540159) - implement memoization for Remote Config fetches to optimize network requests _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`47cc4b3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/47cc4b3960ce522840411c2ca3e099a3c04f3f48) - improve i18n message handling and streamline type assertions in markdown and UI toggle modules _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`27fbda8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/27fbda8553901d1408464b99d6cf965b78d42b36) - streamline badge and search feature toggle implementations for improved readability and maintainability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f3f61fe`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f3f61fe56d242284998526873ed5648ac0a5f9d7) - improve code readability by consolidating multi-line element retrievals in uiToggles.ts and updating title element in index.html _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8153779`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/815377972080801a788ae433d9ea310e741c87c7) - enhance code structure by improving function documentation and consolidating non-null reference creation in nickname and UI toggle modules _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`6ec7b0f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6ec7b0f95b5b0440016077261b87ff32f25f0a09) - **deps**: bump the production-dependencies group with 4 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`4234a8f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4234a8fa14a66f66b7c03d3647036cb4764f5ba6) - **deps**: bump the production-dependencies group with 3 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`51e6997`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/51e6997b10df13112d17d28ce8f96a2f2dc7e298) - **deps**: bump @grpc/grpc-js from 1.9.15 to 1.9.16 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.13] - 2026-05-30

### :sparkles: New Features

- [`160845b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/160845b9c97b0e63e435c2b251e5f7aaddb0ab5f) - update search functionality to handle course ID extraction and year prefixes in titles; add tests for new matching logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`857fba9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/857fba94290c37a43179ba7aee6157f991612fb9) - implement API client for solution fetching and lab page service for UI integration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e60b705`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e60b70541c219d1df85888e0cbdcf19392834199) - add UI components and localized labels for lab solutions and search navigation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4b2d654`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4b2d654b200be8145d985f3c8a9ed2c850c26941) - enhance UI button layout and styling for solution elements in lab page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0f7ef77`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0f7ef777c063af54da2e04dd7b4270803d0d4982) - implement floating back-to-top button functionality and ensure its presence on the page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6cee02e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6cee02ed85a7410071f6f67ce2db3575149faf3e) - add error handling and logging for malformed URLs in LabService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4b4288d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4b4288d9d1719a10c293d2e5539d08d28a2e24c2) - add "Back to top" button functionality and localize messages in multiple languages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`19ced13`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/19ced13e32490719b54608af0db4e260acd879a6) - add direct course ID match optimization in search results _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`182c0ee`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/182c0ee3a9e486168a25f759c65ec02a65194dc3) - add support for configurable preferred search engine with localization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f14767a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f14767af682163e3de6f68a8d90eacb84cc32484) - **locales**: add scripts to compare locale files against English _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`95bd021`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/95bd0218afcbdfffa14a210e64facb00e09add2a) - **options**: synchronize search child controls with main search feature toggle _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3e0911a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3e0911a6ee26d660fd513f91ef8c39aa6ffc9072) - **search**: add support for preferred search engine and enable Eplus search option _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`3ccb226`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3ccb22666581417f2476f37cd7101661483d0459) - simplify conditional checks for element styles in UIComponents _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e25c688`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e25c688250841cafb0dffbf758d89c76dd51a07c) - replace void 0 with undefined for better clarity and consistency _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4a763e2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4a763e2be7b5701586aa93154d0cc7a5c019551a) - **uiComponents**: improve error handling for UI element updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f6040fd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6040fd7a9ac089937bcd783f28107fe92a1fa08) - **background**: improve error handling by adding comments for ignored errors _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d15e234`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d15e234a15c19abbb9a8860a907b67ba87e7a43b) - **tests**: update expected title in SearchService.getLabTitle test _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`39a2aa1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/39a2aa15276bfb16a343bdcffb39132f2e511090) - **search**: improve error handling in isEplusSearchEnabled function _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`b6358f2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b6358f2f44c1abf3b5f6d1d755530d6e3ba15ecb) - improve readability and documentation in UIComponents and LabService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`887d0ef`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/887d0ef9ba74128fea59342d325ae687a8d4e2bc) - enhance search result handling with improved filtering and fallback logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6397187`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6397187c88d56af29302d011d6a69cdb9a060ce6) - enhance search functionality with additional methods for result handling and filtering _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ecf08cd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ecf08cdf6ba0b67ef8bb2e0fd1462367c222e4df) - optimize course ID matching in search results for improved performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b352f34`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b352f34269647788e7c8f4762537a79d8e1ee443) - adjust search query construction to prioritize title over GSP ID _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4d8baf8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4d8baf833d5e893295b7b0fc6cdbf6dbe39a92d8) - add documentation for getFuseResults method in SearchService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de16ed7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de16ed7ddffa5078bf21e016f65a305034e800ee) - implement findBestMatch method to return both URL and title for improved search results _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6b14cf1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6b14cf15bef3ac543141de3338a058632b21533a) - replace hardcoded Telegram support URL with a constant for better maintainability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e8f9275`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e8f9275595c34978b9b7dd3b2e09358491ffd6c4) - remove deprecated searchOnGoogle method and enhance title extraction logic with shadow DOM support _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`46d8a00`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/46d8a001f014c66d0515f9a327d172301f79f8b9) - **badge**: remove async from badge handling functions for improved performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d24bf7a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d24bf7a1e6d8d7f207e2a82ae05f67de215c56f2) - **tests**: rename variables for clarity in SearchService tests _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c78d7e6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c78d7e611907ce5f44e508739d8ff701fb1e17c5) - **search**: use optional chaining for safer DOM access in lab header _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d914828`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d9148283da1387754b2d91f7620853d87a74c1c4) - **search**: improve shadow root access handling with clearer variable names _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`503e484`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/503e484582ce77cdfcde5497ab52db4234fd8bd1) - **ui**: remove unused ePlus search button from UI components _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`aeefab1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/aeefab17a3ce61568cc0ebba64225c2ec3678b37) - add shadow DOM specific tests for getLabTitle method _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`152debb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/152debb8d380f49c65d574c6a28692410bcd6506) - **deps**: bump marked in the production-dependencies group _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.12] - 2026-05-21

### :bug: Bug Fixes

- [`2fe9688`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2fe96886c05defd59afcde0253e9ec42e8b649d9) - revert version number to 1.2.13 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0aa01f8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0aa01f8d260a347d026d585962da2212fbb1b5dc) - update expected result to be empty string when no elements found in createCombinedQuery _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a684e7d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a684e7df0504a90c1c2bb44b2ed9b3c1f3460dc2) - handle undefined URL in findBestMatchUrl test case _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de6c41e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de6c41e99f550e986b47ca7aeef6769f643a7776) - revert version number to 1.2.12 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`352660c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/352660ce9614e0364f0947911dbc9c5c469cd372) - replace console.log with console.info for development logging _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cafaea7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cafaea72f7108457a01232710901f6ddd0ea6d68) - simplify posts fetching logic and remove pagination _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`da1cf4a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/da1cf4a8679201bd0010962fee4691a820d9f32c) - update development environment checks and remove unused parameter from SearchPostsParams _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ee8bad3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ee8bad365d9e89a67c4fb3bb3bc3e708ce3a793b) - improve comments and variable naming in LabService for clarity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0ce1370`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0ce1370cdb69c0c309d2e72594d8f50007588ccf) - standardize margin styles and enhance URL validation in createSolutionElement _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cee45a8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cee45a83e7ad2104986ed1b3cab869bbff9dc00f) - replace direct DOM access with SearchService for lab title retrieval in search functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e6dca7a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e6dca7afa41809be6111cf484ea19600308eb463) - add null check for safeUrl before opening in createSolutionElement _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ad4d248`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ad4d24820543a2e8a49b258a4bb081f292156942) - wrap solution buttons in <ql-infobox> for consistent UI structure _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`086ccf4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/086ccf4675b2b4baef0acb60ae02159e056688bc) - replace hardcoded REST API URL with environment variable for improved flexibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`50cb892`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/50cb89239781e606dacbcf6e1b17d56f05cad4db) - remove redundant margin styles from loading and solution button elements _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`649519f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/649519f871094f20db807b9f06a3739a0a443ea8) - **deps**: bump axios in the production-dependencies group _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.11] - 2026-05-14

### :sparkles: New Features

- [`d8a6461`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d8a64611409372f0fb4c9b7608935f3b3e2366c7) - implement theme-aware popup styling and backend service structure _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`68613fa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/68613fa1ed2147d338303cd1cfc811b102c74f67) - implement theme support and custom styles for popup interface _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1d02a9b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1d02a9b82932bb2dfca4a8268a3bc5f968c3f9de) - add Apollo Client service with GraphQL query support for fetching publication posts _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`6046d20`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6046d205279b056128b92455fe2e3d181becd47f) - update Hashnode solution search API _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`0b4a9f4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0b4a9f408b11abf1bf62f9cb1b2c628e91cb2386) - **deps**: bump axios in the production-dependencies group _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`19a7884`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/19a7884db09b13694df5be138e3b1e886cedfcd9) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c0a6067`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c0a6067e0d71293c1e5831ea7aa3926a11da7ae9) - **deps**: bump the production-dependencies group with 6 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`2668c1d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2668c1d1b49cfc203ae41d0bb89d8329cfa697b0) - **deps**: bump @protobufjs/utf8 from 1.1.0 to 1.1.1 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`867784d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/867784d229508df6ca2783055f5355445a47bf8c) - **deps**: bump protobufjs from 7.5.5 to 7.5.8 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.10] - 2026-04-24

### :sparkles: New Features

- [`c2a68fe`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c2a68fe1d2a45a8ff290a2174f53d9975ce0e3ff) - **export**: add data export functionality for arcade data and badges _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5668f47`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5668f47e6c0699e1cacf5f7f9e60635ea81b0956) - **popup**: add compact mode and reorganize export functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3511420`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/35114206e83a428c9fc5b0cb17f89bca599a0de8) - add restoreCachedDataOrShowError method and improve arcade data refresh handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b08b9f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b08b9f644205dd2bdfd4409ed1cc2c4960b3bf25) - enhance dark mode support for add account modal and popup styles _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4730fb6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4730fb681d4676faefd35e7d8d7e36a75e87f1d1) - improve error handling in refreshData method by adding error state display _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`893f950`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/893f9506710da6ed167eb79b8e35df5329d8b46c) - add error handling for account creation in OptionsService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0177284`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0177284c8db81b48a74c438b764181c628ebc2f7) - add custom UUID implementation and update package resolutions _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`ea4ba8f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ea4ba8f364fb0ece6aa68b764ccc29a29b6f0fc3) - **popup**: add z-index to account switcher dropdown _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`6c4bec5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6c4bec50c0ec0052054d13493eded8217024bb71) - **release**: bump version to 1.2.10 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`03fb4fa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/03fb4fa13e39d91021486ce270896c0ada794e99) - **deps**: bump node-forge from 1.3.3 to 1.4.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`b08b826`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b08b82691f853500ed1401ca1efbf106de985c2b) - **deps**: bump dependabot/fetch-metadata from 2.5.0 to 3.0.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`61ab7af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/61ab7af0e9794b7297531efb1bb5b21a20a699f5) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`9966113`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9966113fa42aba3ec46535c464be58e9a1db1d5d) - **deps**: bump defu from 6.1.4 to 6.1.6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`e973062`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e973062f34b38b318addbb7a369bb68f0911e8eb) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`40370f8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/40370f87c723a110921fe22234fd02ac1b7171e4) - **deps-dev**: bump vite from 8.0.1 to 8.0.5 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`2dee612`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2dee612da17920595a01d2a82597abb084a3e74d) - **deps**: bump axios from 1.14.0 to 1.15.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`28b4e75`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/28b4e75cd35b4b88ccd882126f15c3f9abbdfe1d) - **deps**: bump softprops/action-gh-release from 2 to 3 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`bd46478`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bd46478e15481243015cf6ccd1668c2a9ec6c5d7) - **deps**: bump actions/github-script from 8.0.0 to 9.0.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`428eca5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/428eca57ddf16801b42c79faca95842c278cdcef) - **deps**: bump the production-dependencies group with 5 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`4bf4367`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4bf43673dff2def7a04f0e4c2076d565d4d2267e) - **deps**: bump follow-redirects from 1.15.11 to 1.16.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`40105ed`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/40105ed01b56929d4b575926182da6f4e8e126fc) - **deps**: bump protobufjs from 7.5.4 to 7.5.5 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`b692be1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b692be15303254a7c63b772e5444aac7f80e65a4) - **deps**: bump dependabot/fetch-metadata from 3.0.0 to 3.1.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c45583f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c45583fd71170f1440bdc10df1c4a323b2fec580) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.9] - 2026-03-23

### :sparkles: New Features

- [`359679b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/359679b644c84b9171f8364958f4e14b17aa1249) - **theme**: implement custom theme functionality with live preview and color picker options _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`13ed442`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/13ed4428aead98fb0cb4bacd3bc0463cf3a5b0e5) - **theme-studio**: enhance theme customization with localization and new sync functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d6b366c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6b366cac05a6256450bd2da7c8a02a04a050735) - **popup**: redesign theme selector with improved card layout and visual hierarchy _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2a25674`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a256745925ac2f76ca7e39768f2692e901cfb89) - **search,ui,services**: add ePlus search integration and optimize caching _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`54ea9fc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/54ea9fce7a90b04ce6b562fc44b6a16d7a5fac8c) - **searchService**: add cache-busting timestamp to solution URLs _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6a22e75`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6a22e75ee9eef85f9902bd5629ea63008b9b8960) - **searchService**: improve word tokenization and matching for hyphenated terms _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d6ebd67`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6ebd6743d98090bdfc44767d02c6ab33e05eb9b) - **apiClient**: add pagination support for post search results _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`521207d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/521207deb959d42ee9a4f4eec0f5b8f469499549) - **uiComponents**: add loading state indicator for search operations _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`44588f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/44588f6c41382469050239b18ac234c5b881baae) - **theme-studio**: correct theme reset to use dark baseline instead of custom _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cce2c5e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cce2c5e8057432efffbcd7245373250c0d988489) - **types**: improve TypeScript type safety for browser and global mocks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`19c17aa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/19c17aa15d94635390a9a718370d2c19e9d08050) - **searchService**: prevent division by zero in relevance scoring _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`7d72a42`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7d72a42f8d0a7a4b4fa20448c5fed5128fa4b6e7) - improve code clarity with descriptive variable names and JSDoc comments _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`90f8248`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/90f8248db06c00defa8ab25f2cd4c47e17497407) - improve code clarity with descriptive variable names _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d97b9a8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d97b9a89c643e6f077f05cb3728a216c3533633a) - **domUtils**: make content parameter optional in updateTextWithFallback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7acb8d1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7acb8d188d05deff49902dd89abe6d82697df0f5) - **types**: simplify apollo client typing and enhance data type safety _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :white_check_mark: Tests

- [`ce4fe9c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ce4fe9c4bff86a6d511da4b92599cade563ef40b) - add comprehensive test suite with Vitest configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e17982a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e17982ae73d21981e58311f92fa90d735a254bee) - **services,setup**: improve test reliability with better async handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`134934a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/134934a8723fdaaef765b502d66af9790f7fb9d5) - **setup**: fix storage mock cleanup to prevent property deletion issues _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8d018af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8d018af013bddcc8e8f5e05d68371b420f51563b) - **storage**: migrate to wxt fakeBrowser for storage mocking _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a18cd42`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a18cd425e50fff22c14513d4b5dfaf0bd8bcaa4c) - **accountService**: migrate to wxt fakeBrowser for storage mocking _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f19e941`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f19e9415e297114de61acd917303fbeb1cc46bdc) - **coverage**: exclude UI and browser-coupled services from coverage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9e12553`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9e12553e21f9f05a4f2f605411af32efd5239349) - **services**: add comprehensive test coverage for account and storage services _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`34ad19d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/34ad19d0658081c0457d898a25e48014d3a13c9f) - **previewUtils**: fix avatar placeholder test data setup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d855bd6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d855bd60727dadbe24f1405f4a2031acb4af4a38) - **services**: add extended test coverage for account, runtime, search, and storage services _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`75dfd0b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/75dfd0bcb7a1c09027830f0f5d0264dca368eef4) - **runtimeMessage**: expand test coverage for browser and chrome fallback paths _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d854a51`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d854a5115cec6ce8ce84f972ae737af7be1130f4) - **runtimeMessage**: improve variable naming clarity in chrome fallback tests _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9383c41`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9383c41470fc371aafca87905b07bfa46ca9e130) - **services**: improve test clarity with better variable naming _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`207a94b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/207a94b55692a41577a330cfdbf49b79736575c5) - **runtimeMessage**: refine chrome fallback callback typing _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`f637ae4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f637ae48996c38207861874e91294809f0ac74e3) - upgrade Node.js to 24.x and update build dependencies _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`37571d8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/37571d8682aaf2eaeae8ed0b27c09395dffc0aa8) - **deps**: bump actions/upload-artifact from 4 to 7 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c8b6aac`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c8b6aac69a772437e81b7441c4dc86f882693bbc) - **deps**: bump actions/checkout from 4 to 6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`9a77264`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9a77264921b7ffca69218942d07985f8c4b8d491) - **deps**: bump actions/setup-node from 4 to 6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`08780d7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/08780d715082c68d03f2528e04a38e6731cd04dc) - **deps-dev**: bump the dev-dependencies group with 3 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`8e1d3f9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8e1d3f9351438b3fb24544f650ecc0c159fa3b37) - **deps**: bump the production-dependencies group with 2 updates _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`d6aca10`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6aca1008abaf29c253169f2328a8db9fe3f1ba8) - **deps**: add rxjs dependency _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.8] - 2026-03-13

### :sparkles: New Features

- [`1e200d9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1e200d9292e8aea963f91220ff4f8201fddb134d) - **searchService**: enhance search functionality with improved normalization and filtering _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`54e9c0a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/54e9c0aefc75c85fcb55da2998efc4acaec29000) - **theme**: implement theme management with multiple options and modal for selection _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`41733dd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/41733dd9ecca93243c3f8b7fc4b5549ea1c9e22d) - **labService**: enhance URL handling for best match by rewriting specific hostnames _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`be1e78f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/be1e78f56fff9ff46a88e466f8d4e3b7eea9b71d) - **popup**: enhance badge tooltips and localization for game and trivia badges _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ac3ff95`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ac3ff95a8e26c387de36c4a00b9aad5ec814cda5) - **copyProfileUrl**: implement copy profile URL functionality with tooltip support and localization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1c45c06`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1c45c06cda79e2e4eab790dae50ff9383025c6e8) - **copyProfileUrl**: update tooltip text for copy profile URL button and improve localization across multiple languages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b365026`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b3650260a9c495cea0d36dc98a3c5265dab6034f) - **popup**: enhance account dropdown styling and improve active badge visibility in light theme _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e04bcad`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e04bcad18c8ffd6d7ecb3238e7c688ebf3667c35) - **copyProfileUrl**: add tooltip message functionality and enhance copy button state management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d530853`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d530853467e6941f74a21da2a3c8bcef2072a5af) - **copyProfileUrl**: update setupCopyProfileButton function to enhance visual state transitions and tooltip behavior _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`4890288`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4890288103ff209d7488559ac7c4851d0d873f38) - **deps**: bump dependabot/fetch-metadata from 2.4.0 to 2.5.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`6df1e86`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6df1e86877875edc7f4477e57f8dc760d9944025) - **deps**: bump axios from 1.13.2 to 1.13.5 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c5bac9e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c5bac9ec837719b805d9f8c5f23bb66351917860) - **deps**: bump rollup from 4.54.0 to 4.59.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.7] - 2026-01-11

### :sparkles: New Features

- [`f229e60`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f229e60edb54006004cd53e58b53cd786893040e) - add localization support for update points button and enhance badge service to hide load more button when no badges are available _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`62574ef`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/62574efbd03a7878999ab618d9bf94f5bce1a59b) - enhance document title localization and add last updated timestamp in popup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ddb22f3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ddb22f37e264320b821212ee102aa7e008228907) - enhance localization support for changelog and options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`20ecbdd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/20ecbdd8c45002ec54f2d91d7f5cce60f832e73a) - update version to 1.2.7 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1e7751b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1e7751b3820bd670008fb7c89470c106a4209552) - correct badge title and localization message retrieval in BadgeService _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.6] - 2026-01-10

### :sparkles: New Features

- [`3ff91bb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3ff91bb238732a38ea65631524c34e8b85b8c23d) - add expandable markdown content section with toggle functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`72e67dd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/72e67dd6af68c6b4c8401ce8848560ece5fc9e05) - add footer with store badges and copyright information _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`840773e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/840773e9c55022f03e734c50da4acb65e83eac66) - add uninstall survey URL with version tracking for extension _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c49b945`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c49b9450b58d5dcb837f80d16ecc21f212bd4abf) - implement browser detection and update store badge logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`616fece`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/616fece34fa710e756a9b757780d2bfacd4648f0) - simplify season configuration functions and remove unused code _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7778199`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7778199481b618e297de344dd702297e7941d5c5) - remove debug logging from countdown configuration and clean up parameter formatting _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`418914c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/418914cbe8e14ed10945c73d8a873517423834a1) - update countdown deadline logic and improve default values retrieval _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f5f2cb9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f5f2cb96eae4e229995a6d8fd462909bdcedcb7c) - change getNextSeasonDeadline to static and update references _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7068024`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/70680249849fbda88e32e595f884a9fec1e68ae9) - change getFirebaseConfig and getDefaultValues to static methods _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.5] - 2025-12-29

### :wrench: Chores

- [`f97768c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f97768c2f154ff61cbef98e086987d33a5b093f8) - **deps**: bump vite from 6.3.6 to 6.4.1 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`565ecec`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/565ecec9a7967cadcc630109c90ad347be67bf4f) - **deps**: bump actions/checkout from 5 to 6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`fb69d3f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fb69d3f7d18681d61537121e4fe96487e17dbe23) - **deps**: bump node-forge from 1.3.1 to 1.3.2 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`ed2aa3d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ed2aa3d22f8736986d434fec98a43b3ccc9ad0d8) - update version to 1.2.5 and enhance FirebaseService with readonly properties and improved logging _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.4] - 2025-10-23

### :sparkles: New Features

- [`584d235`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/584d23591ae809a5773a2d2d4446b5aec1bf9956) - enhance user profile handling and data initialization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`04224a7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/04224a75b06aa47d634a092cd3a4f4950653eb6b) - add new logo and icons, update avatar selector, and improve settings handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`74ba9c7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/74ba9c7c7544e5083ceee169909bf32e4c25a17a) - add options page with settings and features for user customization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c44cae9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c44cae96ad2b281fa78a4d884d3e23b3de80acfb) - update content script to match new URL and enhance UI by removing leaderboard and updating score display _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cd0a141`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cd0a141886368db15aa4a4490719da01534b2348) - extend content script to support profile page and enhance UI interactions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a3e134e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a3e134ed29bc5b447397b5cc8bb353ea681d4b11) - add notification for updating settings button with styled reminder _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7ec1ca4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7ec1ca4aa0be519768cadc41ecc5443479c222c0) - refactor UI creation and enhance public profile settings notification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7aede42`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7aede422dab25e2145deac7d468f423f3b31eeec) - add URL submission functionality and enhance user interface updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`91cf6c8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/91cf6c8db2a82ed11ddfe1075d9ba70470c6ad2a) - add error handling for invalid profile URL submission and update localization messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`156e67e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/156e67ecf9b40ed32d1da3569300a040ca7f5e83) - add success message display for URL submission and update localization strings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6c8ea22`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6c8ea22d6f0065d5e736fee698fa856f9656f942) - refactor URL submission logic and improve message display functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7457c76`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7457c76603fde3a390339c7225f5c776b2a2b1f9) - add last updated timestamp to user details display and storage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`32a392e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/32a392ef578fd96714dd0714b8fa3304599fd047) - reset badge counts to zero and update avatar source URL _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3a99fdf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3a99fdf741305df889b659dac1ae67979f33dbc1) - update progress bar and league information display logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`62e4d5d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/62e4d5de39a3f645a2fd2d21adf5db845fcb8fe0) - add badge display functionality to user activity UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1be6560`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1be6560d450e2c7794df99f275c399f11db6590b) - implement pagination for badge display in user activity UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8c7bae2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8c7bae24bfec2a3e96e8ca3e7a10ad45e30ee085) - implement load more functionality for badge display in user activity UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ea6e88b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ea6e88b11b86b8e69ca9205ec06b700d69fa7b11) - enhance badge loading with improved pagination and dynamic load more text _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a95e007`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a95e0070002c68e9e4a1c87e947fee168b17bec3) - update lastUpdated type to String and adjust related functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f689a5f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f689a5fd92a8d8cea13ae0053ee533d3f61535a6) - update INSTALL.md with installation instructions and add body*path to release workflow *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`17c52d0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/17c52d0e2f357b733431cfecc98beec88250bc54) - add Safari build step to release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bb6c61e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bb6c61e8655941ca6e4ce3c2712b1ab33fade40c) - enhance options page with version display and improved styling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bbf5e00`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bbf5e00042fbae7dbf73ac990699f1f085aba8d2) - add background script to open options page on extension install _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c9c10f2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c9c10f26dd5e34d161938179328acd4c152c81ea) - add documentation for initializeProfileUrl function to clarify its purpose and behavior _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`45207be`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/45207bec9a8bfaf9ce8881ef18a799c85f7a2a55) - integrate Apollo Client and add GraphQL query for fetching publication posts _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`220e521`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/220e521bd1d3c579b0a3a6c746529683ff024aac) - configure environment variables for API URL and key _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b6fdd36`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b6fdd36d18d9b1969eaca3585810f1f874ce5f28) - update API URL to use environment variable for submission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0ab5efd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0ab5efdc6507aca2514606c7d2469ae11ca23406) - add environment variables for API key and URLs in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`baad5dc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/baad5dc8c975e38d028e8e8e7ef33c09279091a6) - add MIT License file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`aec992a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/aec992a97670f1c3d6cb81c40dfc142eb0cdd0ea) - add "Copy Link" button to public profile for easy link sharing _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d6fe437`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6fe437da093f8087026a1e28e8d5c76779b8231) - add clipboard copy confirmation message for public profile links _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ba4b8dd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ba4b8ddd598627d0354059ea7554ac35658acb16) - enhance UI and update version display format _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d58ed9e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d58ed9ec734719d17153429962a865f8cfeb93d2) - add Firefox submission steps and environment variables to release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3c734f0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3c734f09623fdf291ec5f0a2b0e5e6f5e3846bbc) - :wrench: UAParser _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3d7fdd5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3d7fdd595447d49c04d3b82d0d8a6b96cd77abab) - add new icon and remove old logo _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ebe5171`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ebe517140cc7abd26d87658fdc7a26646db98a18) - integrate Fuse.js for improved fuzzy search functionality and update version to 1.1.3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8b00441`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8b00441ae9c5f6b1b13c7083c4d1ae249e6b57ce) - Add services for API client, arcade data, badges, and UI management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f40d804`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f40d8047de6cee52967a9e87da98cc0b0933cd89) - Add architecture and refactoring summary documentation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b81bc74`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b81bc74ac74f2295e1dcbdf14573c588fcde187b) - Enhance search service with improved identifier extraction and compatibility checks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7bb2505`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7bb250532a0c88b9123b66ec0925d8ec70aa0460) - Implement Arcade Points Scraping without API _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fa900fc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fa900fcc31bc7045c7b3f03f70a50bdad146d60a) - Integrate real HTML structure for arcade scraping service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c84de70`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c84de70ee6fa12bd1926e0dc4ba8e03c9628cee5) - Add CSV export functionality and arcade dashboard scraping service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ad7cdf9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ad7cdf923c9f7744beaf0a82288a2c4fcab13c41) - Add functionality to export available arcade events to CSV _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`33430ed`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/33430edb13503541a51bd5b0b477bfae080cff1f) - Enhance arcade points calculation to include Level badges _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`100dfd9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/100dfd95ecba2cf2be9520593fcffc5a05a3e7d1) - Implement enhanced matching logic in SearchService with flexible filtering criteria _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5ffda9a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5ffda9abbfbf400a71089fcc63c7471251ddbb70) - Add Google and YouTube search functionality for labs without solutions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c82ac30`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c82ac30244d660e9ca6051796fdba0290e8dab4b) - Add i18n setup for translation handling in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b6b6849`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b6b6849f799627d23fe682a8390a2142e027eb68) - add markdown service and integrate markdown rendering in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8d5c76a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8d5c76aad2a011ac0db1272184ab3fb7456ca747) - Enhance Markdown rendering and link handling in popup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e0cf7f2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e0cf7f266096d56a67a388b097539091b23fe573) - enhance link opening functionality with improved error handling and user notifications _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7925666`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/792566630086d2ecba30633ef45d130526cc600b) - implement multi-account management system _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1e029af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1e029afa7fe9793d073fad96b154473726412086) - enhance account management UI with add, edit, and import functionalities _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3297eb8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3297eb8caa3284d400fc114b7f030955af25db58) - add account existence check and user detail extraction _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`573e7ca`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/573e7ca35f84f955db20af1031e1e635198ab84d) - enhance account management UI with dynamic account cards and improved event handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7b3a08d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7b3a08d429ac93ada3869f827b2c7bd0018e0915) - add profile viewing functionality and quick account creation form to account management UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2f96bd7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2f96bd7307e0ba8b76ffb1fbbb29e28307e7a0e1) - remove quick account creation form and related event listeners from account management UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`308ca0a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/308ca0a4e8c8a19b9ab51637630bfddc56e764c7) - enhance account management UI with improved button styles and accessibility features _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e0f504`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e0f504b3f3eea0f9d183a6db5f945eb7dd132f1) - streamline account creation process by removing unnecessary reload and updating UI interactions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8aad295`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8aad2959131b42eb24b9cd345847519a8285d7c8) - add account preview section with dynamic nickname display and statistics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9f97b67`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9f97b67fa186b13471136fb431e73c07a9c7c1d4) - update account preview with dynamic data and improved display _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9f92059`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9f9205941f6470b1ce270962bcea05586cb5ad3d) - implement guided tour functionality with custom styles and service integration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f989670`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f98967080c56d676830fffc7646c2b1c59c396ef) - add guided tour functionality with localization support and new messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c9270a9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c9270a9239ad8d234de6a2aea2933a30d0b66c95) - add error messages and success notifications for account management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2874120`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/287412059553477053a7b4287a3373edf57b1c1e) - add success and error messages for account management functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`094c228`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/094c228a1c12f8cc0b8a236011cecd14df9790da) - add utility functions for DOM manipulation, form validation, modal handling, and preview updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9d2f19d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9d2f19d49b20fb0b17cd90f3a6a972a42b561213) - Enhance milestone functionality in popup service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9581c25`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9581c2511e25a3a63a778874eaf5cfd094d50cef) - Implement facilitator bonus points calculation and UI updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8e40d26`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8e40d26c67a80e9ced1c871c6ba150e088cc4497) - Add facilitator program countdown timer and update milestone section visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e03241a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e03241afc4d531f862212498dde219a678291448) - Implement countdown configuration monitoring and refresh functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`530bb99`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/530bb998405a3693f9ef3a6793360a05d3e9dce1) - enhance PopupUIService with milestone handling and user info normalization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`46f6cc6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/46f6cc61f0a8f76e2227d22082f019e559eaee44) - add support for additional lab page URLs in content script and update lab page check _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6ea77fb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6ea77fb5e9aabd06f184f2641ecad31b8d0c43c9) - add facilitator service for milestone requirements and bonus calculations _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`071be6d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/071be6dccdde23b890719684b1581581261c6864) - add badge display toggle functionality and UI updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cde7ef2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cde7ef2a3f127023ab7760cdd3872c93bf21cda7) - update badge display functionality and integrate facilitator bonus calculation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a9b1380`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a9b1380c8f994330bb93dd1aa60fbb877585c550) - enhance search feature toggle with improved UI and status synchronization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ef1a50b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ef1a50b97face61b6b096e074d472bad9ef9bc39) - refactor badge update logic and implement clearBadge helper function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fb44f4a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fb44f4a6af611f6a2dbc75aa1d753d48c63e0980) - implement refreshBadgeForActiveAccount helper and update badge handling in OptionsService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`13c5bfa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/13c5bfa75a53fec7ad98eeb53c94f4b019093aa8) - enhance badge action handling with typed accessors for browser and chrome APIs _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5ae3f74`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5ae3f74a43a67b4a34b4132640bca783bce646f4) - add UI color configuration for consistent badge color usage across services _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ae0715b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ae0715ba6eaf429ccf2dbcdfd5ce3ea556da31ab) - add example environment variables for local configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1d1e577`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1d1e57740d85100b07d5d482c26062ebf62d3bd6) - add changelog functionality with test button in popup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ed4bd5c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ed4bd5c53c021aa0c88ef063fa47a3084c1293ba) - implement changelog page with remote markdown loading _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`56a4d4d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/56a4d4d0612cdbc5236cfdebe0785c66c0914474) - enhance changelog UI with new styles and localization support _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d5807cf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d5807cf13fad0e950900237eec5a71a68382008a) - add generic helpers for fetching string and boolean parameters from Firebase Remote Config _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8a255eb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8a255ebcfeef5fafe6f90992c76e0c0118793da4) - implement profile configuration service and update profile URL handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`224d5cf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/224d5cf598360bb276c2c3a6d17ca51c58cdc6cd) - enhance account management by adding profile URL canonicalization and deduplication _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bfe6558`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bfe6558fe9e8c4a7cbd7cc3247ba7e21efe408ae) - add showBadge setting to account management and update badge handling logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`496ceb6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/496ceb6abebfdafd05f2dd788009a2e9fe8caf58) - update settings button functionality to open options page in a new tab _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4f5f77b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4f5f77b2c79327fe1728a286551c342b4128f839) - update YouTube iframe attributes for improved rendering _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d407aae`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d407aae47f0474608c9ad9a65aca18b42d102e63) - correct file paths in release workflow configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a6f5930`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a6f5930ff2ec472822c6bebffa25720a31d84542) - update release workflow file paths and enhance INSTALL.md with download instructions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7d0edef`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7d0edef492d41d88c0e9df577009bc5a9af6d46d) - correct build command for Safari in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8601987`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8601987e6225a28af16fcb59e03148e779e8815c) - update Safari build command to include output options and add additional output files to release _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`577f8a2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/577f8a257e8164727d8a38040db6fbf692d568fb) - remove Safari build commands from release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1809e15`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1809e15671e1104ad828197ea7fa3afabfa0db3f) - update extension descriptions for clarity and user experience _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6ef1498`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6ef14980b0c17db5469229fe685f9689e1722554) - update initializeProfileUrl to return profile URL and set input value _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`664c183`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/664c1836614d10a1dd2c2cb6244d3088ef0a6d6a) - update options page layout for improved responsiveness _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f03aa91`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f03aa914a2dd4dc3ab2ff909f050e3275b77176e) - handle case when no posts are found by displaying "No solution." _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e988c2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e988c2aadb94c7587d8ad70bc3a3748ffbe07f4) - JS-0045, JS-0002, JS-0331 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bf1a4f4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf1a4f436184cec0df1aeab0549fe25919cfe04f) - update cache path for yarn dependencies in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b1f340b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b1f340b7754dadd67939495a55bdbd367e113e80) - refactor variable names for clarity in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a8058f0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a8058f06dbd649fc34e7b7eec3f1583b5f665337) - update lab element selector for improved accuracy in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ccbe3bd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ccbe3bd87cbad9d4903b139d2fc349d71f8d122e) - reorder URL matches for content script to improve accuracy _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bee0960`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bee0960d54f7dc276aac91bddc3534e804a92af2) - update version to 1.0.6 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`842bf28`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/842bf286fc22f7b0c7f260530c7c1b60a31af096) - improve query text retrieval and clean up code formatting _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6b58b01`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6b58b016f6608379da65c84e389a7a549497532c) - simplify solution button rendering and remove unnecessary elements _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2ba9be9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2ba9be9468ffc1909110de3177cbeb3f275be67b) - update YouTube video source in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a74a337`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a74a337bf60346afcd787d4799b40a563f740a28) - enhance query text validation and improve solution button rendering _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`faf7380`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/faf73800802ea284e179931f44aee15a4c6d4bd7) - simplify post fetching logic and refactor solution button creation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`791a92f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/791a92f3863117b5bcdfbda146914358a5540c46) - update version to 1.0.7 and add warning message for unsaved profile settings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`436f271`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/436f271640d1be5d676bbbb111219c5f96cc1477) - correct formatting and logic in content script for better readability and functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`152d612`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/152d612826d602d2c3660111c04a9280dd8c5bc2) - JS-0050 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ca6aa35`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ca6aa350ddc58318662da68c95258909d325d388) - add missing opening tag for div in index.html _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0532dee`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0532dee6e703844b9adc2361b47fc614b2067450) - ensure submission to stores only runs on tagged releases _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1e61dab`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1e61dab0515babac716dbb83ff492c741a610c7f) - ensure cache directories exist before caching Yarn dependencies _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ef60e96`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ef60e964a11764413f20d37dd67a907ffe72d347) - update release workflow to include Chrome zip submission and add missing secrets _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4045904`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/40459042ed7e59b6425d6cc02348c494cab334a3) - disable conditional check for Chrome zip submission in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`911ba76`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/911ba7611a31f51ee19e0f007ac3c744b35e84eb) - remove conditional check for GitHub ref in store submission step _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0800f7b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0800f7b9a401c6345f4c21d737f50a813ab5889c) - comment out CHANGELOG.md commit step and conditional check for store submission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b4d0d1e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b4d0d1ebb7439a5dd785941d7d28e3314ddba06b) - comment out CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3047361`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/30473613c41b46ee3b1b82949a2d7ad0145d83da) - restore CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`210fd2e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/210fd2eb52226588f5f7b4edd3736fbeed7c6292) - remove branch trigger from release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6d3cd8c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6d3cd8c4bf54d8cc0a038af0888531faeb87c6de) - restore CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a3a016d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a3a016d6155ee2f7dc08d687cd50500e7c6b0dd1) - update version to 1.0.8 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f0b3f47`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f0b3f478ae8306875d7b7a49efccb1066f98da28) - correct tag pattern in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`acb8b46`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/acb8b4696abd96adc203667b1fcea878ef4bb539) - Detected usage of the any type JS-0323 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2c3c75f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2c3c75f3da3558e0f60a490e847b6e55a6b66ff5) - clean up formatting and improve URL handling in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`441bbf5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/441bbf5a8135fe44533c5079dbe88429b19ddb8a) - clean up formatting and improve readability in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9a7ecdb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9a7ecdb75f5b31aa4b4ab9be6507465759e14418) - update developer URL to use HTTPS for improved security _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2a5fe69`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a5fe69aea1c23a8d47fb21879a135a60260cf60) - remove unnecessary padding from blockquote styling in markdown _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cfe588f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cfe588f5f0df4718889811e5f84d895936e0d2a9) - remove commented-out card for leaderboard from settings section _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e026100`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e0261009736ccc1df56f99063340e45a65bee80f) - remove unused parameter from showLinkFallbackMessage function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`eb3fef2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/eb3fef22f65b3155d663952b933f654c2cedb150) - validate URL in link fallback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`957037a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/957037abf23011184ae5680b8a8bdc248bcfafee) - improve i18n error message _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4043f73`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4043f73b1a4d8fdd0d79a78eac84dab634abf1c0) - handle userDetails array for profile image _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cc1e380`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cc1e3806634ed12de81d364e0678a81e8337acdc) - update tour modal content and tooltip positioning for better visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8349858`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8349858d19c936f379dd76cc4647cacf39688069) - enhance error handling in account management with improved UI feedback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bc4f592`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bc4f592672a541157f3bbebe2ce227a0dae9839e) - remove unnecessary await in account creation process _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`190fef5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/190fef5e001fbdba8730934bdb153b575f9e5326) - ensure safe removal of last child in account selector _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`06c5340`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/06c53405cbda686c9c3c5088f5ac4fe472a7ed21) - simplify arcadeData parameter in account creation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b5b9628`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b5b9628947c774ef475246399c0e0448d4fd210f) - clean up string interpolation in tour service messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`21f2440`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/21f2440b47b6ff90775e91154b2d81ecd0163c64) - ensure safe deletion of account data by setting it to undefined _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c3c93ff`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c3c93ffcfd90c353387b93d3293f5f10d43af531) - clean up string formatting and remove unnecessary line breaks in options service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f3dbb6b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f3dbb6b3f5af50916fcd8d566f8203b7a9a5990e) - use optional chaining to simplify error message handling in options service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`59e9277`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/59e9277eea6d9d0cccf312563feea6b76cbe3621) - refactor account preview updates for improved readability and maintainability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7e2f06b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7e2f06b44fba1a705e8fc73d5e702473621c55e2) - use optional chaining to simplify profile URL check in handleViewProfile _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`918954d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/918954d338685dccfa4eaa978638e140957c6e40) - move helper layer styles to the correct section for better organization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0619152`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/06191524e3ded879bf38247c63b1bc2c448a1c55) - rename error and success message IDs for account management clarity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cc1e5f2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cc1e5f2c4823dcc45b44da729c35e1d0c42c1853) - remove unused PreviewUtils import from account UI components _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1f2fc74`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1f2fc74d25fd37793acc09fe4f25b47d65f822d6) - prevent unused variable warning in isValidUrl function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a911313`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a9113137fd9e38321dea4ccc0754201a00fb280c) - update milestone points and improve code formatting _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b9a3edb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b9a3edbd6ab17921566a57b30d51c04587622637) - update version to 1.1.7 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f00b175`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f00b1757a97be9a61b94276bb2b5a5691c495ab2) - correct import statement for tailwind.css and add missing comma in URL patterns _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4d00513`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4d005131218addf32b177c7b993060d80356cb9f) - correct formatting in loadChangelog function and ensure version is displayed in page title _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`af30be4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/af30be454d5d4134f06c09dfa2aa35cedb8078a8) - update Firebase initialization logic and version number in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b7c6ed4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b7c6ed4e56d7d365a801a728f27c62d25e06a427) - disable ts/no-unsafe-any rule in DeepSource configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0785673`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0785673e4f081030a5069074321946a02283c70a) - update analyzer configuration to use TypeScript instead of JavaScript _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8996357`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8996357851d8aad6747cc31838f88e38677722d3) - revert analyzer configuration from TypeScript to JavaScript _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`53b66f0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/53b66f027ed47299c6fdd94ba28c569e9e1f54fd) - remove unnecessary analyzer configurations from .deepsource.toml _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`30d03ec`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/30d03ecab986169fad3635d0b463d7a363214f89) - simplify element updates and improve class toggling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9f04b06`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9f04b069f1889ce451c727df8bd732e6f152c60f) - streamline UI updates and improve data handling in user profile _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7e4b11f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7e4b11f8a25bbb3ff9e07a41e6411409d653b0c6) - simplify DOM element updates and improve readability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b335928`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b335928294831531b1680cdffc6df283ca09a286) - remove unused components (FeatureRow, FeatureTable, Footer, Header) _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4ed692a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4ed692a183a0c3547846103998aad88570b71eef) - simplify badge rendering logic and add detailed documentation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`567e80c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/567e80c013006d5bea0ab78924f4f91e7925c376) - enhance badge rendering logic and improve pagination handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1e5ca53`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1e5ca53c8bca60da1a22089b55d014d98cc4cf86) - restructure profile URL initialization and event listener setup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`57a0e1f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/57a0e1ffef0a3c4273a167cbdd03de7d6bf4c993) - streamline release workflow and remove unused FontAwesome configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e14bf8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e14bf875a8cd04442c31524c9581925c8acb93d) - remove unused background script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d8cd13a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d8cd13a0012cf52122ebd900be468aa02cbd2cb3) - clean up code by removing unnecessary comments and improving function structure _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`097d2e8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/097d2e8419eb8e0f388d91202cd1874f5b61aa64) - rename tailwind to tailwind-extension and improve profile scrolling logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8fd840a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8fd840a89d34765eec0f06f3b23b90af4fbd3b04) - improve query handling and streamline outline processing in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`815e337`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/815e337d9dae014d71538dd3b64a88314f06b1da) - clean up HTML structure and improve readability in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`63c8026`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/63c80266a01a2c9d6f831fd8cd04ef81804195b9) - streamline Yarn caching and improve build output verification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`09f2b5e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/09f2b5eddd18b4c0c3b312f0c3f0ed2e95e1d5d0) - improve Yarn caching setup and simplify build output verification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3d5abda`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3d5abda0e4546d717400f5d670363a5336937d28) - remove branch restriction from release workflow and standardize cache syntax _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c4525f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c4525f648b38aa0231682eb3b7550af808565f5b) - restrict tag pattern for release workflow and add CHANGELOG update steps _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`15bf5ed`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/15bf5edd709861fa187491d3962eda8de8d98900) - remove branch restriction from release trigger _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bdcca75`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bdcca753f9982fcb0dfa9ce5ffdd63b0e1d63ee5) - add sortBy parameter to searchPostsOfPublication query and update fetch function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7434205`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7434205ba887bc6ab57370a9c1f635ce9615dcfc) - remove unused pageInfo from SEARCH*POSTS_QUERY and improve type definitions *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`19bfb34`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/19bfb3412cebfcbc12a916427280737030331c6b) - clean up code formatting and improve query text extraction logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c5b34bf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c5b34bfa6a51f9e319bfe49f6d96e92d1e0b7351) - remove unnecessary console log for query text in fetchPostsOfPublicationOnce _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e4e9b21`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e4e9b210b057bb0b92461ec830daac14c16f5a01) - enhance UI updates and improve profile data handling in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f1c182a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f1c182a158ff0ad3edc21d81d2d2cbce0f60bd62) - move video toggle functionality to main.tsx _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8d323a6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8d323a6f6894126298a7ca0504db58b129deef84) - remove console logs for cleaner code and improved performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1ce6d7d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1ce6d7da52d46ce08b0f2752ccddc129feecdbe2) - clean up code formatting and remove unnecessary console logs _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cc90da5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cc90da546bfe3e71a6ebdd8664c05f761ef2a6e0) - convert ApiClient class to a singleton function and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`98f5143`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/98f5143bc4f9601654b0537a72626a4e6c3283a0) - convert service classes to object literals and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`11f57f7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/11f57f7581222d43a3fe1390a70b4a5d5fda0cb5) - enhance global interface for UIComponents search functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`107fb2c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/107fb2cf7a511d9ede4cc2ac4b7e0a1bb067d09c) - convert StorageService class to a module with standalone functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7dc73e1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7dc73e15a9d735f9b82f11a08825743ae32efeab) - convert BadgeService class to an object literal and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ff3cce4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ff3cce44ceadaa86ff6dfa352e827ef096470a7e) - remove unused variable from main function and clean up imports in SearchService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`eeb91b2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/eeb91b241acfae302bbafb05797f9a52d37f3c30) - remove deprecated extensionApi property from config _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6be263a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6be263aa03a4403d96eba37a67875615e3d04a6a) - update markdown content selector and enhance loading/error handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f28e6f8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f28e6f80930a6d514caaa88f44b242f761e47e07) - update UI text to English and remove unused browser badge setup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5466ae7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5466ae76225872dfb6c51e283a838efbd8ae8d0c) - remove i18n any cast _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d56f5b0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d56f5b0485e43220a7d7e1806999750f141052a3) - remove any type usage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5275252`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5275252f8998e015ffba167411b64a7ab51ae699) - improve testCopy function and remove console alerts _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`28462fa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/28462fa456d56b4814c42073f256c07ed607d536) - Clean up console log statements in Firebase and Popup UI services _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`71d42ad`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/71d42adce017b52e79366ac08b545c410db17c91) - Remove unused methods and types from Firebase service and types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`18f0872`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/18f0872cd6c39c407417cb32d287f434e5382ad4) - Update milestone section visibility logic in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`65960f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/65960f6edc812897d9b1e9841079bdc67b5d110f) - remove unused countdownTimezone retrieval in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`461bb27`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/461bb279588ca50773e1e3bacb83a748bc28e5f8) - simplify facilitatorProgram assignment in createAccount method _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2b1c7a9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2b1c7a9cf846b18e731cbfeeb8574f0dff327ca7) - replace parseInt with Number.parseInt for consistency in FirebaseService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5b1d9c0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5b1d9c04f6344de0852d496dc2f04ca5c281e4f5) - replace parseInt with Number.parseInt for consistency in FirebaseService and PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a686dc8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a686dc87c527935c800bfe11147123880e3ce018) - replace forEach with for...of loops for improved readability and performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bf72c16`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf72c1687bd4fcaa15a88dc8c0b3d76172251541) - streamline modal event handling and file input processing in AccountUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`84afcb3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/84afcb3fa4923f8b9b57043d37cc85c818987794) - simplify account loading logic by extracting display text and avatar creation into dedicated methods _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d7e700f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d7e700fac42a85d000e3e653bb1626fa10aebce3) - improve code readability by standardizing parameter formatting and enhancing milestone update logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b0bd88c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b0bd88c1b835281f0a6b1fc579546c58698a85a9) - rename milestones for clarity and consistency in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6d586d0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6d586d078adde17ecadf53f2881e844bdb02ec44) - improve calculateLeagueInfo logic and clean up updateElementText parameters _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`071f21f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/071f21f37e758bb2f63d838475253e83a2b74e72) - enhance error handling and add facilitator program labels in multiple languages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`326579b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/326579bb1142b3113ad0adfaf24b5c2758fdf2ba) - add parseNumericPoints and formatPointsThousands methods for improved point handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fe9f510`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fe9f5103c89f299b4ecb905e05a8b8e94721b46b) - rename variable for clarity in parseNumericPoints method _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`db777ac`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/db777ac40674fcdccdd42a0a18a420ab80b411cb) - improve type safety by changing parameter types to 'unknown' in parseNumericPoints and formatPointsThousands methods _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`abff0b5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/abff0b5ae8fd97191b248eb4cfde2e5166c4895c) - streamline badge handling functions and improve message processing _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9a78892`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9a78892c43e5a546daf5e4b76892f068ca264721) - replace short hand type conversions with function calls _(commit by [@deepsource-autofix[bot]](https://github.com/apps/deepsource-autofix))_

### :wrench: Chores

- [`4f635ef`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4f635ef0ad51413087b9ce0b96e67cfdb9e3dad0) - update README for clarity and enhance description; bump version to 1.0.4 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`451b95e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/451b95e0f2ae6137f807f76d8f4187f21463d7eb) - bump version to 1.0.5 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1bda1fd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1bda1fdec1136b19a75f178855b8471032198b3c) - bump version to 1.1.1 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3fdb362`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3fdb36290e4cda518330cf92857425a5cd50b16d) - update node engine requirement to >=22 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ed1186e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ed1186ec6a1f6d616120b2cc5e1fc36635c52c05) - update node engine requirement to >=22 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e3a6f95`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e3a6f954ccd382044b75da9479add0790a105188) - update version to 1.1.2 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6c51c38`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6c51c38159f9342edf8fb867ef20b0d6c9545f7f) - Remove architecture and refactoring summary documentation files _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6e1210c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6e1210c52312224edc9c707a4b4276aac94cf34b) - Bump version to 1.1.4 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e6aadc0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e6aadc034866236f10f8a6393c26b83115e9ce9e) - update version to 1.1.5 and add marked dependency _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c8a1941`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c8a1941bbf0e86a5616bfd21282526fc4c66b24f) - correct storage item types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d97fedb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d97fedb5e372b96a3e4ee4897366d6f7e325198a) - bump version to 1.1.6 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f8cc0a1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f8cc0a100e3309d6bf227fc188f21606c38dc97d) - remove unused dependencies from package.json and yarn.lock _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b5548f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b5548f6d6a2c69f1279b81cee1110419ef6bf924) - remove outdated MULTI*ACCOUNT_FEATURE documentation *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`0589e3b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0589e3bcfc5175ddbc092632a00749419e940570) - bump version to 1.2.2 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a308a94`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a308a942037ba6214cf99877948dbd3b704a137a) - update version to 1.2.3 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4ec6e4e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4ec6e4e55673da740706dad50879f031fda04c6d) - **deps**: bump axios from 1.8.4 to 1.12.0 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`8ea01c2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8ea01c2e907aabc65904a259d53d9b7b5bb81c8f) - **deps**: bump vite from 6.3.5 to 6.3.6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`c8dfabd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c8dfabdb5ac6bc996387ed8b32886d619c08ef64) - **deps**: bump stefanzweifel/git-auto-commit-action from 6 to 7 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`8e8a9ca`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8e8a9ca030b662f6bf057386a2dd16e5ced38ccb) - **deps**: bump stefanzweifel/git-auto-commit-action from 6 to 7 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_
- [`420a55f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/420a55f9f40987f4ef3f7376cea770de2b0f7668) - **deps**: bump actions/setup-node from 5 to 6 _(commit by [@dependabot[bot]](https://github.com/apps/dependabot))_

## [1.2.3] - 2025-10-10

### :sparkles: New Features

- [`4964bb7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4964bb74d133ed02740b1d5b386f03b3abe18ef5) - add facilitator service for milestone requirements and bonus calculations
- [`6e16222`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6e1622200d5d0dc9576be7b3240820c5b902772e) - add badge display toggle functionality and UI updates
- [`cd85636`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cd85636e02a345b39b26e7917e245842f7416885) - update badge display functionality and integrate facilitator bonus calculation
- [`b782dbe`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b782dbebeb83ecc5b07984000c911346b683289a) - enhance search feature toggle with improved UI and status synchronization
- [`53fb842`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/53fb84244440d6cefaa56f94ee31fac048aee43e) - refactor badge update logic and implement clearBadge helper function
- [`ec1e530`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ec1e530629584708a873fa4e66a3a1cbae90c0a8) - implement refreshBadgeForActiveAccount helper and update badge handling in OptionsService
- [`6c6614a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6c6614afa76ce2a724fdeb4408b8c7a79fb42358) - enhance badge action handling with typed accessors for browser and chrome APIs
- [`f620bc6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f620bc61b215c800ce58ae81161bbed31b65c20a) - add UI color configuration for consistent badge color usage across services
- [`712e7c7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/712e7c7b512bcc7a9d22f8e752fde2f8e4ead122) - add example environment variables for local configuration
- [`226efe5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/226efe56b39a4c64a3509463ba9ae9ae34b6900a) - add changelog functionality with test button in popup
- [`e241884`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e2418846a315619e1e985f4c5aa6a4fe27674701) - implement changelog page with remote markdown loading
- [`944cf9c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/944cf9c24bbcb877a5ba6db72c643a5eee5e7b17) - enhance changelog UI with new styles and localization support

### :bug: Bug Fixes

- [`d19b78c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d19b78cb6b68c8e21c8c66243eacb96a2d71e906) - correct formatting in loadChangelog function and ensure version is displayed in page title

### :recycle: Refactors

- [`42eb94e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/42eb94e7374b533da0b750afda68061c36619f85) - streamline badge handling functions and improve message processing

### :wrench: Chores

- [`bedb7c9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bedb7c934d995382c746aba9fd804242f8688b80) - update version to 1.2.3 in package.json

## [1.2.2] - 2025-10-07

### :sparkles: New Features

- [`59a75f1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/59a75f1f7dffa5c293da0abdb511e1f022b04284) - enhance user profile handling and data initialization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0f1cea1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0f1cea1be6231bd7941718d984b2713a6dffb625) - add new logo and icons, update avatar selector, and improve settings handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b489a7f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b489a7fd223b4eee4576406d1a9abf30563d7964) - add options page with settings and features for user customization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`310fea5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/310fea5f91ac666cbb8cd9b0379b8f79c66e3b43) - update content script to match new URL and enhance UI by removing leaderboard and updating score display _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e297ce6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e297ce6b9a89ad03f6cef385850f8fa74fadaafe) - extend content script to support profile page and enhance UI interactions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6dfd0ef`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6dfd0ef2aa4b7c4d3e09ae5ffc12346050b1c2bd) - add notification for updating settings button with styled reminder _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f26919e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f26919ebf5565ed730554fe196d042221383dd37) - refactor UI creation and enhance public profile settings notification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2be10f1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2be10f1f48e6ad179d59e3f0be23467f48c12340) - add URL submission functionality and enhance user interface updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3a58d71`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3a58d71147594ff8f8c3fb1f61646a0dd2595221) - add error handling for invalid profile URL submission and update localization messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a606d80`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a606d80bbbf94a207e10b0e7ade067edcdcfcb93) - add success message display for URL submission and update localization strings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5dce230`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5dce2300959e63df85fa89b318f25cdf3fc209ed) - refactor URL submission logic and improve message display functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c82de66`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c82de66ec6092264b7a687ef3cc31c4b45cdf96c) - add last updated timestamp to user details display and storage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8613406`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8613406f5636b12a5a94615f3286d02a2627f869) - reset badge counts to zero and update avatar source URL _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`824682b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/824682b9f3b7d91a0c354e460fe698baf29ca1d6) - update progress bar and league information display logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5d1127c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5d1127c89f48e42063c4bb957fc9ec40de2926e5) - add badge display functionality to user activity UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4857b07`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4857b07a955c83fcd402cde07e69b5a0eebf5607) - implement pagination for badge display in user activity UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2264f78`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2264f78d4622de6d6ed4b7e921bcca8fa2be9697) - implement load more functionality for badge display in user activity UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d061f25`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d061f25062eb495cc5a783c1d45854704b799e7f) - enhance badge loading with improved pagination and dynamic load more text _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`40f4980`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/40f498086f2bbe74d02d206da294229ff73a4504) - update lastUpdated type to String and adjust related functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0a50573`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0a50573b76ca750fe2c2d76b0e81d5f81101223c) - update INSTALL.md with installation instructions and add body*path to release workflow *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`61ad063`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/61ad0633729cb803f332fbf61468049fad422f2b) - add Safari build step to release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c332604`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c332604f7e081de5db045a7bd6da82aa2093830f) - enhance options page with version display and improved styling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d6929eb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6929eb034f30cd4ed1b4832252fe7ac15811785) - add background script to open options page on extension install _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6526d53`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6526d53d035539218e09c8595b6e0019dd761c29) - add documentation for initializeProfileUrl function to clarify its purpose and behavior _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7201a5f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7201a5ff3eccc81104760888a6df885a53ba266f) - integrate Apollo Client and add GraphQL query for fetching publication posts _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3e36cdf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3e36cdf4bc0f8305911ca301d878fc145e2c16cf) - configure environment variables for API URL and key _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f6bd6cf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6bd6cf7c2b3a23cf3efe320740efe5a2df75e64) - update API URL to use environment variable for submission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`91aeeef`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/91aeeef38f15be732190f4bd9b12000bf6d918d1) - add environment variables for API key and URLs in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b111c13`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b111c136a6b4d3ad3c2655c3fa924c7f79412b45) - add MIT License file _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0e8eb11`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0e8eb11fbaac79451cbf110a08a05366581e0dba) - add "Copy Link" button to public profile for easy link sharing _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a4bd592`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a4bd592a433ce8178e097d0866312417e5617a15) - add clipboard copy confirmation message for public profile links _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e354def`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e354defa5ef48cb5f362d3b83ddf38389c22cba0) - enhance UI and update version display format _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`dbe80d7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/dbe80d7236b376f866ae7198347896f84ba9a46d) - add Firefox submission steps and environment variables to release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6ea5a91`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6ea5a910be656f2a5ca661630598eb340c4e8dbc) - :wrench: UAParser _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`185380d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/185380d961438c314f90dc98b80248be063470b3) - add new icon and remove old logo _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`42c84be`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/42c84be1e41c3ff2767d62e4f071779189fe3182) - integrate Fuse.js for improved fuzzy search functionality and update version to 1.1.3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`88d6f03`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/88d6f03fc77072908f80ad1449507dbc2ec67d07) - Add services for API client, arcade data, badges, and UI management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8be1357`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8be13576025b1b7263dda1e766cfbf1890135f4f) - Add architecture and refactoring summary documentation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b4fbc5f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b4fbc5f8d8424497fb9b979fbd4deae3a7ca89c1) - Enhance search service with improved identifier extraction and compatibility checks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`70b405a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/70b405ada96feae2ba42eb313d7e1ce1a04f829f) - Implement Arcade Points Scraping without API _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`871dc96`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/871dc96fd2c6f83032680d8278b6afcb4b747f25) - Integrate real HTML structure for arcade scraping service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3507b28`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3507b28a3f88179f07486489e5bd7faedbd499b4) - Add CSV export functionality and arcade dashboard scraping service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3eecd3b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3eecd3b32c7d08a16e70c2423f5afba56ef14b06) - Add functionality to export available arcade events to CSV _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`376cefa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/376cefaf5763de34ecb7a63afb5323688a714c33) - Enhance arcade points calculation to include Level badges _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0bd5865`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0bd5865483a0c87fec40fe196a3e7e7f04b8a16c) - Implement enhanced matching logic in SearchService with flexible filtering criteria _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bdbcfac`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bdbcfacccfe541f47a9a0cb1b579566fc424f697) - Add Google and YouTube search functionality for labs without solutions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e75ab3d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e75ab3d230281f59a338a940f1cd3eea65054009) - Add i18n setup for translation handling in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5ff5c3d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5ff5c3de617fd1114152fcd4207f460821c20a02) - add markdown service and integrate markdown rendering in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7650821`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7650821253dcf448e2ef0d3e4abe74574b0f80af) - Enhance Markdown rendering and link handling in popup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2a471fd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a471fdbab85d3ccaa5f21e3882740aa122433e5) - enhance link opening functionality with improved error handling and user notifications _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c230071`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c230071c5691b2c6a0875b9840e6474aace3964d) - implement multi-account management system _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bf87809`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf878099aeec0f32a47f966d2ac2a7eb77d2bcf2) - enhance account management UI with add, edit, and import functionalities _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f609988`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f6099885ad15c172c5539ee0e886719a2fc2156b) - add account existence check and user detail extraction _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`22742c6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/22742c6f6d4fab4a885c553afd5871777ec95b0b) - enhance account management UI with dynamic account cards and improved event handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4a7cbdd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4a7cbdd5e574581e42dfeddbdca2a7e765df37ec) - add profile viewing functionality and quick account creation form to account management UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7cc1274`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7cc1274ee3d324494b77c379946ce40f90f06e53) - remove quick account creation form and related event listeners from account management UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3830c18`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3830c1895bea2fb71834e228db5db8e9659f8946) - enhance account management UI with improved button styles and accessibility features _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3fecf0a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3fecf0ade157370530134b484c4136da62c5eb7d) - streamline account creation process by removing unnecessary reload and updating UI interactions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c427cba`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c427cba634af3d26cc78ace3141633ab83a4e781) - add account preview section with dynamic nickname display and statistics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2d9408c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2d9408c921667fe5a6a7b3d424fc2e32d7e0c5ef) - update account preview with dynamic data and improved display _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`840b058`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/840b058e20fb0066294c60407dc8f7a76f0cc8fd) - implement guided tour functionality with custom styles and service integration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5375903`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/537590322923419e6d9b2781a932dc9bfc14be6a) - add guided tour functionality with localization support and new messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c5c51f9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c5c51f96e080b4f428c740e03f4143bd0adb9d7f) - add error messages and success notifications for account management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6b97e82`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6b97e82e987cded7a704896a477abc93b59cbdca) - add success and error messages for account management functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b6a55f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b6a55f668a1f86b407f1f4ef56432e887352639b) - add utility functions for DOM manipulation, form validation, modal handling, and preview updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`648cc8e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/648cc8ef4a91dece37a600117eeb9fdc6029a694) - Enhance milestone functionality in popup service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e61cb4d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e61cb4df6c9bec48edcdd230a7f08548b30c96e1) - Implement facilitator bonus points calculation and UI updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6a105ee`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6a105ee7bd5a3f0f68cd854b59ecac761479955b) - Add facilitator program countdown timer and update milestone section visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1b0ea9e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1b0ea9ed5a2556d97ea1aa81e29511ee398a5156) - Implement countdown configuration monitoring and refresh functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0e85c75`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0e85c759455360ac22d5cd08b948a72f8e049274) - enhance PopupUIService with milestone handling and user info normalization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`34a75fb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/34a75fbeed3cc569e6e9da61ba5ea696397bd3e9) - add support for additional lab page URLs in content script and update lab page check
- [`5640f59`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5640f5916b8a5a10f441edee9da8f496980460a4) - add support for additional lab page URLs in content script and update lab page check _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`319c7b1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/319c7b143ba4fddbe58d5e67411ce8e54e0fecb5) - update settings button functionality to open options page in a new tab _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f2b5068`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f2b5068625e0e67b29f3171648be371c347270bb) - update YouTube iframe attributes for improved rendering _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7db7fc2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7db7fc23abe21a5d004cda2e537c047bd6bcb073) - correct file paths in release workflow configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d78a0d5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d78a0d54cc939076bdb495943b47316b470f8f43) - update release workflow file paths and enhance INSTALL.md with download instructions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`730afbd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/730afbd1cf2bc547ca20a55cca39f68a1333604d) - correct build command for Safari in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1a93491`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1a934911387748ffb14dc26e1d22ac432dec8485) - update Safari build command to include output options and add additional output files to release _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`70fd119`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/70fd119f5e9a59b7cb1ef25f330807225e3c41b6) - remove Safari build commands from release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5d2752d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5d2752d977eee0082e9562e77a16550bc83ee44a) - update extension descriptions for clarity and user experience _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e669be2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e669be2d1ac16e5c4c4c2dc7379fddc55afaf575) - update initializeProfileUrl to return profile URL and set input value _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6269455`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6269455c56e85af196537514f17d0664e51924b1) - update options page layout for improved responsiveness _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ec00b06`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ec00b062b57c8edf6bc98ab38200ce8018ac9855) - handle case when no posts are found by displaying "No solution." _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cbcabbb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cbcabbb0850c9fb30a6127ff92d2c3998507e973) - JS-0045, JS-0002, JS-0331 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ab37972`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ab379720a3d5da0f47e4d2bde75d5c9ae9ecc22a) - update cache path for yarn dependencies in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d6837c2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6837c2c88bdce061ec849ac9e2e59be99d59db1) - refactor variable names for clarity in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bb541c6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bb541c613af709223bc3432cebe310cf6edb9a66) - update lab element selector for improved accuracy in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`51df44e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/51df44e3a66913316b3de7853cf9f4f11d5e51da) - reorder URL matches for content script to improve accuracy _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8134bb6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8134bb612d6eff0c92212a5a1c87f53c45c564a1) - update version to 1.0.6 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`81ceae3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/81ceae35acf93c7786753e4446abd562b55229b8) - improve query text retrieval and clean up code formatting _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6d65a05`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6d65a05c31d4416e8da70c2406e4361fd4aae7cc) - simplify solution button rendering and remove unnecessary elements _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`50355f4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/50355f43154952e86b5e609aec4b6fffe560745e) - update YouTube video source in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b306956`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b306956edff92ba7e15c441a39bc84e5192ffcb1) - enhance query text validation and improve solution button rendering _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de5c378`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de5c378a43a864606fde485505cb0e75c43d034f) - simplify post fetching logic and refactor solution button creation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`95ccdd9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/95ccdd941a8e9ddeb10d0663db5c227021f5b2c0) - update version to 1.0.7 and add warning message for unsaved profile settings _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`49ae1be`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/49ae1beb534f50c24076624f01af03a288d15456) - correct formatting and logic in content script for better readability and functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f324ed4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f324ed42b18a2f949fdd45a01ff723efebbe5808) - JS-0050 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4df6b49`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4df6b49ce9e2ac6e0934ce14ae22ed0f133eaa0a) - add missing opening tag for div in index.html _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9a10484`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9a10484986f5619cb6baeddf39148593612edc16) - ensure submission to stores only runs on tagged releases _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`de79882`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/de798826ba8cf8697394f77b0ffc0e2c45bf4c19) - ensure cache directories exist before caching Yarn dependencies _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b057ac2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b057ac29820713bb191eb5be5287a48b928a7180) - update release workflow to include Chrome zip submission and add missing secrets _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`43bb971`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/43bb97190862a48c64a1962cfc0f503006d70807) - disable conditional check for Chrome zip submission in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`538fabf`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/538fabf2557636b7e5ffb96e8089d8da5a62a0a0) - remove conditional check for GitHub ref in store submission step _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5e8931f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5e8931fff290d0bfc669de57201c203bf0fa37ec) - comment out CHANGELOG.md commit step and conditional check for store submission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1996ea9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1996ea946c3f8b471f2aff76c4d2692e9747a386) - comment out CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`158c6cc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/158c6cc6b12f9a649249f29550e2c6b769a5107b) - restore CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a1130f8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a1130f80cf004d93dd733da93bc410d29a9e9b81) - remove branch trigger from release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`44ccb72`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/44ccb725edc23cb3c4113e949a591a8f7a99e509) - restore CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9a95f8a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9a95f8a614a8679375011637031068e0c7f3c135) - update version to 1.0.8 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9f2e515`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9f2e5154fd640ac89211c1185ba774666e0349b5) - correct tag pattern in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`39b7cc4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/39b7cc4b62eee93711ce9bbc914cf523f4ebefb0) - Detected usage of the any type JS-0323 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d9c58de`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d9c58deaa5fcb33662b56914e490513dd8a52a8a) - clean up formatting and improve URL handling in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`11cb614`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/11cb61485be95ae1fb74f06b6accb231f6c3b13c) - clean up formatting and improve readability in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f167ba7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f167ba783eec95690ee6de843de825d0696e7a55) - update developer URL to use HTTPS for improved security _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b44a500`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b44a500c57f78929c94c0fbb8f464652fbe4bf96) - remove unnecessary padding from blockquote styling in markdown _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`74f4737`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/74f4737b124e1e1af6324eb673f4a52b656e388d) - remove commented-out card for leaderboard from settings section _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3ffb26c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3ffb26c46f88270e4b63e9a7a7f1bbe3a8554610) - remove unused parameter from showLinkFallbackMessage function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4212c76`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4212c7642158c7dbc367c87dc8c1e5d8ba16e2d8) - validate URL in link fallback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d98ad16`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d98ad16a5aa07cccc63628f7b15cc2efe2c01bc0) - improve i18n error message _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`72463d4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/72463d4566de8fddedb694583a7af6c277b19315) - handle userDetails array for profile image _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7e6c48c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7e6c48cbf9848a32196ddd8424dedb67a83e4547) - update tour modal content and tooltip positioning for better visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`949ce8b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/949ce8b57e0b81794fa7c57b43199309a251e52f) - enhance error handling in account management with improved UI feedback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7e50673`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7e5067388552f844de393570dac49084423ddf38) - remove unnecessary await in account creation process _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1fc531c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1fc531c20726676e51a00b21bbd9aa48b9e55ccb) - ensure safe removal of last child in account selector _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`36b166f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/36b166fb2341c204f42ff0cab94a2ba7c7b62d4c) - simplify arcadeData parameter in account creation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`718cab1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/718cab1453480f39bd765f47751b1071a6dd4a2e) - clean up string interpolation in tour service messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a59b9be`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a59b9bee2eac077c2c58448cd58e848a4c240271) - ensure safe deletion of account data by setting it to undefined _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`64b4da0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/64b4da002d445299e75c4580a8931609bf4a4e05) - clean up string formatting and remove unnecessary line breaks in options service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`acc7c1c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/acc7c1c3c39bfd8bdb82af13632ed8209f5ca3f2) - use optional chaining to simplify error message handling in options service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1801cdd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1801cddb37554955726688a03b5095066fae7d48) - refactor account preview updates for improved readability and maintainability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ece1916`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ece1916564423c7bc5829e800486f824746d9f88) - use optional chaining to simplify profile URL check in handleViewProfile _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f62aeb5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f62aeb521e71f53bf85ae7a501cbff5a11ecd563) - move helper layer styles to the correct section for better organization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`129f93b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/129f93bcdae4f63f834293c52bdb59bec4cc6b0d) - rename error and success message IDs for account management clarity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e825e57`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e825e573e9fb8124f57d82b5feed40927355cbf9) - remove unused PreviewUtils import from account UI components _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`840171c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/840171ce8e08b8cb0267284043fe0ef089b6a29c) - prevent unused variable warning in isValidUrl function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cfb0a1d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cfb0a1d974a4c38505e64076ee79ebfc522abb4b) - update milestone points and improve code formatting _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`880504e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/880504e389a3ca76bc4e69b0a482dad74b3ed7c9) - update version to 1.1.7 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1186a3c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1186a3c4592c7ac06601f37e09ae2fe2e1f522c8) - correct import statement for tailwind.css and add missing comma in URL patterns
- [`139cd07`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/139cd075b9deeb777d945c286577ccb67c773cf3) - correct import statement for tailwind.css and add missing comma in URL patterns _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`bf257b8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf257b8494321d6e7208f04750b0179465212947) - simplify element updates and improve class toggling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f022257`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f02225700f3a204dc924775eb701542966bb7164) - streamline UI updates and improve data handling in user profile _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cb029f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cb029f65dd1904d130a808374056d57bc8643da2) - simplify DOM element updates and improve readability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e3d84ed`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e3d84edc2a71139522de448e0138efe1971e8dca) - remove unused components (FeatureRow, FeatureTable, Footer, Header) _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`66402ab`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/66402ab6b2fa3937365a754f50dfb061076b14d8) - simplify badge rendering logic and add detailed documentation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0d5df20`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0d5df20dee45b0612098f64d7486215a896ef6d0) - enhance badge rendering logic and improve pagination handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f638587`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f638587b24872054a07cda8060e1a28e5b0fb3fc) - restructure profile URL initialization and event listener setup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`065fb89`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/065fb896769a6f8abb2fbfe47e4ccc6f7ef4a0f2) - streamline release workflow and remove unused FontAwesome configuration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`db5d911`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/db5d911cec4f46bfe7be33f4e6b4db664fc93d40) - remove unused background script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5efddec`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5efddecec11b2539f7cd0d523346ad4530a94780) - clean up code by removing unnecessary comments and improving function structure _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`439e2bd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/439e2bdec559464f2c9aea88bc5525c25b802c3a) - rename tailwind to tailwind-extension and improve profile scrolling logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d8e51c5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d8e51c5640fd9f008d574bbeeee28495da448439) - improve query handling and streamline outline processing in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e1b8c4b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e1b8c4b03cb92b3504ef2b3a3a9f24a675e37d1c) - clean up HTML structure and improve readability in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d59ddf0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d59ddf0d3861572705a4983c2c12043d3e7842c9) - streamline Yarn caching and improve build output verification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`831ae82`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/831ae825946495ccd725ac317bb92ebaf7345b3d) - improve Yarn caching setup and simplify build output verification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4f17ff0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4f17ff0e85874dfd21f38f365185951419c6acba) - remove branch restriction from release workflow and standardize cache syntax _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`65ff69c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/65ff69c52c6d4cf26b6dd85b78508de0db0bb9a8) - restrict tag pattern for release workflow and add CHANGELOG update steps _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`23b32af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/23b32af4fa5a2980d089429f4dfda535b164db3e) - remove branch restriction from release trigger _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`dc6aa43`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/dc6aa43057d6eeda0b567610ad2226d398539eef) - add sortBy parameter to searchPostsOfPublication query and update fetch function _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a6b52f6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a6b52f6c59dd789cccaf56172a786d729fc24909) - remove unused pageInfo from SEARCH*POSTS_QUERY and improve type definitions *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`99ce9a1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/99ce9a1ac5be3ea2efb0533fd1ad245bc75adfcb) - clean up code formatting and improve query text extraction logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4709b22`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4709b22e5f027ea989b399c1ca5f2e29c5e30f33) - remove unnecessary console log for query text in fetchPostsOfPublicationOnce _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5f0c508`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5f0c5080c443b187f4d75496c964508b153497b1) - enhance UI updates and improve profile data handling in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`59f90e3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/59f90e3ce931c64f1286359843aab084f1fe693f) - move video toggle functionality to main.tsx _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`290e42d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/290e42d3473d05dc507874634cf0db456062974d) - remove console logs for cleaner code and improved performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a5d30a1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a5d30a1c8a16e339088fb4439798b44bad8ef36d) - clean up code formatting and remove unnecessary console logs _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c5faa87`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c5faa87870014bc2e7cbbd1b21e0831c83b2be56) - convert ApiClient class to a singleton function and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6d44d83`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6d44d83d0cd325645445ffc5dea21ea27d1f9a21) - convert service classes to object literals and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`642fbf9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/642fbf93186a0d7ded2ba6482b8765852216727a) - enhance global interface for UIComponents search functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b6ca3ff`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b6ca3ffde1ea00f68172827a23e9f4337db06250) - convert StorageService class to a module with standalone functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4ca08a4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4ca08a47ecd47c8477bc3e68bc1cc235fd07219d) - convert BadgeService class to an object literal and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b10e55b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b10e55b39ac4adbfa59370f3d1615aecfbfdf599) - remove unused variable from main function and clean up imports in SearchService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0348147`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/03481470b01f18844bcf5af0dafc901112e7060d) - remove deprecated extensionApi property from config _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`01ae9f9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/01ae9f9b5e6b9b7fdca391330866e73ccdf4c203) - update markdown content selector and enhance loading/error handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fdec5b0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fdec5b019a67cc98511d1d4fc4d87b51be409b03) - update UI text to English and remove unused browser badge setup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8e9e4a0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8e9e4a0c6d2c33630b5180ecc400748aa77d9a6e) - remove i18n any cast _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d03c485`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d03c485fe0ac9d44f6b80908f315de9cf541738f) - remove any type usage _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`711f8f3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/711f8f34c4e21681482945e4b533bacd38c1423b) - improve testCopy function and remove console alerts _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`98981ee`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/98981ee53849c6be5e962f79e4af016f63c960e3) - Clean up console log statements in Firebase and Popup UI services _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8a35b8a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8a35b8ad6bbb0961c9bc0b892c4341a48d0bbf3c) - Remove unused methods and types from Firebase service and types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`aaf303e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/aaf303e567b0c9b125211da0385a0ec25c18efcd) - Update milestone section visibility logic in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6a82a26`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6a82a267d24f6da15414f88d29c8e4a2e0951e71) - remove unused countdownTimezone retrieval in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d4bf90a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d4bf90a60390d881b942e479ba8d5c783f828e1a) - simplify facilitatorProgram assignment in createAccount method _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`61507ac`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/61507ac266c947eee7da511afaa07e17886fed23) - replace parseInt with Number.parseInt for consistency in FirebaseService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`779b3db`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/779b3db6e4503405e7912ef1aa3aeaf5b08f8b4f) - replace parseInt with Number.parseInt for consistency in FirebaseService and PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`26e13f7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/26e13f7cd77f57457efbde699e0a23b2bc3f2c87) - replace forEach with for...of loops for improved readability and performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1481a6d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1481a6dbbd91421fecd59306498449014d548e27) - streamline modal event handling and file input processing in AccountUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`83a7570`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/83a7570c88709136e6d279c2a25e4891257a0076) - simplify account loading logic by extracting display text and avatar creation into dedicated methods _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`269b1b8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/269b1b8391fca75d05166b6baf06e9c58efa2960) - improve code readability by standardizing parameter formatting and enhancing milestone update logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`381a2da`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/381a2da717fb822ccf2566476e99ad6235df3d7d) - rename milestones for clarity and consistency in PopupUIService
- [`11ddaf5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/11ddaf53a33d48fb86eb9795b41994bba88226a3) - improve calculateLeagueInfo logic and clean up updateElementText parameters
- [`81741c1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/81741c1f225bd45db534ea24c6a1842403a0e3a3) - enhance error handling and add facilitator program labels in multiple languages
- [`7ce762e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7ce762e2050899b75fdfbad9e79b0c43337021a4) - add parseNumericPoints and formatPointsThousands methods for improved point handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`bf25602`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/bf2560213d33e26af75488352dc1afac372e4dd4) - rename variable for clarity in parseNumericPoints method
- [`1d64912`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1d649124fb9d2ec6b016c466e6258ff4b2b708eb) - improve type safety by changing parameter types to 'unknown' in parseNumericPoints and formatPointsThousands methods

### :wrench: Chores

- [`54c13da`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/54c13dafba332e0da166f535ee88b2dcbf800c17) - update README for clarity and enhance description; bump version to 1.0.4 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b5cb71a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b5cb71ab90759b993c3efb54000d3197f14cad26) - bump version to 1.0.5 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b99176b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b99176bd3456b2051a6a48259f8dbeccdbc2fc54) - bump version to 1.1.1 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7eaddff`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7eaddffa096a38edcb72ce5d142c97bb41fadf6f) - update node engine requirement to >=22 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4f1d2f4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4f1d2f4228fdf7343f3613fdec7118f01f0c1a2a) - update node engine requirement to >=22 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3768959`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3768959615e29594a647fd75f1e69b878a5f57c0) - update version to 1.1.2 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e6e8d0b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e6e8d0b023f9c1726302f4b7bc7e16918fcb6b66) - Remove architecture and refactoring summary documentation files _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a92d185`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a92d185db7d76800ca69da91bb215f185b9c5119) - Bump version to 1.1.4 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`dbc1c2d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/dbc1c2dd6008a5d87803cf47b3d3773ec1d2ade2) - update version to 1.1.5 and add marked dependency _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`44f3c5f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/44f3c5fad2658d0cb291139cff1bcdeb05342068) - correct storage item types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fa7f536`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fa7f536d81d27fbb644e41c88158eba97bbe8b81) - bump version to 1.1.6 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`db8b6d0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/db8b6d0f827d0b066f97f7697da27ee2c1c02325) - remove unused dependencies from package.json and yarn.lock _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3f3aa0c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3f3aa0c0738b695bdc00948235e8aab82159f51a) - remove outdated MULTI*ACCOUNT_FEATURE documentation *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`077171c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/077171c3e81a4f0886a46a34ed5bc70291a80898) - bump version to 1.2.2
- [`493d312`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/493d312e3caf803a1aed5419e32b32398a414347) - bump version to 1.2.2 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.2.1] - 2025-10-06

### :sparkles: New Features

- [`3b2712a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3b2712a211491997c1a025f0bf9038d1f25340a6) - Enhance milestone functionality in popup service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a74edc4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a74edc4b47ae9105bea94487d0a4b52dfae1f759) - Implement facilitator bonus points calculation and UI updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b85f69f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b85f69fc92c81a30eef25889777cf6a266ce54b9) - Add facilitator program countdown timer and update milestone section visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3976c12`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3976c12bac285a89cd77bd3d0f6f6f6d41b3aca4) - Implement countdown configuration monitoring and refresh functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ab52838`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ab52838f22fdf42c02de039404452ee47cfb185d) - enhance PopupUIService with milestone handling and user info normalization _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`414f181`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/414f181cff41862d89fa82322627d9679cbbb62f) - Clean up console log statements in Firebase and Popup UI services _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8777406`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/87774066812655f049901d6595065fcc50f24b36) - Remove unused methods and types from Firebase service and types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`c583ed1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/c583ed15d99ce1035e781a556189dceaf1dd03d4) - Update milestone section visibility logic in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0000612`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/000061271fe40ec2ce5e600cf4d333d6d23e31b4) - remove unused countdownTimezone retrieval in PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ee961a6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ee961a61033706c89d495309925e6aa940430779) - simplify facilitatorProgram assignment in createAccount method _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7223946`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7223946bcfdbf73fa65f95ab9f2c089749df7995) - replace parseInt with Number.parseInt for consistency in FirebaseService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`227b61a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/227b61aa557fdd5e4fcfba034f5c356a860b9d61) - replace parseInt with Number.parseInt for consistency in FirebaseService and PopupUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ed47556`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ed47556f1fbfb9ff915401c4a6f74d3f24fcf6a1) - replace forEach with for...of loops for improved readability and performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`993c16d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/993c16d31acf2cea5850f8e05ad2a2ae050e19f8) - streamline modal event handling and file input processing in AccountUIService _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3a29c0b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3a29c0bd0fbeb1d4e973e9ccd244d6d5b7e7cc3f) - simplify account loading logic by extracting display text and avatar creation into dedicated methods _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9ce6a9b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9ce6a9be36a591da8c3898f25c48b9c3632b1d47) - improve code readability by standardizing parameter formatting and enhancing milestone update logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.1.7] - 2025-08-24

### :bug: Bug Fixes

- [`38284a1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/38284a1982c00f2e98cfdf9f20def5b449a18267) - update milestone points and improve code formatting _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d70fe27`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d70fe2799af41d5c764ddcc8d64b845546cb1faa) - update version to 1.1.7 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`3de7b25`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3de7b25aab4ed2463d902bd3a6ae41a5bdce62a7) - improve testCopy function and remove console alerts _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`ef537fa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ef537fad0e575c3bee3974a589e79bd06cfa45d4) - remove outdated MULTI*ACCOUNT_FEATURE documentation *(commit by [@hoangsvit](https://github.com/hoangsvit))\_

## [1.1.6] - 2025-08-11

### :sparkles: New Features

- [`b057c95`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b057c95ce2b57630fa3d7d731f51d17295de208a) - implement multi-account management system _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`51df6e2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/51df6e2f48e072cadce3d645db0a0423523f1049) - enhance account management UI with add, edit, and import functionalities _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d6687fc`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d6687fc9593251b7093da4accc75bb9a7bdf6df8) - add account existence check and user detail extraction _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`20653fb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/20653fb56402fca41c8806990a4261fe387daecf) - enhance account management UI with dynamic account cards and improved event handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2a9cfac`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2a9cfac1088a93e57f8d6d1753207bc7c744ff0c) - add profile viewing functionality and quick account creation form to account management UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f696dd8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f696dd8bee8e0502969d326efa21adedfc5ecb44) - remove quick account creation form and related event listeners from account management UI _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5d3c8d4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5d3c8d4df9fca8e8ca9da4763c530d7eecbda610) - enhance account management UI with improved button styles and accessibility features _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e6b666a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e6b666a91aeaebb81fb8d2d1c1a713a58afe8c5a) - streamline account creation process by removing unnecessary reload and updating UI interactions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4d3d91a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4d3d91a8b5ec500004c6aea91e7531bc68e1f4c8) - add account preview section with dynamic nickname display and statistics _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2e4cd5f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2e4cd5fb0c490c2e2d025e5a44f634071573cb3c) - update account preview with dynamic data and improved display _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8774fab`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8774fab1c748860b669ca73a08d85f98107cb280) - implement guided tour functionality with custom styles and service integration _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`24e2591`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/24e25911b5167763921737f5e4fc8d605bd9793e) - add guided tour functionality with localization support and new messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`55d3f75`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/55d3f756cb618a79d17d06684d2274f45d4edac9) - add error messages and success notifications for account management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3d11ec1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3d11ec11445c7ebbd407e22ab40ef6105ed81133) - add success and error messages for account management functionality _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`059a3f5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/059a3f59815fb06788cab52547fb3b9454b99c78) - add utility functions for DOM manipulation, form validation, modal handling, and preview updates _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`1456b7e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1456b7e3aff2a785582a7fb584ebd4e159760af1) - validate URL in link fallback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`fd0e2af`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fd0e2af9417e83b59e8c91861bac6f4cb37696a4) - improve i18n error message _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cf80bc4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cf80bc42eb96f1cd46b35a46969feed4390b87ba) - handle userDetails array for profile image _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`031fdfd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/031fdfdc693ad210992f35b3be7767a438adc77f) - update tour modal content and tooltip positioning for better visibility _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5589766`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/55897665230b76f9131d06b80c9fdc39c319e62d) - enhance error handling in account management with improved UI feedback _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`cedf28c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/cedf28c670623a76908d15bb14b1c5390417db3a) - remove unnecessary await in account creation process _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`65433d0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/65433d0fdf04f6bdefac199961ec32bb4aa40ed3) - ensure safe removal of last child in account selector _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ad73995`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ad7399565a5a6af44b88d714bff3ba5b4bcc6c95) - simplify arcadeData parameter in account creation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`02c744c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/02c744c53e73e7093a9b0b88041023e1873cd524) - clean up string interpolation in tour service messages _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b7c74b9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b7c74b9aa3615e2a679bf8d3a1bf89b188bcc908) - ensure safe deletion of account data by setting it to undefined _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4f2ddd0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4f2ddd0b2dade09f4f2d1f21d63fadb8db9bf94f) - clean up string formatting and remove unnecessary line breaks in options service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`b8e710a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b8e710aa2ca4b00344ed4432868819f4b29e75e4) - use optional chaining to simplify error message handling in options service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`13ecbf3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/13ecbf3f78512019a3cb72d387ae7fbede24b54b) - refactor account preview updates for improved readability and maintainability _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ae20462`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ae204628542257c1822093db3e3a70fd37b47fdc) - use optional chaining to simplify profile URL check in handleViewProfile _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`116b3b6`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/116b3b67187a1a200deceecda7327bcb966019f8) - move helper layer styles to the correct section for better organization _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`168fbfb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/168fbfb2be3b9ee2304a84da0c0fdda367a90914) - rename error and success message IDs for account management clarity _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e7c1c63`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e7c1c6325d8d30cf050b7030ef1cbc6ec567bb46) - remove unused PreviewUtils import from account UI components _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`95b76b9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/95b76b985d14bb911090296f5874f90b61607398) - prevent unused variable warning in isValidUrl function _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`09f20a3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/09f20a30bb848a0660f9398d031cf10385a56e68) - update UI text to English and remove unused browser badge setup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7ac37d7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7ac37d776e2250e62c42f709bb5dffc9098d2ee9) - remove i18n any cast _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`969ca18`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/969ca1857e68bf6a2e54092e92c36f88f43b8d46) - remove any type usage _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`2c0a893`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2c0a893903f0a61314fc2e513af4ee0bb111675c) - correct storage item types _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6232c05`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6232c058d5fb12c09d6450dd276894147d939f0c) - bump version to 1.1.6 _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`dbc7cc4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/dbc7cc497aa5763789e46c00a723aadb0ff6a65e) - remove unused dependencies from package.json and yarn.lock _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.1.5] - 2025-08-02

### :sparkles: New Features

- [`e8744f2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e8744f2a9207310a2dcf706ecb64f34e96c9fe43) - add markdown service and integrate markdown rendering in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1b11f31`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1b11f31a7f9a73fc003c906e6f25a869b75cbfc1) - Enhance Markdown rendering and link handling in popup _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`325d243`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/325d2431497fcec1a3be3b6290959a868b6d8823) - enhance link opening functionality with improved error handling and user notifications _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`4bcc4e4`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4bcc4e4b52da9586e1c56903463f4aeb4a08c6e0) - update developer URL to use HTTPS for improved security _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f159ff1`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f159ff1bc80ba0348733d2bdb77af2aa63d4f82f) - remove unnecessary padding from blockquote styling in markdown _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f8daaf8`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f8daaf82551437bcbff09aac5f14eac1777c67bb) - remove commented-out card for leaderboard from settings section _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a363c9b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a363c9bda860355911e279e5fa4a00608c22ba55) - remove unused parameter from showLinkFallbackMessage function _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`910e7d3`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/910e7d33195613bf8628fb303bd5a16be8b513fd) - remove deprecated extensionApi property from config _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`25520ac`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/25520ac77373a9435e75439d4f29151bf028f599) - update markdown content selector and enhance loading/error handling _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`be0dc82`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/be0dc820058495b37be3b0064700fb2b51a78c87) - update version to 1.1.5 and add marked dependency _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.1.4] - 2025-07-27

### :sparkles: New Features

- [`ea900ba`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ea900baa8a5c225c90d5f84f68d1b1dacd880c8f) - Add services for API client, arcade data, badges, and UI management _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`2387323`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/2387323be1cbf85d094aace744b957e603def55e) - Add architecture and refactoring summary documentation _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5dad0fa`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5dad0fa1e945baf1356572f4d36e708d68aaedd6) - Enhance search service with improved identifier extraction and compatibility checks _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`db5f26a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/db5f26a5cc4fe47ea6770235f8e49f4f8e28bd82) - Implement Arcade Points Scraping without API _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a0a9c83`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a0a9c83e1ed07626f741ef0d04f0e5f9e98d6701) - Integrate real HTML structure for arcade scraping service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f33802a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f33802af4c823fa5cde845af91b0617436e9a33a) - Add CSV export functionality and arcade dashboard scraping service _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7cdff44`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7cdff44414bd59707b93aa2ac520c317a4488754) - Add functionality to export available arcade events to CSV _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`147a547`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/147a54770082e877ae203ef0f9e2e454459d3a5a) - Enhance arcade points calculation to include Level badges _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`39bfa17`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/39bfa17e66b4ed0af5de3a2d30e4d56477709491) - Implement enhanced matching logic in SearchService with flexible filtering criteria _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`6278d98`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6278d986e7b7c157c144b74f1d196b59b6d5ad8b) - Add Google and YouTube search functionality for labs without solutions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`d3233d2`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d3233d2dd777fc8a79903789fe4bc7405da6459d) - Add i18n setup for translation handling in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`7dfe5eb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7dfe5eb1b046eab4a877cf064421811d1048de9e) - remove console logs for cleaner code and improved performance _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f2e4269`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f2e4269db9694e8b52afcd96f84013d5e6e4bbac) - clean up code formatting and remove unnecessary console logs _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f47e03e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f47e03e82fb17d55ac23160ed2a4832debc867af) - convert ApiClient class to a singleton function and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`7d23e83`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7d23e83abb0dfbcd017fd1521e4485b4c47728ba) - convert service classes to object literals and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`24a00e0`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/24a00e01c72b55041f65f9aeaddef8c195bb33f6) - enhance global interface for UIComponents search functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`369e293`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/369e293c9a87b55487a92197b90a6a580d221ea5) - convert StorageService class to a module with standalone functions _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`e0237c9`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/e0237c994ba83f8eb5368727a632b6706aa3edb0) - convert BadgeService class to an object literal and simplify method access _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`ac62736`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/ac6273620384f23aa70b1cffbe501a927aa9b5f1) - remove unused variable from main function and clean up imports in SearchService _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`15cb36a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/15cb36ac86f07002e64e59cdd29ad67b099b28ae) - Remove architecture and refactoring summary documentation files _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`f9edc0e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f9edc0eed7a09f9a8b27fcb1136aad009eeb8849) - Bump version to 1.1.4 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.1.3] - 2025-06-21

### :sparkles: New Features

- [`3fd648b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3fd648bdb90e964f16ab3c5caf8c5c8c9e70f2b4) - integrate Fuse.js for improved fuzzy search functionality and update version to 1.1.3 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`7d9b66a`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/7d9b66a5775a41105c3271c4c0c2cfcba1912a42) - clean up formatting and improve URL handling in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`730e50f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/730e50f6c581340749209b2efe75388518868f57) - clean up formatting and improve readability in content script _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.1.2] - 2025-05-27

### :wrench: Chores

- [`b40c0eb`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/b40c0eb8d058413d3502610fdf0ba9e8d5f247b1) - update node engine requirement to >=22
- [`8bf4813`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8bf4813b00161c3962b692d9de1e8c3dac29bd50) - update node engine requirement to >=22 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.1.1] - 2025-05-24

### :recycle: Refactors

- [`6d1dc39`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/6d1dc390b4ff6cc77757364ee7e91a1c72f90061) - move video toggle functionality to main.tsx _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :wrench: Chores

- [`fd731e5`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/fd731e5614cddc39d6c0835347e57ad3091ad37c) - bump version to 1.1.1 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.0.9] - 2025-04-16

### :sparkles: New Features

- [`86a036c`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/86a036c99713ebadd944428158cf06cec5d6735f) - add new icon and remove old logo _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`f959733`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/f959733878623b6dbe5042b0b9dbeb473e6824d2) - Detected usage of the any type JS-0323 _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`d0c96dd`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/d0c96dd48cbb65b3b8cc83ea30c4fe8b18764f80) - remove unused pageInfo from SEARCH*POSTS_QUERY and improve type definitions *(commit by [@hoangsvit](https://github.com/hoangsvit))\_
- [`551a013`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/551a013dd90dbe0d3f26488fc660229d3e6f34b6) - clean up code formatting and improve query text extraction logic _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0f84523`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0f84523f0ef26afd811679b2e27d44095f530182) - remove unnecessary console log for query text in fetchPostsOfPublicationOnce _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1bb7251`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1bb7251051205152393ee4cd7c16bb9b13b2e609) - enhance UI updates and improve profile data handling in options page _(commit by [@hoangsvit](https://github.com/hoangsvit))_

## [1.0.8] - 2025-04-15

### :sparkles: New Features

- [`a218fad`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a218fad99473dd0799bbb5d1a54c69b67d2fa158) - add Firefox submission steps and environment variables to release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`765d538`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/765d53888e409a838ffcb8d01b9e7ff52ea45413) - :wrench: UAParser _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :bug: Bug Fixes

- [`9eb2779`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9eb2779d958fcbb2d5c02709a873696f9b066c22) - ensure submission to stores only runs on tagged releases _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5786c4b`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5786c4b706dbde0b5c8dc8c5bcef55dbd45a295b) - ensure cache directories exist before caching Yarn dependencies _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`adc2a5e`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/adc2a5eb092e9ae3f59a6d8a5c3712aad0871993) - update release workflow to include Chrome zip submission and add missing secrets _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4476da7`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4476da7b87731b9d8205b2d8d522571c80b4dbf2) - disable conditional check for Chrome zip submission in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`4e7f88f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/4e7f88fd4a89f0e73d830a7a62f388689ed27f50) - remove conditional check for GitHub ref in store submission step _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`92a6456`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/92a64565028101ebc7bc06a37ff2f000850014d0) - comment out CHANGELOG.md commit step and conditional check for store submission _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8f4b638`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8f4b6382f854d927e8b84f7642d22675477cb10d) - comment out CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`9335a87`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/9335a878f9fb9a8922aaf016aff1ab2b61708394) - restore CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1ac9b7d`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1ac9b7d6478e59f509a693c9c36ed65cc8bdb6b5) - remove branch trigger from release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`5eb6608`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/5eb660816ed90c36cf72eb085c29ccb468da40ad) - restore CHANGELOG update and commit steps in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`1ba2580`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/1ba2580775fc2e902a2b3c09e07cd0dfd2fba892) - update version to 1.0.8 in package.json _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`a065dde`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/a065dde85c62029c199c6b7c6ed43f13385942e4) - correct tag pattern in release workflow _(commit by [@hoangsvit](https://github.com/hoangsvit))_

### :recycle: Refactors

- [`710a8ad`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/710a8ad66b063027e887e0d25ae46c1074f99db7) - streamline Yarn caching and improve build output verification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`0c92d9f`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/0c92d9fbff9c2e5ba503fba4bbadb4d7d4e63dba) - improve Yarn caching setup and simplify build output verification _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`48ac114`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/48ac11461724cf87ee604ffa951fc95a0eafd755) - remove branch restriction from release workflow and standardize cache syntax _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`8637831`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/8637831a3998d97c70622dbdef4d1665b49152b3) - restrict tag pattern for release workflow and add CHANGELOG update steps _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`51bf531`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/51bf531655109f8d1d7ce0ef8e16f5cdf44d2508) - remove branch restriction from release trigger _(commit by [@hoangsvit](https://github.com/hoangsvit))_
- [`3995f75`](https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/commit/3995f75ee63995a87969f2b127505538726b0734) - add sortBy parameter to searchPostsOfPublication query and update fetch function _(commit by [@hoangsvit](https://github.com/hoangsvit))_

[1.0.8]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.0.7...1.0.8
[1.0.9]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.0.8...1.0.9
[1.1.1]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.0...1.1.1
[1.1.2]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.1...1.1.2
[1.1.3]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.2...1.1.3
[1.1.4]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.3...1.1.4
[1.1.5]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.4...1.1.5
[1.1.6]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.5...1.1.6
[1.1.7]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.6...1.1.7
[1.2.1]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.1.7...1.2.1
[1.2.2]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.1...1.2.2
[1.2.3]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.2...1.2.3
[1.2.4]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.3...1.2.4
[1.2.5]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.4...1.2.5
[1.2.6]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.5...1.2.6
[1.2.7]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.6...1.2.7
[1.2.8]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.7...1.2.8
[1.2.9]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.8...1.2.9
[1.2.10]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.9...1.2.10
[1.2.11]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.10...1.2.11
[1.2.12]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.11...1.2.12
[1.2.13]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.12...1.2.13
[1.2.14]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.13...1.2.14
[1.2.15]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.14...1.2.15
[1.3.0]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.2.15...1.3.0
[1.3.1]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.3.0...1.3.1
[1.3.2]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.3.1...1.3.2
[1.3.3]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.3.2...1.3.3
[1.3.4]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.3.3...1.3.4
[1.3.5]: https://github.com/ePlus-DEV/google-cloud-skills-boost-helper/compare/1.3.4...1.3.5
