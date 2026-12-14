import * as JWTUtils from '../jwt.js';

describe("toBase64URL() and fromBase64URL()", () => {
    it("encodes JSON into base64 and then decodes back", () => {
        const original = { hello: "world" };
        const encoded = JWTUtils.toBase64URL(original);
        const decoded = JWTUtils.fromBase64URL(encoded);

        expect(original).toEqual(decoded);
    })
})

describe("isTokenValid()", () => {
    const token = JWTUtils.generateJWT("test", "test_secret", 10000000, 100);

    it("accepts a valid token", () => {
        expect(JWTUtils.isTokenValid(token, "test_secret")).toBe(true);
    });

    it("refuses a token with fake signature", () => {
        expect(JWTUtils.isTokenValid(token, "another_test_secret")).toBe(false);
    });
})

describe("isTokenExpired()", () => {
    const timeNow = 1000;
    const expirationTimeSeconds = 100;
    const token = JWTUtils.generateJWT("test", "test_secret", timeNow, expirationTimeSeconds);

    it("identifies an expired token", () => {
        for (let i = 0; i < 10; i++) {
            expect(JWTUtils.isTokenExpired(token, timeNow + expirationTimeSeconds + Math.pow(2, i))).toBe(true);
        }
    });

    it("identifies that token is not yet expired", () => {
        for (let i = 0; i < 100; i++) {
            expect(JWTUtils.isTokenExpired(token, timeNow + expirationTimeSeconds * (i / 100))).toBe(false);
        }
    });
})

describe("parseToken()", () => {
    const token = JWTUtils.generateJWT("test", "test_secret", 10000000, 100);
    
    it("returns a token from the header", () => {
        const header = `Bearer ${token}`;
        const parsed_token = JWTUtils.parseToken(header);
        
        expect(parsed_token).toBe(token);
    });

    it("returns nothing when the type isn't 'Bearer'", () => {
        const header = `NotBearer ${token}`;
        const parsed_token = JWTUtils.parseToken(header);
        
        expect(parsed_token).toBe('');
    });

    it("returns nothing when the header doesn't have type specified", () => {
        const header = token;
        const parsed_token = JWTUtils.parseToken(header);
        
        expect(parsed_token).toBe('');
    });

    it("returns nothing when the header is empty", () => {
        const header = '';
        const parsed_token = JWTUtils.parseToken(header);
        
        expect(parsed_token).toBe('');
    });
})

describe("checkRequestJWT()", () => {
    const timeNow = 1000;
    const expirationTimeSeconds = 100;
    const secret = "test_secret";
    const token = JWTUtils.generateJWT("test", secret, timeNow, expirationTimeSeconds);
    const req = {
        method: 'GET',
        headers: { 'www-authenticate': `Bearer ${token}` }
    };

    it("returns true if request's token is valid and not expired", () => {
        expect(JWTUtils.checkRequestJWT(req, secret, timeNow)).toBe(true);
    });

    it("returns false if request's token is not valid", () => {
        expect(JWTUtils.checkRequestJWT(req, "another_secret", timeNow)).toBe(false);
    });

    it("returns false if request's token is expired", () => {
        expect(JWTUtils.checkRequestJWT(req, secret, timeNow + expirationTimeSeconds)).toBe(false);
    });

    it("returns false if request doesn't have a token", () => {
        const req_no_token = {
            method: 'GET'
        };
        expect(JWTUtils.checkRequestJWT(req_no_token, secret, timeNow)).toBe(false);
    });
})

describe("getSignature()", () => {
    const timeNowSeconds = 1000;
    const expirationTimeSeconds = 100;
    const test_header = {
        alg: "HS256",
        typ: "JWT"
    };
    const test_payload = {
        name: "test",
        iat: timeNowSeconds,
        exp: expirationTimeSeconds
    };
    const test_token_no_sign = `${JWTUtils.toBase64URL(test_header)}.${JWTUtils.toBase64URL(test_payload)}`;

    it("returns same signatures for same arguments every time", () => {
        expect(JWTUtils.getSignature(test_token_no_sign, "test_secret")).toBe(JWTUtils.getSignature(test_token_no_sign, "test_secret"));
    });

    it("returns different signatures for different secrets", () => {
        expect(JWTUtils.getSignature(test_token_no_sign, "test_secret")).not.toBe(JWTUtils.getSignature(test_token_no_sign, "another_secret"));
    });

    it("returns different signatures for different header/payload", () => {
        const another_payload = {
            name: "another_test",
            iat: timeNowSeconds,
            exp: expirationTimeSeconds
        }
        const another_test_token_no_sign = `${JWTUtils.toBase64URL(test_header)}.${JWTUtils.toBase64URL(another_payload)}`;
        expect(JWTUtils.getSignature(another_test_token_no_sign, "test_secret")).not.toBe(JWTUtils.getSignature(test_token_no_sign, "test_secret"));
    });
})

describe("generateJWT()", () => {
    it("generates a token of form <header>.<payload>.<signature>", () => {
        const token = JWTUtils.generateJWT("test", "test_secret", 10000000, 100);

        expect(/^[a-zA-Z0-9]+\.[a-zA-Z0-9]+\.[a-zA-Z0-9]+$/.test(token)).toBe(true);
    });
})
