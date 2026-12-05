# Milestone 3 verification

The web checks used the Express HTTP API and a disposable PGlite database through the PostgreSQL wire protocol. The browser UI and the student's local pgAdmin setup still need a demonstration run. The C++ checks used both compiled executables over a loopback TCP connection on Linux.

## Web

| Test | Expected | Observed |
|---|---|---|
| Clean database setup | Schema and role seed execute | Both scripts executed, and rerunning the seed succeeded |
| Unit tests | Crypto, password scoring and permission tests pass | 16 passed |
| Guest requests messages | HTTP 401 | HTTP 401 |
| Create an account | HTTP 201 without the password hash | HTTP 201 without the hash |
| Repeat signup for a username | HTTP 409 | HTTP 409 |
| Sign in with a wrong password | HTTP 401 | HTTP 401 |
| Send and read an encrypted message | Saved as encrypted hex fields, read back as original text | Stored in the expected IV, tag, and ciphertext format, with the original text returned by the API |
| Send twice in one login | Both messages share one chat session | Both rows used the same chat session ID |
| Delete a message as a user or moderator | User gets HTTP 403, moderator gets HTTP 200 | User 403, moderator 200 |
| List users as a moderator or admin | Moderator gets HTTP 403, admin gets HTTP 200 | Moderator 403, admin 200 |
| Admin changes own role | HTTP 400 | HTTP 400 |
| Admin changes another user's role | HTTP 200 | HTTP 200 |
| Replace stored ciphertext with malformed data | Returned message is flagged as tampered | API returned `tampered: true` |
| Log out and reuse the cookie | Session ends and protected routes return HTTP 401 | End timestamp stored and message request returned HTTP 401 |
| Log in again and send | A new chat session with a new wrapped key | Two sessions with different wrapped keys |

## Standalone Linux socket demonstration

| Test | Expected | Observed |
|---|---|---|
| Compile client and server | Clean builds with C++17 | Both compiled with warnings enabled and no diagnostics |
| Send LOGOUT before LOGIN | Login prompt message | “You must LOGIN first” |
| Submit a wrong password | Error and disconnection | “Wrong Password” and client exited |
| Log in and exchange messages | Ciphertext and decrypted reply printed | Encrypted payload and “Server reply” printed |
| LOGOUT and send another message | Message blocked | “Logged out” then “You must LOGIN first” |
| Log in again on the same connection | Login accepted | “Logged in” after LOGOUT |
| Client sends bye | Connection ends | Client process exited |
| Server sends exit | Client sees exit and disconnects | Client printed “exit” and exited |

Shared web/socket history and multithreaded socket connections are pending. The OS brief explicitly restricts AI-assisted code and the use of extra libraries.
