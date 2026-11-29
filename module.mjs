import { appRoot } from '@prisma/composer';
import { publicUrl } from '@prisma/composer-prisma-cloud';
import { dataContract, postgres } from '@prisma/composer-prisma-cloud/orm';
import contractJson from './src/prisma/contract.json' with { type: 'json' };
import web from './dist/service.mjs';

const contract = dataContract(contractJson);

export default appRoot('project-street-pulse', ({ provision }) => {
  const db = provision(postgres({ name: 'db', contract, config: './prisma.config.ts' }));
  const webRef = provision(web, { deps: { db } });
  provision(publicUrl({ id: 'site', url: publicUrl.prismaBuild(), target: webRef.http }));
});
