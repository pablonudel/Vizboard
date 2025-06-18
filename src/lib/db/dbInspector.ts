import Knex from 'knex';
import schemaInspector from 'knex-schema-inspector';
import { DatabaseConfig } from '../../types/projects/consolidated';

export default async function DbInspector(dbConfig: DatabaseConfig) {
  const database = Knex({
    client: 'pg',
    connection: {
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database,
      ssl: dbConfig.host === "localhost" ? false : { rejectUnauthorized: false },
    },
  });

  return schemaInspector(database);
}