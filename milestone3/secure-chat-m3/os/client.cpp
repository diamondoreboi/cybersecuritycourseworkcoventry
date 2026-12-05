#include <arpa/inet.h>
#include <unistd.h>

#include "protocol.h"

int main() {
    const int connection = socket(AF_INET, SOCK_STREAM, 0);
    if (connection < 0) {
        std::cerr << "Could not create socket.\n";
        return 1;
    }

    sockaddr_in address{};
    address.sin_family = AF_INET;
    address.sin_port = htons(PORT);
    address.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    if (connect(connection, reinterpret_cast<sockaddr*>(&address), sizeof(address)) < 0) {
        std::cerr << "Connection failed.\n";
        close(connection);
        return 1;
    }

    std::string command;
    std::string reply;
    while (promptText("Client> ", command)) {
        if (!sendText(connection, command) || closesChat(command)) break;
        if (!receiveText(connection, reply) || closesChat(reply)) break;
        if (command == "LOGIN" && reply == "Enter password") {
            std::string password;
            if (!promptText("Password> ", password) || !sendText(connection, password)) break;
            if (!receiveText(connection, reply) || reply == "Wrong Password") break;
        }
    }

    close(connection);
    return 0;
}
