import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { join } from 'path';
import { HealthModule } from './health/health.module.js';
import { FarmsModule } from './farms/farms.module.js';
import { AnimalsModule } from './animals/animals.module.js';
import { ReadingsModule } from './readings/readings.module.js';
import type { GqlContext } from './common/gql-context.js';
import { LoadersFactory } from './common/loaders/loaders.factory.js';
import { LoadersModule } from './common/loaders/loaders.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        // Dev only. Will be replaced by migrations.
        synchronize: true,
        logging: true,
      }),
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [LoadersModule],
      inject: [LoadersFactory],
      useFactory: (loadersFactory: LoadersFactory) => ({
        autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
        sortSchema: true,
        playground: false,
        plugins: [ApolloServerPluginLandingPageLocalDefault()],
        context: (): GqlContext => ({ loaders: loadersFactory.create() }),
      }),
    }),
    HealthModule,
    FarmsModule,
    AnimalsModule,
    ReadingsModule,
  ],
})
export class AppModule {}
