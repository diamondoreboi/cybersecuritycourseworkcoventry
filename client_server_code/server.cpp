#include <iostream>
#include <arpa/inet.h>
#include <unistd.h>
#include <cstring>
#include <string>

using namespace std;

int main()
{
	///////////////////////// COMMON PART IN BOTH CLIENT AND SERVER //////////////////////////

	// Define a general socket (we will create children sockets for each connection later)
	int socket_fd = socket(AF_INET, SOCK_STREAM, 0);	//use IPv4 and TCP (not UDP).

	// Reuse port immediately if restarted quickly
	int opt = 1;
	setsockopt(socket_fd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
	
	// Define the IP address that this socket is tied to (it is tied to the same IP as
	// this machine, so no need to state its IP explicitly but AF_INET means to use IPv4)
	struct sockaddr_in address;
	address.sin_family = AF_INET;		// Use IPv4
	address.sin_port = htons(8080);		// this is the listener port
	address.sin_addr.s_addr = INADDR_ANY;	// Means we are listening to connections from ANY foreign address
	int addrlen = sizeof(address);

	//////////////////////////////////////////////////////////////////////////////////////////

	bind(socket_fd, (struct sockaddr*)&address, addrlen);	// Tie the general socket, to the address.

	listen(socket_fd, 3);		// Listen (wait for connection to up to 3 clients at once)
	cout << "Waiting for a client on port 8080..." << endl;

	int new_socket = accept(socket_fd, nullptr, nullptr);	// Accept the connection and create a child socket per this connection.
	cout << "Client connected. The client speaks first." << endl;

	// Hardcoded Pre-Shared Key (PSK)
	const string PSK = "password";
	char buffer[1024] = {0};

	// Step 1: Receive and verify password from client
	int bytesRead = recv(new_socket, buffer, sizeof(buffer) - 1, 0);
	if (bytesRead <= 0) {
		close(new_socket);
		close(socket_fd);
		return 0;
	}

	string receivedPassword(buffer);
	if (receivedPassword != PSK) {
		cout << "Wrong Password" << endl;
		close(new_socket);
		close(socket_fd);
		return 0;
	}

	// Step 2: Alternating duplex chat (client speaks first)
	while (true) {
		memset(buffer, 0, sizeof(buffer));
		bytesRead = recv(new_socket, buffer, sizeof(buffer) - 1, 0);
		if (bytesRead <= 0) {
			cout << "Client disconnected." << endl;
			break;
		}

		string clientMsg(buffer);
		cout << "Client: " << clientMsg << endl;

		if (clientMsg == "exit" || clientMsg == "bye") {
			cout << "Client closed." << endl;
			break;
		}

		string serverMsg;
		cout << "You (server): ";
		getline(cin, serverMsg);

		send(new_socket, serverMsg.c_str(), serverMsg.length(), 0);

		if (serverMsg == "exit" || serverMsg == "bye") {
			cout << "Server closed." << endl;
			break;
		}
	}

	close(new_socket);		// Close the child socket
	close(socket_fd);		// Close the general socket

	return 0;
}