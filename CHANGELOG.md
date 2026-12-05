# @ncontiero/changelog-github

## 3.2.0

### Minor Changes

- [`0cefffc`](https://github.com/ncontiero/changelog-github/commit/0cefffc9c95cd58263937167bea11f049264d741) - feat: support frontmatter metadata overrides (`_:`) in `getReleaseLine`

- [`a3e4b22`](https://github.com/ncontiero/changelog-github/commit/a3e4b2281c0af611810d844b6dd9edb9c635f28a) - feat: support `GITHUB_SERVER_URL` and `GITHUB_REPOSITORY` environment variable fallback

- [`7fbd252`](https://github.com/ncontiero/changelog-github/commit/7fbd2522588b6203bd5fcada5367b8cf9484acf1) - feat: auto-link issue and PR references (`[#123](https://github.com/ncontiero/changelog-github/issues/123)`) in changelog summaries

### Patch Changes

- [`6185938`](https://github.com/ncontiero/changelog-github/commit/618593851af326f27183b5617c6e9860d5c9714a) - chore: declare supported Node.js `engines` (`^22.21 || ^24.10 || >=26`) in `package.json`

## 3.1.0

### Minor Changes

- [`3d3fe24`](https://github.com/ncontiero/changelog-github/commit/3d3fe2476b20f5d109688f4627ac7c66ac4826d1) - feat: migrate to `@changesets/get-github-info` v1

### Patch Changes

- [`99441d5`](https://github.com/ncontiero/changelog-github/commit/99441d57edcf3834a39542ff796af15e7902ab1d) - chore(build): disable sourcemaps to reduce package size

## 3.0.0

### Major Changes

- [`583ee2d`](https://github.com/ncontiero/changelog-github/commit/583ee2dd80a41bef9effd305c246cf0abec68d16) - build: drop CJS build, now it's ESM-only

### Minor Changes

- [`2111a1d`](https://github.com/ncontiero/changelog-github/commit/2111a1dd5202d3dcf8122f2a7ddd69f5792a7326) - feat: add `ignoreUsers` option to exclude specific usernames from being thanked

### Patch Changes

- [`5d18840`](https://github.com/ncontiero/changelog-github/commit/5d1884028df5d8907d822aa59996e62d06eac7cd) - chore: remove dotenv dependency and configuration usage

- [`ada0cda`](https://github.com/ncontiero/changelog-github/commit/ada0cda453432ab506eb199b607745744e749227) - refactor: improve formatting and options checking, rewrite README with complete examples and advanced features

- [`864753e`](https://github.com/ncontiero/changelog-github/commit/864753efdebcf36c3b79a1e5733d43d65a8c39f6) - docs: update README badges to use npmx.dev and main branch license link

## 2.1.4

### Patch Changes

- [`4a1c2df`](https://github.com/ncontiero/changelog-github/commit/4a1c2dfad304c25eba0d94bb8b1297218e1b42fb) - refactor: extract changelog parsing regex constants

- [`194463a`](https://github.com/ncontiero/changelog-github/commit/194463a9ed22496b0e26e56c6f297d9f9f9f70d5) - refactor: improve typescript and test typings configuration

- [`76bd5b0`](https://github.com/ncontiero/changelog-github/commit/76bd5b06d095d1855101228fe12261bac4913d5f) - chore: shorten linked commit hash in changelog entries

## 2.1.3

### Patch Changes

- [`7a9b5a2`](https://github.com/ncontiero/changelog-github/commit/7a9b5a200347e74d1d7cdf3464f58d3b00cf6bea) - refactor(build): migrate from tsup to tsdown

- [`a5527f0`](https://github.com/ncontiero/changelog-github/commit/a5527f037d0992e7c298998132435830bc597536) - chore(deps): update tooling dependencies and TypeScript config

## 2.1.2

### Patch Changes

- [`303f605`](https://github.com/ncontiero/changelog-github/commit/303f6052456c77b6f9aa1a757e89918b018e9646) - chore(package): add keywords to package.json

## 2.1.1

### Patch Changes

- [`41ab491`](https://github.com/ncontiero/changelog-github/commit/41ab491cf10399d11c87a0b356470bbed792967f) - chore(deps): update dependencies

## 2.1.0

### Minor Changes

- [`9add529`](https://github.com/ncontiero/changelog-github/commit/9add529e0302633def27bc713afabfeec452563b) - feat: project migrated from `@dkshs/changelog-github` to `@ncontiero/changelog-github`

## @dkshs/changelog-github

### 2.0.0

#### Major Changes

- [`1d1ccde`](https://github.com/ncontiero/changelog-github/commit/1d1ccde72beb805b0e2480e59bdc8113a99fc311) - refactor: move project from `@dkshs/changelog-github` to `@ncontiero/changelog-github`
  - To migrate, run the following command with your package manager:

  `npm rm @dkshs/changelog-github && npm i -D @ncontiero/changelog-github`

  ```diff
  {
  -  "changelog": ["@dkshs/changelog-github"],
  +  "changelog": ["@ncontiero/changelog-github"],
  }
  ```

### 1.0.6

#### Patch Changes

- [`b4055d2`](https://github.com/dkshs/changelog-github/commit/b4055d2e3185f307f8fd2ee156f10f49b5425935) - chore: format code

### 1.0.5

#### Patch Changes

- [`4ce3292`](https://github.com/dkshs/changelog-github/commit/4ce329215bfe90640df55f573715131b2c9e6fc7) - update(deps): bump tsup to 8.0.2

- [`d72e929`](https://github.com/dkshs/changelog-github/commit/d72e9291dd2938134d0308cd60ab709048db347e) - update(deps): bump dotenv to 16.4.5

### 1.0.4

#### Patch Changes

- [`e47a627`](https://github.com/dkshs/changelog-github/commit/e47a62715127c7c960cd1e41f097b624a5721a7f) - update: changing from `commonjs` to `module`.

- [`ee640aa`](https://github.com/dkshs/changelog-github/commit/ee640aa6d641285c9041449eaa1ba0e848151c98) - fix: `repo` option not found error.

### 1.0.3

#### Patch Changes

- [`cff3ec2`](https://github.com/dkshs/changelog-github/commit/cff3ec2f12b86ced6d3c3268fb1e2affc29707f5) - update(deps): bump @changesets/get-github-info from 0.5.2 to 0.6.0.

### 1.0.2

#### Patch Changes

- [`6722b04`](https://github.com/dkshs/changelog-github/commit/6722b0463c4bf02c87f600edc17d35577daa0c53) - fix(docs): formatting of codes blocks in README.

### 1.0.1

#### Patch Changes

- [`c64a60b`](https://github.com/dkshs/changelog-github/commit/c64a60b5ce02ed2cb39d6158e1f2e97abde24cc5) - update(docs): updating the readme to follow the new main version.

### 1.0.0

#### Major Changes

- [`3de0729`](https://github.com/dkshs/changelog-github/commit/3de072970dc5a322b2748eeb53996db64bd1b5d4) - feat: removing the `notUser` option in favor of the `exclude` object.

- [`3de0729`](https://github.com/dkshs/changelog-github/commit/3de072970dc5a322b2748eeb53996db64bd1b5d4) - feat: adding option to remove pull release, commit and user within the `exclude` option.
