import node from '@prisma/composer/node';
import { compute } from '@prisma/composer-prisma-cloud';
import { dataContract, postgres } from '@prisma/composer-prisma-cloud/orm';
import { rawHttpContract } from '@prisma/composer/http';
import type { Contract } from './prisma/contract.d.ts';
import contractJson from './prisma/contract.json' with { type: 'json' };

const contract = dataContract<Contract>(contractJson);

export default compute({
  name: 'web',
  deps: { db: postgres(contract) },
  build: node({
    module: import.meta.url,
    dir: '.',
    entry: './server.js',
    dependencies: 'external',
  }),
  expose: { http: rawHttpContract },
});
