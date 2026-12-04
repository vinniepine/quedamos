import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
const toBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined) return fallback;
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
};
export const databaseProviders = [
  {
    provide: DataSource,
    inject: [ConfigService],
    useFactory: async (configService: ConfigService) => {
      const dataSource = new DataSource({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: Number(configService.get<string>('DB_PORT', '3306')),
        username: configService.get<string>('DB_USERNAME', 'root'),
        password: configService.get<string>('DB_PASSWORD', ''),
        database: configService.get<string>('DB_NAME', 'quedamos'),
        entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
        synchronize: toBoolean(
          configService.get<string>('DB_SYNCHRONIZE', 'true'),
          false,
        ),
        logging: toBoolean(
          configService.get<string>('DB_LOGGING', 'true'),
          false,
        ),
      });
      return dataSource.initialize();
    },
  },
];