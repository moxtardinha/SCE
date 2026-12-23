import { jwtVerify, SignJWT, type JWTPayload } from "jose";

export async function generateToken(payload: JWTPayload, secret: string, expiresIn: string) {
    const jwt = await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256", typ: "JWT" })
        .setExpirationTime(expiresIn)
        .setJti(crypto.randomUUID())
        .sign(new TextEncoder().encode(secret));
    return jwt;
}

export async function verifyToken(token: string, secret: string) {
    try {
        const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
        return payload;
    } catch (error) {
        throw new Error("Invalid token");
    }
}