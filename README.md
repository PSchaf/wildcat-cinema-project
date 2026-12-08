Wildcat Cinema is a Node.js and Express web application for browsing movie catalogs, managing user authentication, and booking seats.
## Demo

![Wildcat Cinema Demo](./demo.gif)

Demonstration of creating an account, logging into the account, picking a movie and finally choosing seating. 

## Installation
(open your terminal, navigate to the directory where the project is then copy and paste each command)

1. Install Node.js:

        brew install node

2. Install MongoDB Community Edition:

        brew tap mongodb/brew

        brew install mongodb-community

4. Start the MongoDB database background service:

        brew services start mongodb-community

5. Final installation for the application:

        npm install express mongodb

## Usage

Start the backend server from the project directory:

    node server.js
    
Open your browser and paste http://localhost:8080/. 

Now you can register a new account, log into that account, browse the movie catalog, and book seating.


## Contributing

Peter Schafer (schaferpg@arizona.edu) | Christopher Madril (cmad175@arizona.edu) | Yzaiah Guillen (yzaiahg@arizona.edu)
