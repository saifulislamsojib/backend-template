# Changelog

## [1.7.1](https://github.com/saifulislamsojib/backend-template/compare/v1.7.0...v1.7.1) (2026-12-20)


### Bug Fixes

* **auth:** limit new passwords to 72 UTF-8 bytes ([3d58405](https://github.com/saifulislamsojib/backend-template/commit/3d584054ffe042b630f03be79a53a8d07588948a))
* **config:** enforce bounds on numeric environment variables ([fe5acbb](https://github.com/saifulislamsojib/backend-template/commit/fe5acbbf7b0fad234f03b69ddcacb70bd11e1a7f))
* **http:** redact app keys and apply CORS before body parsing ([3e41990](https://github.com/saifulislamsojib/backend-template/commit/3e419905ab57d4a3012dca9220a0f25cda5286ac))
* **logger:** redact Set-Cookie headers from logs ([184304a](https://github.com/saifulislamsojib/backend-template/commit/184304a72961ca835b5f3d94e7917e46bdc3ff92))
* **middleware:** sanitize request body parser errors ([a8ab377](https://github.com/saifulislamsojib/backend-template/commit/a8ab377a2ba448bcb925dc384c83ceca1c6e4a8c))

## [1.7.0](https://github.com/saifulislamsojib/backend-template/compare/v1.6.0...v1.7.0) (2026-12-20)


### Features

* **docs:** add Scalar OpenAPI reference ([605c715](https://github.com/saifulislamsojib/backend-template/commit/605c7158bde3c12cf758154e763cf3fb451dd157))


### Bug Fixes

* **server:** bound shutdown time and guard against repeated calls ([85627d4](https://github.com/saifulislamsojib/backend-template/commit/85627d491e75d048d5dc3cd4ec1f9f00e8e01b89))

## [1.6.0](https://github.com/saifulislamsojib/backend-template/compare/v1.5.0...v1.6.0) (2026-12-03)


### Features

* **skills:** add coding standards and best practices for MongoDB and Mongoose ([d5e2a43](https://github.com/saifulislamsojib/backend-template/commit/d5e2a432215d3a442bdaa47645873d16779939c2))


### Bug Fixes

* **package:** add bun engine requirement to package.json ([f1ee904](https://github.com/saifulislamsojib/backend-template/commit/f1ee90426f0bad9a6f4b5e14a7572aab2216b9f3))

## [1.5.0](https://github.com/saifulislamsojib/backend-template/compare/v1.4.0...v1.5.0) (2026-11-17)


### Features

* **build:** add GitHub Actions workflow for building and pushing Docker images ([38e3a13](https://github.com/saifulislamsojib/backend-template/commit/38e3a13ac73432316d6d9cdd21634a1109613df7))


### Bug Fixes

* **auth:** normalize emails and tighten validated payload types ([eaadfb6](https://github.com/saifulislamsojib/backend-template/commit/eaadfb680d0108e7ea3f9a70cf6ea88cb2be7386))
* **notFound:** correct parameter name in JSDoc for request object ([4134872](https://github.com/saifulislamsojib/backend-template/commit/413487264215e35d4d6c2d35908972003cbad1b8))

## [1.4.0](https://github.com/saifulislamsojib/backend-template/compare/v1.3.0...v1.4.0) (2026-11-16)


### Features

* **bun:** add optional Bun runtime and bundler support ([98b3c5b](https://github.com/saifulislamsojib/backend-template/commit/98b3c5b8cb27a564610a539a4eec9f5779d5ed34))
* **validateRequest:** support validating params and query targets ([4d0b90c](https://github.com/saifulislamsojib/backend-template/commit/4d0b90c0ee299d253e48511d7e084dd4c75a1ac7))

## [1.3.0](https://github.com/saifulislamsojib/backend-template/compare/v1.2.2...v1.3.0) (2026-08-11)


### Features

* **action:** update project dependencies and GitHub Actions versions ([3844665](https://github.com/saifulislamsojib/backend-template/commit/3844665fec618679706a1e756d5334beaaba7029))

## [1.2.2](https://github.com/saifulislamsojib/backend-template/compare/v1.2.1...v1.2.2) (2026-08-10)


### Bug Fixes

* **uploader:** harden file uploads by mapping multer errors, validating content via magic bytes ([d06979f](https://github.com/saifulislamsojib/backend-template/commit/d06979f89ce0679908fa9f93154fa05c249b2765))

## [1.2.1](https://github.com/saifulislamsojib/backend-template/compare/v1.2.0...v1.2.1) (2026-08-10)


### Bug Fixes

* **env:** update .env.example to pass validation and add regression test added ([fd40cb6](https://github.com/saifulislamsojib/backend-template/commit/fd40cb6743bc0a8b958424e55e6c586bf6bdda64))

## [1.2.0](https://github.com/saifulislamsojib/backend-template/compare/v1.1.2...v1.2.0) (2026-08-02)


### Features

* **auth:** add Redis rate limiting and App Key API authentication ([a658117](https://github.com/saifulislamsojib/backend-template/commit/a6581175afbc5535bd03cee01e23e76e37b0a183))

## [1.1.2](https://github.com/saifulislamsojib/backend-template/compare/v1.1.1...v1.1.2) (2026-07-28)


### Performance Improvements

* **db:** optimize database queries using lean, exists, and updateOne operations ([33abfa8](https://github.com/saifulislamsojib/backend-template/commit/33abfa809d939d98c7fed9e3a19305ead4361f98))

## [1.1.1](https://github.com/saifulislamsojib/backend-template/compare/v1.1.0...v1.1.1) (2026-06-30)


### Bug Fixes

* **lint:** standardize script naming, update mongoose types, and clean up linting configurations ([134bc06](https://github.com/saifulislamsojib/backend-template/commit/134bc068760b27dd1ee5f99fbe1ea2ab837943f3))

## [1.1.0](https://github.com/saifulislamsojib/backend-template/compare/v1.0.0...v1.1.0) (2026-04-28)


### Features

* **package:** minimum release age added ([2df76a8](https://github.com/saifulislamsojib/backend-template/commit/2df76a838bbe0e49db1ae442cb1c39c02b4ec4b3))

## 1.0.0 (2026-04-28)


### ⚠ BREAKING CHANGES

* **commit-lint:** commit lint local and ci added
* **commit-lint:** commit lint local and ci added
* **commit-lint:** commit lint local and ci added
* **commit-lint:** commit lint local and ci added

### Features

* **auth-cookie:** auth cookie added ([f82546e](https://github.com/saifulislamsojib/backend-template/commit/f82546e1781e293ea33689ec9ce269406ebec37a))
* **commit-lint:** commit lint local and ci added ([de40d1e](https://github.com/saifulislamsojib/backend-template/commit/de40d1e841a1b1313174943715151d7911681a0f))
* **commit-lint:** commit lint local and ci added ([50eb12f](https://github.com/saifulislamsojib/backend-template/commit/50eb12fe8e586aadd558804f80488c47e17200bc))
* **commit-lint:** commit lint local and ci added ([58afc8d](https://github.com/saifulislamsojib/backend-template/commit/58afc8d766225cd74b1ca480d4e3a24bc2a39c3a))
* **commit-lint:** commit lint local and ci added ([13c0f95](https://github.com/saifulislamsojib/backend-template/commit/13c0f951d44ac107698bbe1885008f905bb17394))
* **dev:** dev run using tsx from ts-node-dev and node updated to v22 and deps updated ([a612921](https://github.com/saifulislamsojib/backend-template/commit/a612921b93a13c919fa5d468bc74bf79018fa9e7))
* **dev:** dev run using tsx from ts-node-dev and node updated to v22 and deps updated ([96079c6](https://github.com/saifulislamsojib/backend-template/commit/96079c6a414af6b52769d4b5053d7fc84ecdae6a))
* docker compose run with de touch mode ([d9f577d](https://github.com/saifulislamsojib/backend-template/commit/d9f577da036901d5b44240c02c2422f9e104d8c9))
* docker file added ([20fc139](https://github.com/saifulislamsojib/backend-template/commit/20fc139f5215cc6c0808c9834a1789df517aae97))
* docker for development added and nodemon to ts-node-dev local server converted ([b12255b](https://github.com/saifulislamsojib/backend-template/commit/b12255bf1899f915262dfdc7abd72ace7a78a202))
* docker stage added ([103bf18](https://github.com/saifulislamsojib/backend-template/commit/103bf188e0c5c97bf0124f7c83d3ae9e48e30ee4))
* **eslint9&jest-to-vitest:** eslint v9 added and vitest added ([a2f0368](https://github.com/saifulislamsojib/backend-template/commit/a2f03680007163d2c414d1659c005ddd197a2ff1))
* **eslint:** eslint strict type check added ([f47087b](https://github.com/saifulislamsojib/backend-template/commit/f47087b421eeb292c9ae0b1f89da4ccfb66d0b65))
* **eslint:** eslint updated and path alias updated to node native ([d9c36e2](https://github.com/saifulislamsojib/backend-template/commit/d9c36e20f90e590ed4a89fde47b3cab9e3610deb))
* **github-action:** code checker github action added ([e6fdcbc](https://github.com/saifulislamsojib/backend-template/commit/e6fdcbc5e54b3349bd6da544adc05698568c43b1))
* **github-action:** code checker github action redis added ([3b69ba2](https://github.com/saifulislamsojib/backend-template/commit/3b69ba2e0472d540f7f18f13de7d70cd933c3e1f))
* **github-action:** release please added ([4b086ac](https://github.com/saifulislamsojib/backend-template/commit/4b086ac98e6071363dedf22a15d34bbaa1e56e31))
* global error statusCode response added ([25fabf6](https://github.com/saifulislamsojib/backend-template/commit/25fabf6141d83c16091a4509ade7609c30df90b1))
* **helmet:** hlmet added ([c01c379](https://github.com/saifulislamsojib/backend-template/commit/c01c379f74b57b610e5219453326865834d2e6e1))
* **import:** ts import added ([ca00d75](https://github.com/saifulislamsojib/backend-template/commit/ca00d758d1e705877bd9b92e036cc1efab695d49))
* js docs added for all reuseable functions, utils, global middlewares ([4fe23cc](https://github.com/saifulislamsojib/backend-template/commit/4fe23cc5b8fd3de45e00c2124edf117218b3a4fa))
* logs save in files ([0dad8d3](https://github.com/saifulislamsojib/backend-template/commit/0dad8d35a1c00ef40082b26a2de5fd8c64b991ee))
* **mongodb-test:** test mongodb updated ([161f7ed](https://github.com/saifulislamsojib/backend-template/commit/161f7ed0d602cc384308b74531e2f5dbe25da0e1))
* morgan added ([8c00312](https://github.com/saifulislamsojib/backend-template/commit/8c0031207c5e2a73cad0f64d9ca0d8af07b3d18f))
* **path-resolver:** node run path resolver added ([ad2fe90](https://github.com/saifulislamsojib/backend-template/commit/ad2fe907b966d1d676e0a75b6f3e119f621a45f2))
* pino added for logger and morgan removed ([2eea727](https://github.com/saifulislamsojib/backend-template/commit/2eea727656b3b2732be0b4c1c6825cdeee28934f))
* **pnpm-update:** pnpm v9 to v10 ([1fb1185](https://github.com/saifulislamsojib/backend-template/commit/1fb1185c5423651ec30c1fc1809fe2416648776c))
* **pnpm-update:** pnpm v9 to v10 ([e268709](https://github.com/saifulislamsojib/backend-template/commit/e268709b0ee78ebc4c07e3a61f6c4b158ad08c82))
* **redis-docker:** redis server added in docker compose ([d169502](https://github.com/saifulislamsojib/backend-template/commit/d1695027a306ad24f6e3c779c3791161adb4a7d6))
* **redis:** redis for cache added ([dc22d59](https://github.com/saifulislamsojib/backend-template/commit/dc22d593c9b8aa5b98e4003011a192988b94a801))
* test db connetct time out issue fixed ([8b9c01e](https://github.com/saifulislamsojib/backend-template/commit/8b9c01e619b95ab5f9585142d9decf7ffa8d3eb8))
* **test-load-env:** test load env not load in ci and with catch ([36a7b83](https://github.com/saifulislamsojib/backend-template/commit/36a7b830e055de329e6df39c1296ef7822cba10a))
* ts config updated ([40d0bc8](https://github.com/saifulislamsojib/backend-template/commit/40d0bc819d582aa45166512c6ca2d73ffe6ddf83))
* **ts-node-native:** native node ts run added ([06e96e4](https://github.com/saifulislamsojib/backend-template/commit/06e96e4eacd7ddbeb7b52e6c304ffb4e4a8df649))
* **type:** type commonjs to esm converted ([1463629](https://github.com/saifulislamsojib/backend-template/commit/1463629ab45493aa0663fe8f133de62924d14580))


### Bug Fixes

* api issues fixed ([394ff9d](https://github.com/saifulislamsojib/backend-template/commit/394ff9d52e1b734cd7359a8f4cc714f9452ae1c8))
* auth check issue fixed ([37f87d7](https://github.com/saifulislamsojib/backend-template/commit/37f87d7c01e82766aa19efee0e3d01d1de4c0719))
* **catchAsync:** catchAsync updated ([206a884](https://github.com/saifulislamsojib/backend-template/commit/206a884449a07f5904d395c665d447df4f6889a6))
* **docker-compose:** docker compose for stage and dev file renamed ([88e5bdb](https://github.com/saifulislamsojib/backend-template/commit/88e5bdb14c936627d59160cec24125ba13e70bba))
* **docker-eslint:** docker and eslint issue fixed ([1aa66e9](https://github.com/saifulislamsojib/backend-template/commit/1aa66e9afc087f075bd585ed2594700a78f2470f))
* elsint run for dts ([f3e2cc9](https://github.com/saifulislamsojib/backend-template/commit/f3e2cc9d1f8309ff2abc7fd8c77b1378f70b0919))
* elsint run for dts ([19ffb0d](https://github.com/saifulislamsojib/backend-template/commit/19ffb0ddd256f7be65d2dbe88edc67e3821d0171))
* eslint issue fixed ([2821294](https://github.com/saifulislamsojib/backend-template/commit/28212944490d5c0a63a40c06ab34cecc172dc6bb))
* eslint issue fixed ([8966be2](https://github.com/saifulislamsojib/backend-template/commit/8966be2d2200e55a60bc529889ddac92179ddda0))
* **eslint:** eslint ignores fixed ([5f511d5](https://github.com/saifulislamsojib/backend-template/commit/5f511d5efbf3e29eb240d11d89c7551ec07512fd))
* **eslint:** eslint some issue fixed ([affb5de](https://github.com/saifulislamsojib/backend-template/commit/affb5def3b66c5310bd5ae166d2a04d9accac93a))
* **import-type:** import type issue fixed ([08f1a4d](https://github.com/saifulislamsojib/backend-template/commit/08f1a4dc91b4932cec90da5acae03f1f37448dfc))
* **lint:** lint issue fixed ([a959ec6](https://github.com/saifulislamsojib/backend-template/commit/a959ec676c28cda8785327b01860d3859d8bb878))
* **logger-in-test:** logger set silent in test env ([30382d9](https://github.com/saifulislamsojib/backend-template/commit/30382d9e5b25e63582d61599025f2f7b2a22b811))
* **module:** module type issue fixed ([ae0f1b9](https://github.com/saifulislamsojib/backend-template/commit/ae0f1b9a91ae151771ce43a6173271d4f3732cb4))
* **pino:** pino fixed ([17e8c37](https://github.com/saifulislamsojib/backend-template/commit/17e8c3756864cc97fdcd300be935be7edaf7a236))
* prettier command extra space removed ([b3fa6ce](https://github.com/saifulislamsojib/backend-template/commit/b3fa6ce75d47e16a0b2bb5a639b26bbd6176f47c))
* sonic boom issue fixed ([9cc500c](https://github.com/saifulislamsojib/backend-template/commit/9cc500c7f84f37271cbe688b0856e51e82645021))
* test for auth ([1f7af90](https://github.com/saifulislamsojib/backend-template/commit/1f7af90306da32f37ac7015ca4f9cfda2f2b19f2))
* **test:** test utils updated ([98ba033](https://github.com/saifulislamsojib/backend-template/commit/98ba033d2160b0168e9e3e17868f906450a6c456))
* **test:** test utils updated ([cbd3840](https://github.com/saifulislamsojib/backend-template/commit/cbd3840f814241c0850b0a248bc754371bfd1755))
* **test:** test utils updated ([ca022aa](https://github.com/saifulislamsojib/backend-template/commit/ca022aa86aef64a6d28cbd7a067942beaea71da2))
* transpile-only issue in ts node dev ([748a211](https://github.com/saifulislamsojib/backend-template/commit/748a2117c620d4d33d0aa62534972fc40b46f26e))
* ts config file updated ([a7ec4d7](https://github.com/saifulislamsojib/backend-template/commit/a7ec4d76735a61a6365f61e3292421ac972d2ff2))
* **validate-request:** validate request with zod array added ([5139d67](https://github.com/saifulislamsojib/backend-template/commit/5139d67f6c7ab15f9f54cee459e75c9a39d08672))
