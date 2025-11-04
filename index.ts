import { Server } from './src/server';

class IndexClass {
    private serverInstance: Server;
    constructor () {
        this.serverInstance = new Server();
    }

    startServer () {
        console.log();

        this.serverInstance.listen();
    }

}

const indexServer = new IndexClass();
indexServer.startServer();
