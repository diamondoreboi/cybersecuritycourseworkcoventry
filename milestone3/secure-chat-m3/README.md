# Secure Chat | Milestone 3

KH4021SCN Introduction to Programming.

## Web application

1. Install Node.js 18 or newer and PostgreSQL. Open pgAdmin and create a fresh database called `secure_chat`. If you already have a database with that name, use a fresh name and put that name in `DB_NAME`.
2. Open the new database's Query Tool in pgAdmin. Execute `backend/db/schema.sql`, then `backend/db/seed.sql`. Run the schema once on an empty database.
3. Open PowerShell in this folder. Run `Copy-Item .env.example .env`. Fill in `DB_PASSWORD` with the PostgreSQL password for `DB_USER` (usually `postgres`). Match `DB_HOST`, `DB_PORT`, and `DB_USER` to the pgAdmin server’s Connection settings.
4. Run the following twice. Put the first result in `SESSION_SECRET` and the second in `MASTER_KEY`. Keep the same master key for the lifetime of this database.
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
5. Run `npm ci`, `npm test`, then `npm start`. Open the URL shown in the terminal. Sign up, then log in and send a message.
6. To test the admin panel, sign up first and run this in pgAdmin with your username substituted. Log out and back in to refresh the role badge.
   ```sql
   UPDATE users
   SET role_id = (SELECT id FROM roles WHERE name = 'admin')
   WHERE username = 'your_username';
   ```
7. For the optional HTTPS setup, run the following from the project folder in Git Bash or a terminal with OpenSSL. Restart the app and open the HTTPS URL.
   ```sh
   openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/key.pem -out certs/cert.pem -days 365 -subj "/CN=localhost"
   ```

Keep `.env` and `certs/key.pem` private. Web passwords are hashed with bcrypt. The server uses permissions from the database to authorize requests. Each web chat session has its own AES-256-GCM key, wrapped using the master key. Message deletion is a hard delete.

### Database relationships

```mermaid
erDiagram
    ROLES ||--o{ USERS : assigns
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : includes
    USERS ||--o{ CHAT_SESSIONS : starts
    USERS ||--o{ MESSAGES : sends
    CHAT_SESSIONS ||--o{ MESSAGES : encrypts
```

## Standalone Linux socket demonstration

Run from the project folder in Linux or WSL. Compile both programs:

```sh
g++ -std=c++17 -Wall -Wextra -pedantic os/server.cpp -o os-server
g++ -std=c++17 -Wall -Wextra -pedantic os/client.cpp -o os-client
```

Run `./os-server` in one terminal and `./os-client` in another. Type `LOGIN` then `password`. The client sends first, and the server operator types the reply. Type `LOGOUT` to return to the login state on the same connection. Either side can send `bye` or `exit` on its turn. A wrong password ends the connection.

The demonstration uses repeating-key XOR and displays ciphertext in hex. It is limited to loopback. Repeating-key XOR offers weak protection and is for the classical-cipher exercise. This demonstration handles one client at a time. Shared web/socket history, database-backed socket login, and multithreaded socket connections are pending. See `docs/INTEGRATION.md` for the starter's integration brief.
