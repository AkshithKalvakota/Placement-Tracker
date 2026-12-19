# Placement Tracker

I'm in my final year, and it's placement season. Every company has its own test, group discussion and interviews, and the dates end up scattered across emails and chat groups. This month I had an interview with one company and an online test for another on the same morning.

So this is a small MERN app that keeps all of it in one place: which companies I've applied to, how each one is going, and what's coming up next.

![Home page with companies and upcoming rounds](docs/home.jpg)

## Demo

Adding a company, giving it a round, then moving that round to another day:

![Six steps: list, add a company, add a round, see it first in upcoming rounds, reschedule, list sorted again](docs/demo.gif)

## Features

- Add, edit and delete companies, with the role, package, location, status, applied date and notes
- Search by name, or filter by status
- See a quick count, like "4 companies: 2 Applied, 2 Rejected"
- Add rounds to a company (Test, GD, Technical, HR) with a date, and a time if it's been announced
- Mark a round as Upcoming, Cleared or Rejected
- Reschedule a round when the company moves it
- **Upcoming rounds:** what's next across every company, soonest first
- **Add to calendar:** opens Google Calendar with the round filled in, so the calendar can do the reminding
- Clear messages when something is missing or wrong, checked in the form and again on the server

| Validation | Filter by status |
|---|---|
| ![Error messages under the form fields](docs/validation.jpg) | ![Only rejected companies shown](docs/filter.jpg) |

## Technologies

| Part | Used |
|---|---|
| Database | MongoDB Atlas, Mongoose |
| Server | Node.js, Express 5 |
| Client | React 19, Vite |
| Tests and checks | Node's built-in test runner (`node:test`), ESLint |

## Architecture

```
server/
  server.js                 connects to MongoDB and starts listening
  app.js                    the Express app: middleware, routes, error handling
  config/db.js              database connection
  models/Company.js         data shape and validation rules
  routes/companyRoutes.js   which URL calls which function
  controllers/              what each route does (companies, rounds)
  middleware/loadCompany.js   finds the company and round for a route, or stops with a 404
  middleware/errorHandler.js  turns every error into a JSON response
  tests/companies.test.js   API tests
client/
  src/App.jsx               holds the data and reloads it after each change
  src/api/companies.js      the only file that talks to the server
  src/calendarLink.js       builds the Google Calendar link
  src/components/           form, company card, rounds, upcoming rounds, count line
```

**What happens when you click Save:** the React form sends `POST /api/companies`. The route passes it to the controller, Mongoose checks the data, and MongoDB stores it. The new company comes back as JSON, and React loads the list again.

**Why the rounds live inside the company:** a round means nothing without its company, and the two are always shown together. One read gets everything, and deleting a company takes its rounds with it.

### API

| Method | Route | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | Is the server up? | 200 | |
| GET | `/api/companies?q=&status=` | List, search, filter | 200 | |
| POST | `/api/companies` | Add a company | 201 | 400 |
| GET | `/api/companies/:id` | One company | 200 | 400, 404 |
| PUT | `/api/companies/:id` | Edit a company | 200 | 400, 404 |
| DELETE | `/api/companies/:id` | Delete a company | 204 | 400, 404 |
| GET | `/api/companies/rounds/upcoming` | Future rounds, soonest first | 200 | |
| POST | `/api/companies/:id/rounds` | Add a round | 201 | 400, 404 |
| PATCH | `/api/companies/:id/rounds/:roundId` | Reschedule a round or change its result | 200 | 400, 404 |
| DELETE | `/api/companies/:id/rounds/:roundId` | Remove a round | 204 | 400, 404 |

Every error has the same shape: `{ "error": "Company name is required" }`

## Setup

You'll need Node.js (I used version 24) and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster with your IP address allowed.

```
git clone https://github.com/AkshithKalvakota/Placement-Tracker.git
cd Placement-Tracker/server
npm install
cd ../client
npm install
```

Then, in the `server` folder, copy `.env.example` to `.env` and put your own connection string in it.

## How to run

You need two terminals, one for the server:

```
cd server
npm run dev
```

and one for the page:

```
cd client
npm run dev
```

Open http://localhost:5173. The API is on http://localhost:5000, and Vite passes every `/api` request on to it.

## Tests

```
cd server
npm test
```

There are nine API tests: creating, validation, bad and unknown ids, editing, deleting, rescheduling, and the order of upcoming rounds. They run in their own database, `placement-tracker-test`, and refuse to touch any other, so real data is safe.

To run ESLint, use the main folder:

```
npm install
npm run lint
```

## AI development experience: using Code0

I used the Code0 VS Code extension for three parts of this project. It asks before it changes a file, and I approved each change. None of the three was right the first time, which turned out to be the useful part.

| Task | What Code0 did | What went wrong | How it ended |
|---|---|---|---|
| **1. API error handling** | Wrote `errorHandler.js` and connected it to the server | Broken JSON still gave a 500, and one 404 check could never run | A second prompt fixed both |
| **2. API tests** | Moved the app into `app.js` and wrote the test file | The tests crashed on an import that doesn't exist, and one test was checking an empty list | A second prompt fixed them, and its 8 tests pass. The ninth, for rescheduling, was added later without Code0 |
| **3. Status count line** | Wrote the first `StatusSummary.jsx` | With only one company, the whole page went blank | The free daily limit had run out, so it was rewritten without Code0 |

**The main lesson:** Code0 is quick with a first version, but it will say something works when it doesn't. Running the code and trying small cases, like a single company or an empty list, showed what its summary didn't.

The full story of each task, including what I checked myself, is in [CODE0_LOG.md](CODE0_LOG.md).

## Known limitations

- There's no login. Anyone who can open the app can change the data, so it's meant for one person on their own computer.
- A round can be moved to another date, but its type can't be changed. Remove it and add it again.
- Add to calendar makes a copy. If you reschedule the round later, change the calendar event too. Events last one hour, or all day if the round has no time.
- It doesn't warn you when two rounds are on the same day. That would be a good next step.
- The tests cover the API, not the React screens.
- The whole list loads at once, which is fine for a placement season but not for thousands of companies.
- "Today" is worked out in UTC, so yesterday's round can stay under Upcoming until 5:30 am India time.
- `config/db.js` uses public DNS servers (1.1.1.1 and 8.8.8.8), because my computer couldn't find the Atlas address without them.
