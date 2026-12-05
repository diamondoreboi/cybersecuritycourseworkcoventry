#include <arpa/inet.h>
#include <unistd.h>

#include "protocol.h"

constexpr char PASSWORD[] = "password";

void chat(int connection) {
    bool loggedIn = false;
    std::string text;
    while (receiveText(connection, text)) {
        if (closesChat(text)) return;

        if (text == "LOGIN") {
            if (loggedIn) {
                if (!sendText(connection, "Already logged in")) return;
                continue;
            }
            if (!sendText(connection, "Enter password") || !receiveText(connection, text, true)) return;
            if (text != PASSWORD) {
                sendText(connection, "Wrong Password");
                return;
            }
            loggedIn = true;
            if (!sendText(connection, "Logged in")) return;
        } else if (!loggedIn) {
            if (!sendText(connection, "You must LOGIN first")) return;
        } else if (text == "LOGOUT") {
            loggedIn = false;
            if (!sendText(connection, "Logged out")) return;
        } else {
            if (!promptText("Server> ", text)) return;
            if (!sendText(connection, text) || closesChat(text)) return;
        }
    }
}

int main() {
    const int listener = socket(AF_INET, SOCK_STREAM, 0);
    if (listener < 0) {
        std::cerr << "Could not create socket.\n";
        return 1;
    }

    const int reuse = 1;
    setsockopt(listener, SOL_SOCKET, SO_REUSEADDR, &reuse, sizeof(reuse));

    sockaddr_in address{};
    address.sin_family = AF_INET;
    address.sin_port = htons(PORT);
    address.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    if (bind(listener, reinterpret_cast<sockaddr*>(&address), sizeof(address)) < 0 ||
        listen(listener, 3) < 0) {
        std::cerr << "Could not listen on port " << PORT << ".\n";
        close(listener);
        return 1;
    }

    std::cout << "Listening on port " << PORT << std::endl;
    while (true) {
        const int connection = accept(listener, nullptr, nullptr);
        if (connection < 0) {
            std::cerr << "Could not accept a connection.\n";
            break;
        }
        chat(connection);
        close(connection);
    }
    close(listener);
    return 1;
}
