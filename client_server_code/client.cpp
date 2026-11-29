#include <iostream>
#include <arpa/inet.h>
#include <unistd.h>
#include <cstring>
#include <string>

using namespace std;

int main()
{
	///////////////////////// COMMON PART IN BOTH CLIENT AND SERVER //////////////////////////

	// Define a general socket (no children sockets in the client, they are only for servers).
	int socket_fd = socket(AF_INET, SOCK_STREAM, 0); //use IPv4 and TCP (not UDP).
	
	// Define the IP address that this socket is tied to (it is tied to the same IP as
	// this machine, so no need to state its IP explicitly but AF_INET means to use IPv4)
	sockaddr_in serverAddress;
	serverAddress.sin_family = AF_INET;
	serverAddress.sin_port = htons(8080);
	serverAddress.sin_addr.s_addr = INADDR_ANY;

	//////////////////////////////////////////////////////////////////////////////////////////

	// sending connection request
	if (connect(socket_fd, (struct sockaddr*)&serverAddress, sizeof(serverAddress)) < 0) {
		cout << "Connection failed." << endl;
		close(socket_fd);
		return 1;
	}

	cout << ". You speak first." << endl;

	// Step 1: Send Pre-Shared Key (PSK) password to server
	string password;
	cout << "Please write your password: ";
	getline(cin, password);
	send(socket_fd, password.c_str(), password.length(), 0);

	// Step 2: Alternating duplex chat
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

	// closing socket
	close(socket_fd);

	return 0;
}