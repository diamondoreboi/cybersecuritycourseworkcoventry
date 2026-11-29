cat << 'EOF' > client.cpp
#include <iostream>
#include <arpa/inet.h>
#include <unistd.h>
#include <cstring>
#include <string>

using namespace std;

int main()
{
	int socket_fd = socket(AF_INET, SOCK_STREAM, 0);

	sockaddr_in serverAddress;
	serverAddress.sin_family = AF_INET;
	serverAddress.sin_port = htons(8080);
	serverAddress.sin_addr.s_addr = INADDR_ANY;

	if (connect(socket_fd, (struct sockaddr*)&serverAddress, sizeof(serverAddress)) < 0) {
		cout << "Connection failed." << endl;
		close(socket_fd);
		return 1;
	}

	cout << ". You speak first." << endl;

	string password;
	cout << "Please write your password: ";
	getline(cin, password);
	send(socket_fd, password.c_str(), password.length(), 0);

	char buffer[1024] = {0};
	while (true) {
		string message;
		cout << "You (client): ";
		getline(cin, message);

		send(socket_fd, message.c_str(), message.length(), 0);

		if (message == "exit" || message == "bye") {
			cout << "Client closed." << endl;
			break;
		}

		memset(buffer, 0, sizeof(buffer));
		int bytesRead = recv(socket_fd, buffer, sizeof(buffer) - 1, 0);
		if (bytesRead <= 0) {
			cout << "Server disconnected." << endl;
			break;
		}

		string serverMsg(buffer);
		cout << "Server: " << serverMsg << endl;

		if (serverMsg == "exit" || serverMsg == "bye") {
			cout << "Server closed." << endl;
			break;
		}
	}

	close(socket_fd);
	return 0;
}
EOF
