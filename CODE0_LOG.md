# Code0 log

Notes on the three things I used the Code0 VS Code extension for, on 19 December 2026. It ran on free OpenRouter models. Code0 asks before it changes a file, and I approved each change before it was saved.

## 1. API error handling

**What I asked for:** one place that turns every error into JSON. A 400 for bad data or a bad id, a 404 for an address that doesn't exist, and a 500 for anything else, without showing the details.

**What I got:** a new file, `server/middleware/errorHandler.js`, plus a 404 handler, both connected after the routes. They're in `server/app.js` now.

**What went wrong:** most of it worked: a missing name, a negative package, a bad id and a wrong address all gave the right error. Two things didn't:
- Broken JSON in a request gave a 500, when it should be a 400. The mistake is in the request, not the server.
- There was a 404 check inside the error handler that could never run. An unknown address isn't an error in Express, so it never gets there.

**How it ended:** a second prompt fixed both.

**What I checked myself:** I opened two wrong addresses in the browser. `/api/companies/abc` said "Invalid _id: abc", and `/api/nothing` said "Route not found".

## 2. API tests

**What I asked for:** tests using Node's own test runner, with no new packages, in a separate database so my real data is never touched.

**What I got:** Code0 moved the Express app into `app.js` so the tests could start it, let `connectDB` take a database name, and wrote `server/tests/companies.test.js`.

**What went wrong:** Code0 said everything was correct. Then the tests crashed as soon as they ran:
- It imported `node:fetch`, which doesn't exist, and forgot to import things it was using, such as `describe`, `it` and `mongoose`.
- The addresses were missing `http://localhost:`.
- The upcoming rounds test was the sneaky one. It used round names the API rejects and dates in the past, so the list came back empty. An empty list is always in order, so the test would have passed without checking anything.

**How it ended:** a second prompt fixed these, and all 8 tests passed. To be sure the upcoming rounds test was real, the sorting was reversed in a copy of the project, and the test failed as it should.

**What I checked myself:** I ran `npm test` and all 9 passed. Eight are Code0's, and the ninth, for rescheduling a round, was added later without Code0.

## 3. Status count line

**What I asked for:** a line above the list, like "3 companies: 2 Applied, 1 Interview".

**What I got:** the first version of `client/src/components/StatusSummary.jsx`.

**What went wrong:** it worked for the example in my prompt, and not much else.
- With only one company, the whole page went blank: `status.charAt is not a function`.
- With 1 Applied and 1 Interview, it said "1 Applied, 1 Applied".

Both came from the same mistake. It kept the numbers, then guessed which status each one belonged to.

**How it ended:** the free daily limit ran out at this point, so the component was rewritten without Code0. Now each status stays together with its count, so there's nothing to guess.

**What I checked myself:** this was on the fixed version. Filtering by Rejected gave "2 companies: 2 Rejected". Searching for "nine" gave "1 company: 1 Applied", which matters because a single company is what used to crash the page.
