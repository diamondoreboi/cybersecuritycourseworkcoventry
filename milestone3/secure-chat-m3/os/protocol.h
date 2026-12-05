#ifndef CHAT_PROTOCOL_H
#define CHAT_PROTOCOL_H

#include <iostream>
#include <sys/socket.h>

constexpr int PORT = 8080;
constexpr int MAX_TEXT = 500;
constexpr char KEY[] = "classroom-chat-key";
constexpr char HEX[] = "0123456789abcdef";

inline bool closesChat(const std::string& text) {
    return text == "bye" || text == "exit";
}

inline bool sendText(int socket, const std::string& text) {
    if (text.size() > MAX_TEXT) return false;

    std::string frame;
    for (std::size_t i = 0; i < text.size(); ++i) {
        const unsigned char byte = text[i] ^ KEY[i % (sizeof(KEY) - 1)];
        frame += HEX[byte >> 4];
        frame += HEX[byte & 15];
    }

    std::cout << "Sent encrypted: " << frame << '\n';
    frame += '\n';
    std::size_t sent = 0;
    while (sent < frame.size()) {
        const auto count = send(socket, frame.data() + sent, frame.size() - sent, MSG_NOSIGNAL);
        if (count <= 0) return false;
        sent += count;
    }
    return true;
}

inline int hexValue(char digit) {
    if (digit >= '0' && digit <= '9') return digit - '0';
    if (digit >= 'a' && digit <= 'f') return digit - 'a' + 10;
    return -1;
}

// Each frame ends at a newline, even if TCP splits it across reads.
inline bool receiveText(int socket, std::string& text, bool password = false) {
    std::string frame;
    char ch;
    while (true) {
        if (recv(socket, &ch, 1, 0) != 1) return false;
        if (ch == '\n') break;
        if (frame.size() == 2 * MAX_TEXT) return false;
        frame += ch;
    }

    if (frame.size() % 2 != 0) return false;
    text.clear();
    for (std::size_t i = 0; i < frame.size(); i += 2) {
        const int high = hexValue(frame[i]);
        const int low = hexValue(frame[i + 1]);
        if (high < 0 || low < 0) return false;
        const unsigned char byte = (high << 4) | low;
        text += static_cast<char>(byte ^ KEY[(i / 2) % (sizeof(KEY) - 1)]);
    }

    std::cout << "Received encrypted: " << frame << '\n';
    std::cout << "Received decrypted: " << (password ? "[password hidden]" : text) << '\n';
    return true;
}

inline bool promptText(const char* prompt, std::string& text) {
    while (std::cout << prompt && std::getline(std::cin, text)) {
        if (text.size() <= MAX_TEXT) return true;
        std::cout << "Maximum length is " << MAX_TEXT << " characters.\n";
    }
    return false;
}

#endif
