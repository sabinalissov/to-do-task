# To-Do App with Express Backend
A browser-based To-Do application backed by a Node.js and Express REST API

## How to install 
(npm install)

## How to run 
(npm run dev)

## List of API endpoints: 
GET /api/todos, POST /api/todos, PATCH /api/todos/:id, DELETE /api/todos/:id

# A PostgreSQL Database
After creating this database, all todos remain saved both when restarting the Node server and after running docker compose restart or even docker compose down followed by docker compose up -d, because the data no longer resides in the Node process's RAM, but is persist in the docker-compose.yml. The only time the data and the todos table disappear completely is when running docker compose down -v, as the -v flag deletes them, requiring the table to be recreated from db/schema.sql. Throughout all these tests, public/script.js did not require any modifications.

## How to set up .env 
(copy .env.example)

## How to start the database
(docker compose up -d)

## How to create the table from db/schema.sql
(docker compose exec -T db psql -U todo -d todo < db/schema.sql, docker compose exec db psql -U todo -d todo -c '\d todos')

## How to run the app
(npm run dev)

# Transform To-Do App into a Docker Compose
I transformed the To-Do application from a local project into a containerized application using Docker and Docker Compose. I created a Dockerfile and .dockerignore to package the server without including local files. I connected the Express application with a PostgreSQL container inside a Docker network, using a volume for data persistence. I fixed the route handler in api/server.js, added a healthcheck so the app waits for Postgres to be ready before starting, mounted db/schema.sql into /docker-entrypoint-initdb.d/ for automatic table creation, and ran the Docker experiments.

## docker compose up -d vs docker compose up -d --build
Running docker compose up -d did not show the change in the browser
Running docker compose up -d --build immediately displayed the updated text

## Change server.js and rebuild
Docker caches each instruction as a layer, once a file or command at a given step changes, Docker must rebuild that layer and every subsequent layer that depends on it

## docker images
The size of the to-do-task image is 359MB

## Is .env in the image?
Running docker compose exec app sh showed that .env is not present in the image's filesystem.

## db:5432 vs localhost:5432
db:5432 Containers attached to this network identify each other by their Compose service name and communicate directly over the internal port (5432).
localhost:5432: ports: - "5432:5432" in docker-compose.yml publishes port 5432 on the localhost interface and forwards to port 5432 of the todo-db container.

# Add Session-Based Authentication
I transformed the To-Do app into an app with authentication. I added the register, login, logout, and me routes, I protected all /api/todos routes so that they require authentication, and I updated the frontend to handle the login/register forms. If any user gets a 401 error, they will be redirected to the login form.

## Environment Variables
Create a .env file in the project root and add SESSION_SECRET along with the database variables. To generate a strong random secret, run:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

## Authentication Endpoints
POST /api/auth/register — body: { "email": "...", "password": "..." }. Returns 201 Created with { id, email } if the user is registered, 400 Bad Request for invalid input, or 409 Conflict if the email is already taken.
POST /api/auth/login — body: { "email": "...", "password": "..." }. Returns 200 OK with { id, email } and starts a session , or 401 Unauthorized for wrong credentials.
POST /api/auth/logout — no body. Returns 204 No Content, ends the session, and clears the cookie.
GET /api/auth/me — no body. Returns 200 OK with { id, email } for the logged-in user, or 401 Unauthorized if not logged in..

## Todos API
All /api/todos routes require login. If a request is made without a valid session cookie, the server returns 401 Unauthorized. Each user can only access their own todos, and requesting one that doesn't exist or belongs to someone else returns 404 Not Found.