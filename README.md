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


