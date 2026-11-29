#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/51d22c554086187391f6790999a82154b07f774ac7150df16f40ea06a9f42dc9/contract';
import endContract from '../../snapshots/51d22c554086187391f6790999a82154b07f774ac7150df16f40ea06a9f42dc9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Artwork',
        columns: [
          col('artist', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('neighborhood', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('story', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
