import { ContainerModule } from 'inversify';
import { RestApp } from './rest-app.js';
import { Component } from '../types/index.js';
import { ILogger, PinoLogger } from '../shared/logging/index.js';
import { IConfig, RestConfig, RestSchema } from '../config/index.js';
import { IDatabaseClient, MongoDatabaseClient } from '../shared/database/index.js';
import { ExceptionFilter } from './exception-filter.js';
import {
  BaseController,
  CommentController,
  ImageController,
  OfferController,
  UserController
} from './controllers/index.js';
import { AuthMiddleware, IMiddleware } from './middlewares/index.js';
import { JwtService } from '../shared/jwt/index.js';

export const restModule = new ContainerModule((options) => {
  options.bind<RestApp>(Component.RestApp).to(RestApp).inSingletonScope();
  options.bind<ILogger>(Component.ILogger).to(PinoLogger).inSingletonScope();
  options.bind<IConfig<RestSchema>>(Component.IConfig).to(RestConfig).inSingletonScope();
  options.bind<IDatabaseClient>(Component.IDatabaseClient).to(MongoDatabaseClient).inSingletonScope();
  options.bind<ExceptionFilter>(Component.ExceptionFilter).to(ExceptionFilter).inSingletonScope();

  options.bind<BaseController>(Component.Controller).to(OfferController).inSingletonScope();
  options.bind<BaseController>(Component.Controller).to(CommentController).inSingletonScope();
  options.bind<BaseController>(Component.Controller).to(UserController).inSingletonScope();
  options.bind<BaseController>(Component.Controller).to(ImageController).inSingletonScope();

  options.bind<IMiddleware>(Component.AuthMiddleware).to(AuthMiddleware).inSingletonScope();

  options.bind<JwtService>(Component.JwtService).to(JwtService).inSingletonScope();
});
