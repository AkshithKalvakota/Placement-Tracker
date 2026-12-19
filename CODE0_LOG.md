# Code0 log

Three tasks done with the Code0 VS Code extension on 19 December 2026, using free OpenRouter models. Code0 asked before every file change, and I approved each one before it was saved.

## 1. API error handling

**What I asked:** one middleware that turns every error into JSON: 400 for failed validation or a bad id, 404 for unknown routes, and 500 for anything else without leaking details.

**What Code0 gave me:** a new `server/middleware/errorHandler.js`, and two additions to the server: a 404 handler and the error handler, both after the routes.

**What testing found:**
- A missing name, a negative package, a bad id and a wrong URL all returned the right error.
- Broken JSON in the request still returned 500 instead of 400.
- The error handler had a 404 check that could never run. Express does not send unknown routes to the error handler, because no error has happened.

**Result:** a second prompt fixed both problems, and all five cases now return the right status and message.

## 2. API tests

**What I asked:** tests with Node's built-in test runner and no new packages, using a separate database so the real data is never touched.

**What Code0 gave me:** it moved the Express app into `app.js` so the tests can start it, let `connectDB` take a database name, and wrote `server/tests/companies.test.js`.

**What testing found:** Code0 reported that everything was correct, but the tests crashed.
- It imported `node:fetch`, which does not exist, and did not import `before`, `after`, `describe`, `it` or `mongoose`.
- The request addresses were missing `http://localhost:`.
- The upcoming rounds test used round names the API rejects and dates in the past, so the list was empty. An empty list is always "sorted", so the test would have passed without checking anything.

**Result:** a second prompt fixed these. All 8 tests pass. Reversing the sort order in a copy made the upcoming rounds test fail, so it does catch that bug.

## 3. Status count line

**What I asked:** a line above the list such as "3 companies: 2 Applied, 1 Interview".

**What Code0 gave me:** a first version of `client/src/components/StatusSummary.jsx`.

**What testing found:** it worked for the example in my prompt but not for other cases.
- With one company the whole page went blank: `status.charAt is not a function`.
- With 1 Applied and 1 Interview it showed "1 Applied, 1 Applied".
- The cause was the same: it kept only the counts, then guessed which status each one belonged to.

**Result:** the free daily limit ran out here, so the component was rewritten without Code0. It now keeps each status together with its count.
