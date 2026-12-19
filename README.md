# Placement Tracker

A small MERN app for keeping track of campus placements: every company, every round and every date in one place.

**The problem:** during placement season I apply to many companies, and each one has its own tests, group discussions and interviews. The dates end up spread across emails and chat groups, and it is easy to lose track of what comes next. This app keeps them together and always shows the next rounds first.

![Home page with companies and upcoming rounds](docs/home.jpg)

## Features

- Add, edit and delete companies: role, package, location, status, applied date and notes
- Search by company name and filter by status
- A count line, such as "4 companies: 2 Applied, 2 Rejected"
- Add rounds to a company (Test, GD, Technical, HR) and mark each one Upcoming, Cleared or Rejected
- **Upcoming rounds:** every future round across all companies, soonest first
- Validation in the form and again in the API, with clear error messages

| Validation | Filter by status |
|---|---|
| ![Error messages under the form fields](docs/validation.jpg) | ![Only rejected companies shown](docs/filter.jpg) |

## Technologies

| Part | Used |
|---|---|
| Database | MongoDB Atlas, Mongoose |
| Server | Node.js, Express 5 |
| Client | React 19, Vite |
| Tests | Node's built-in test runner (`node:test`) |

## Architecture

```
server/
  server.js                 connects to MongoDB and starts listening
  app.js                    the Express app: middleware, routes, error handling
  config/db.js              database connection
  models/Company.js         data shape and validation rules
  routes/companyRoutes.js   which URL calls which function
  controllers/              what each route does (companies, rounds)
  middleware/errorHandler.js  turns every error into a JSON response
  tests/companies.test.js   API tests
client/
  src/App.jsx               holds the data and reloads it after each change
  src/api/companies.js      the only file that talks to the server
  src/components/           form, company card, rounds, upcoming rounds, count line
```

**How a save works:** React form → `POST /api/companies` → route → controller → Mongoose checks the data → MongoDB saves it → the new company comes back as JSON → React reloads the list.

**Why rounds are stored inside the company:** a round has no meaning without its company, and the two are always shown together. One read gets everything, and deleting a company removes its rounds too.

### API

| Method | Route | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/api/companies?q=&status=` | List, search, filter | 200 | |
| POST | `/api/companies` | Add a company | 201 | 400 |
| GET | `/api/companies/:id` | One company | 200 | 400, 404 |
| PUT | `/api/companies/:id` | Edit a company | 200 | 400, 404 |
| DELETE | `/api/companies/:id` | Delete a company | 204 | 400, 404 |
| GET | `/api/companies/rounds/upcoming` | Future rounds, soonest first | 200 | |
| POST | `/api/companies/:id/rounds` | Add a round | 201 | 400, 404 |
| PATCH | `/api/companies/:id/rounds/:roundId` | Change a round's result | 200 | 400, 404 |
| DELETE | `/api/companies/:id/rounds/:roundId` | Remove a round | 204 | 400, 404 |

Errors always look like `{ "error": "Company name is required" }`.

## Setup

You need Node.js (built and tested with version 24) and a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster with your IP address allowed.

```
git clone https://github.com/AkshithKalvakota/Placement-Tracker.git
cd Placement-Tracker/server
npm install
cd ../client
npm install
```

In the `server` folder, copy `.env.example` to `.env` and put in your own connection string.

## Run

Use two terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:5000, and Vite passes every `/api` request on to it.

## Tests

```
cd server
npm test
```

Eight API tests cover creating, validation, bad and unknown ids, editing, deleting, and the order of upcoming rounds. They use a separate database, `placement-tracker-test`, and refuse to run against any other.

## AI development experience: Code0

I used the Code0 VS Code extension for the three tasks below. I approved each file change before it was saved, and its code was then run and tested. The full notes are in [CODE0_LOG.md](CODE0_LOG.md).

| Task | What Code0 did | What testing found | Outcome |
|---|---|---|---|
| **1. API error handling** | Wrote `errorHandler.js` and connected it in the server | Broken JSON still returned 500, and one 404 check could never run | Fixed with a second Code0 prompt |
| **2. API tests** | Split `app.js` from `server.js` and wrote the test file | The first version crashed on an import that does not exist, and the upcoming rounds test was checking an empty list | Fixed with a second Code0 prompt; all 8 tests pass |
| **3. Status count line** | Wrote the first version of `StatusSummary.jsx` | The page went blank with one company, and equal counts showed the wrong status name | Rewritten without Code0, after its free daily limit ran out |

**Takeaway:** Code0 was quick at producing a first version, but it reported work as correct when it did not run. Running the code and trying small cases, such as one company or an empty list, found problems that reading its summary would not have.

## Known limitations

- No login: anyone who can open the app can change the data, so it is meant for one person on their own computer.
- A round's result can be changed, but not its name or date. Remove it and add it again.
- The tests cover the API only, not the React screens.
- The whole list loads at once, with no pages.
- "Today" for upcoming rounds is worked out in UTC, so a round can stay in the list until 5:30 am India time the next day.
- `config/db.js` uses public DNS servers (1.1.1.1 and 8.8.8.8), because the Atlas address could not be looked up on my computer without them.
