import path from 'node:path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { createHmac } from 'node:crypto';

const fastify = Fastify({
  logger: true
})

fastify.register(fastifyStatic, {
  root: path.join(import.meta.dirname, 'public'),
});

fastify.get('/api/*', async function (request, reply) {
  const api_resp = await fetch(`${process.env.API_URL}/${request.params['*']}?${new URLSearchParams(request.query)}`);
  const api_resp_json = await api_resp.json();

  reply.send(api_resp_json);
})

fastify.post('/auth', async function (request, reply) {
  const { login, password } = request.body;
  if (! (login === process.env.USER_LOGIN && password === process.env.USER_PASSWORD)) {
    reply.code(401).send({status: 'error'});
    return;
  }

  const jwt = generateJWT(login, process.env.TIME_VAR);

  reply.send({token: jwt})
})

fastify.listen({ port: process.env.LISTEN_PORT }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
})

function generateJWT(login, time) {
  const header = {
    alg: "HS256",
    typ: "JWT"
  };

  const payload = {
    name: login,
    admin: true,
    iat: time
  };

  const token_no_sign = `${toBase64URL(header)}.${toBase64URL(payload)}`;

  const signature = createHmac('sha256', login).update(token_no_sign).digest('base64url');

  return `${token_no_sign}.${signature}`;
}

function toBase64URL(jsonObject) {
  const asString = JSON.stringify(jsonObject);
  return Buffer.from(asString).toString('base64url');
}