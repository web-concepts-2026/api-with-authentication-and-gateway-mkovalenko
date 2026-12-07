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
    iat: time,
    exp: process.env.TOKEN_EXPIRATION_SECONDS
  };

  const token_no_sign = `${toBase64URL(header)}.${toBase64URL(payload)}`;

  const signature = createHmac('sha256', process.env.TOKEN_SECRET).update(token_no_sign).digest('base64url');

  return `${token_no_sign}.${signature}`;
}

function checkRequestJWT(request, time) {
  const authHeader = request.headers['www-authenticate'];
  const token = parseToken(authHeader ?? '');
  return isTokenValid(token) && !isTokenExpired(token, time);
}

function parseToken(header) {
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return '';
  }

  return token;
}

function isTokenValid(token) {
  const [header, payload, signature] = token.split('.');
  const new_signature = createHmac('sha256', process.env.TOKEN_SECRET).update(`${header}.${payload}`).digest('base64url');
  return signature === new_signature;
}

function isTokenExpired(token, time) {
  const payload = token.split('.')[1];
  const payload_json = fromBase64URL(payload);

  if (payload_json['iat'] == '' || payload_json['exp'] == '') {
    return true;
  }

  const eat = Number(payload_json['iat']) + Number(payload_json['exp']);

  return eat <= Number(time);
}

function toBase64URL(jsonObject) {
  const asString = JSON.stringify(jsonObject);
  return Buffer.from(asString).toString('base64url');
}

function fromBase64URL(base64URL) {
  const asString = Buffer.from(base64URL, 'base64url').toString('utf8');
  return JSON.parse(asString);
}

fastify.addHook('onRequest', async (request, reply) => {
  if (request.url.startsWith("/api/")) {
    if (!checkRequestJWT(request, process.env.TIME_VAR)) {
      reply.code(401).send({status: 'error'});
      return reply;
    }
  }
});