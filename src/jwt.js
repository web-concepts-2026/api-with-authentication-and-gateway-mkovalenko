import { createHmac } from 'node:crypto';

export function generateJWT(login, secret, timeNowSeconds, expirationTimeSeconds) {
  const header = {
    alg: "HS256",
    typ: "JWT"
  };

  const payload = {
    name: login,
    iat: timeNowSeconds,
    exp: expirationTimeSeconds
  };

  const token_no_sign = `${toBase64URL(header)}.${toBase64URL(payload)}`;

  return `${token_no_sign}.${getSignature(token_no_sign, secret)}`;
}

export function getSignature(token_no_sign, secret) {
    return createHmac('sha256', secret).update(token_no_sign).digest('base64url');
}

export function checkRequestJWT(request, secret, timeNowSeconds) {
  try {
    const authHeader = request.headers['www-authenticate'];
    const token = parseToken(authHeader ?? '');
    return isTokenValid(token, secret) && !isTokenExpired(token, timeNowSeconds);
  }
  catch {
    return false;
  }
}

export function parseToken(header) {
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return '';
  }

  return token;
}

export function isTokenValid(token, secret) {
  const [header, payload, signature] = token.split('.');
  return signature === getSignature(`${header}.${payload}`, secret);
}

export function isTokenExpired(token, timeNowSeconds) {
  const payload = token.split('.')[1];
  const payload_json = fromBase64URL(payload);

  if (payload_json['iat'] == '' || payload_json['exp'] == '') {
    return true;
  }

  const eat = Number(payload_json['iat']) + Number(payload_json['exp']);

  return eat <= Number(timeNowSeconds);
}

export function toBase64URL(jsonObject) {
  const asString = JSON.stringify(jsonObject);
  return Buffer.from(asString).toString('base64url');
}

export function fromBase64URL(base64URL) {
  const asString = Buffer.from(base64URL, 'base64url').toString('utf8');
  return JSON.parse(asString);
}
