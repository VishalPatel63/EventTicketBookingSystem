# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


PS C:\Users\visha\OneDrive\Documents\Desktop\incubyteProject\EventTicketBookingSystem> cd server
PS C:\Users\visha\OneDrive\Documents\Desktop\incubyteProject\EventTicketBookingSystem\server> npm test

> server@1.0.0 test
> jest --runInBand

 PASS  tests/auth.login.test.js (5.791 s)
  ● Console

    console.error
      ◇ injected env (6) from .env

      1 | // require("dotenv").config();
    > 2 | require('dotenv').config();
        |                   ^
      3 |
      4 | function required(name){
      5 |     const value = process.env[name]?.trim();

      at W (node_modules/dotenv/dist/index.cjs:6:151)
      at Object.M [as configDotenv] (node_modules/dotenv/dist/index.cjs:6:1119)
      at Object.Y [as config] (node_modules/dotenv/dist/index.cjs:6:1226)
      at Object.config (config/env.js:2:19)
      at Object.require (app.js:5:17)
      at Object.require (tests/auth.login.test.js:3:13)

 PASS  tests/auth.register.test.js
  ● Console

    console.error
      ◇ injected env (6) from .env

      1 | // require("dotenv").config();
    > 2 | require('dotenv').config();
        |                   ^
      3 |
      4 | function required(name){
      5 |     const value = process.env[name]?.trim();

      at W (node_modules/dotenv/dist/index.cjs:6:151)
      at Object.M [as configDotenv] (node_modules/dotenv/dist/index.cjs:6:1119)
      at Object.Y [as config] (node_modules/dotenv/dist/index.cjs:6:1226)
      at Object.config (config/env.js:2:19)
      at Object.require (app.js:5:17)
      at Object.require (tests/auth.register.test.js:3:13)

 PASS  tests/bookingService.book.test.js
 PASS  tests/uploadEventImage.test.js
 PASS  tests/eventService.parse.test.js

Test Suites: 5 passed, 5 total
Tests:       57 passed, 57 total
Snapshots:   0 total
Time:        14.956 s, estimated 19 s
Ran all test suites.