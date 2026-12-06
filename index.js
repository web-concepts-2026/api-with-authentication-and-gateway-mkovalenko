import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';

const fastify = Fastify({
  logger: true
})

fastify.register(fastifyStatic, {
  root: path.join(import.meta.dirname, 'public'),
});

fastify.get('/api/*', async function (request, reply) {
  const api_resp = await fetch(`https://http-api-1.zavhorodnii.org/api/${request.params['*']}?${new URLSearchParams(request.query)}`);
  const api_resp_json = await api_resp.json();
  console.log(request.params['*']);
  console.log(api_resp_json);
  reply.send(api_resp_json);
})

fastify.post('/auth', function (request, reply) {
  reply.send({ status: 'ok' });
})

fastify.listen({ port: 3000 }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
})