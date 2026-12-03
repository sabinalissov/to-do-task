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