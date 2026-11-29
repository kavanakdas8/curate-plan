import { NextRequest, NextResponse } from "next/server";

const BACKEND = "https://curateplan.onrender.com";

async function proxy(request: NextRequest) {
    const path = request.nextUrl.pathname.replace(
        /^\/api\/auth\/?/,
        ""
    );

    const headers = new Headers();

    const contentType = request.headers.get("content-type");
    const cookie = request.headers.get("cookie");
    const authorization = request.headers.get("authorization");

    if (contentType) headers.set("content-type", contentType);
    if (cookie) headers.set("cookie", cookie);
    if (authorization) headers.set("authorization", authorization);

    const hasBody = !["GET", "HEAD"].includes(request.method);

    const backendResponse = await fetch(
        `${BACKEND}/api/auth/${path}`,
        {
            method: request.method,
            headers,
            body: hasBody ? await request.text() : undefined,
            cache: "no-store",
        }
    );

    const responseHeaders = new Headers();
    const responseType = backendResponse.headers.get("content-type");
    const setCookie = backendResponse.headers.get("set-cookie");

    if (responseType) {
        responseHeaders.set("content-type", responseType);
    }

    if (setCookie) {
        responseHeaders.set("set-cookie", setCookie);
    }

    return new NextResponse(await backendResponse.arrayBuffer(), {
        status: backendResponse.status,
        headers: responseHeaders,
    });
}

export const GET = proxy;
export const POST = proxy;
