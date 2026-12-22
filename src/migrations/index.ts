import * as migration_20261212_100647_initial from './20261212_100647_initial';

export const migrations = [
  {
    up: migration_20261212_100647_initial.up,
    down: migration_20261212_100647_initial.down,
    name: '20261212_100647_initial'
  },
];
