import express from 'express';
import http from 'http';
import os from 'os';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import fileUpload from 'express-fileupload';
import { Server as SocketIOServer } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import { connectDatabase } from '../databases/mongoDb/connection.js';
import { assertJwtConfig } from '../helpers/token.js';
import { apiLimiter } from '../middlewares/rateLimit.js';
import { notFound, errorHandler } from '../middlewares/errorHandler.js';
import authRoutes from '../api/auth/routes.js';
import userRoutes from '../api/users/routes.js';
import pointOfInterestRoutes from '../api/points-of-interest/routes.js';
import heritageHouseRoutes from '../api/heritage-houses/routes.js';
import tourRouteRoutes from '../api/tour-routes/routes.js';
import reportRoutes from '../api/reports/routes.js';
import guideRoutes from '../api/guide/routes.js';
import recommendationRoutes from '../api/recommendations/routes.js';
import uploadRoutes from '../api/uploads/routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DEFAULT_PORT = 18516;

class WebServer {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: { origin: true, credentials: true },
      path: '/socket.io'
    });

    this.app.set('io', this.io);
    this.app.set('trust proxy', 1);
    assertJwtConfig();

    this.io.on('connection', (socket) => {
      console.log('[socket] cliente conectado:', socket.id);
    });

    this.dbReady = this.database();
    this.middlewares();
    this.routes();
    this.publics();
    this.errors();
  }

  database() {
    return connectDatabase();
  }

  middlewares() {
    const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:4200,http://localhost:18516')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    this.app.use(helmet({ contentSecurityPolicy: false }));
    this.app.use(cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true
    }));
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    this.app.use(cookieParser());
    this.app.use(fileUpload({
      useTempFiles: true,
      tempFileDir: path.join(os.tmpdir(), 'prj16-coro-patrimonial-uploads'),
      createParentPath: true,
      limits: { fileSize: (Number(process.env.UPLOAD_MAX_SIZE_MB) || 10) * 1024 * 1024 }
    }));
    this.app.use('/api', apiLimiter);
  }

  routes() {
    this.app.get('/api/health', (req, res) => {
      res.json({
        ok: true,
        data: {
          status: 'ok',
          app: process.env.APP_NAME || 'prj16-coro-patrimonial-ia',
          domain: 'Guía turística del Centro Histórico de Coro',
          uptime: process.uptime(),
          timestamp: new Date().toISOString()
        }
      });
    });

    this.app.use('/api/auth', authRoutes);
    this.app.use('/api/users', userRoutes);
    this.app.use('/api/points-of-interest', pointOfInterestRoutes);
    this.app.use('/api/heritage-houses', heritageHouseRoutes);
    this.app.use('/api/tour-routes', tourRouteRoutes);
    this.app.use('/api/reports', reportRoutes);
    this.app.use('/api/guide', guideRoutes);
    this.app.use('/api/recommendations', recommendationRoutes);
    this.app.use('/api/uploads', uploadRoutes);
  }

  publics() {
    const publicPath = path.join(__dirname, '../public');
    const uploadsPath = path.join(__dirname, '../uploads');

    this.app.use('/uploads', express.static(uploadsPath));
    this.app.use('/api', notFound);
    this.app.use(express.static(publicPath));

    this.app.get('/*path', (req, res) => {
      res.sendFile(path.resolve(publicPath, 'index.html'), (err) => {
        if (err) return notFound(req, res);
      });
    });
  }

  errors() {
    this.app.use(errorHandler);
  }

  async listen() {
    await this.dbReady;
    const port = process.env.PORT === undefined ? DEFAULT_PORT : Number(process.env.PORT);

    await new Promise((resolve, reject) => {
      this.server.once('error', reject);
      this.server.listen(port, resolve);
    });

    const activePort = this.server.address().port;
    console.log(`[server] Servidor ejecutándose en el puerto ${activePort}`);
    return activePort;
  }
}

export default WebServer;
