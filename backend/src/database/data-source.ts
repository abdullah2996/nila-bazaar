import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database.config';

// ready-made connection for the scripts in this folder
export function createDataSource() {
  return new DataSource(databaseOptions());
}
