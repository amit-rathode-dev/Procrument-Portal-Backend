
import express, { Request, Response } from "express";
import { createServer } from "http";
import path from "path";
import * as dotenv from 'dotenv';
import bodyParser from 'body-parser';
import cors from 'cors';
import { NotFoundHandler, StatusCodes, ApiAuthMiddlware } from './shared/shared.module';

import { ApiRoute } from './routes/index'
import { AuthController } from './controller/auth.controller';
import { Server as socketServer } from "socket.io";
dotenv.config();
export class Server {

    private httpServer: any;
    private app: any;
    private apiRoute: ApiRoute;
    private authController: AuthController;
    private readonly DEFAULT_PORT = process.env.PORT || 8000;

    constructor() {
        this.apiRoute = new ApiRoute();
        this.authController = new AuthController();
        this.initialize();
    }

    private initialize = (): void => {
        this.app = express();

        this.configureApp();
        this.configureParser();
        this.configureCors();
        this.configureRoutes();
        this.configureHandlers();

        this.httpServer = createServer(this.app);
        const io = new socketServer(this.httpServer);
        io.on('connection', client => {
            console.log('Socket is connected');
            // client.on('event', data => { /* … */ });

            client.on('connected', (data) => {
              console.log(data,'Connection Info');

            });
            client.on('disconnect', () => {
                console.log('Socket Disconnected');
            });
            client.on('disconnecting', () => {
                console.log('Socket Disconnected BY UI Logic ');
            });
        });
    }

    private configureApp = (): void => {
        console.log();

        this.app.use(express.static(path.join(__dirname, "../public")));
    }

    private configureCors = (): void => {
        this.app.use(cors({
            origin: '*',
            methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
            preflightContinue: false,
            optionsSuccessStatus: 204
        }));
    }

    private configureParser = (): void => {
        this.app.use(bodyParser.json({ limit: '1024mb' }))
        this.app.use(bodyParser.urlencoded({ limit: '1024mb', extended: true }))
    }

    private configureHandlers = (): void => {
        this.app.use(NotFoundHandler);
    }

    private configureRoutes = (): void => {
        this.app.get("/", (req: Request, res: Response): Response => {
            return res.status(StatusCodes.SUCCESS).json({ response: { message: `Server started and listening on ${this.DEFAULT_PORT}`, error: null, data: null, status: StatusCodes.SUCCESS } });
        });
        this.app.use("/api-guarded", ApiAuthMiddlware, this.apiRoute.getRoute());
        this.app.use("/api", this.apiRoute.getRoute());
        this.app.use("/authenticate", this.authController.authenticate);
    }

    public listen = (): void => {
        this.httpServer.listen(this.DEFAULT_PORT, () => {
            console.log(`Server is listening on ${process.env.BASEURL}:${process.env.PORT}`)
        });
    }



}
