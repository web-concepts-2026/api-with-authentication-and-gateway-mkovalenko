import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import * as JWTUtils from './src/jwt.js';

const fastify = Fastify({
  logger: true
})

fastify.register(fastifyStatic, {
  root: path.join(import.meta.dirname, 'public'),
});

fastify.get('/api/*', async function (request, reply) {
  try {
    const api_resp = await fetch(`${process.env.API_URL}/${request.params['*']}?${new URLSearchParams(request.query)}`);
    const api_resp_json = await api_resp.json();

    reply.send(api_resp_json);
  }
  catch {
    reply.code(502).send({status: 'error'});
  }
})

fastify.post('/auth', async function (request, reply) {
  const { login, password } = request.body;
  if (! (login === process.env.USER_LOGIN && password === process.env.USER_PASSWORD)) {
    reply.code(401).send({status: 'error'});
    return;
  }

  const jwt = JWTUtils.generateJWT(login, process.env.TOKEN_SECRET, Math.round(Date.now() / 1000), process.env.TOKEN_EXPIRATION_SECONDS);

  reply.send({token: jwt})
})

fastify.addHook('onRequest', async (request, reply) => {
  if (request.url.startsWith("/api/")) {
    if (!JWTUtils.checkRequestJWT(request, process.env.TOKEN_SECRET, Math.round(Date.now() / 1000))) {
      reply.code(401).send({status: 'error'});
      return reply;
    }
  }
});

fastify.listen({ port: process.env.LISTEN_PORT }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
})
