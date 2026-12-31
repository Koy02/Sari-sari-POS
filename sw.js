
// =========================
// SERVICE WORKER
// =========================

self.addEventListener("install", (event) => {

    event.waitUntil(self.skipWaiting());

});


self.addEventListener("activate", (event) => {

    event.waitUntil(self.clients.claim());

});


self.addEventListener("fetch", (event) => {

    if (event.request.mode !== "navigate") {
        return;
    }

    event.respondWith(

        fetch(event.request).catch(() => {

            return new Response(

                `<!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport"
                          content="width=device-width, initial-scale=1">
                    <title>No Internet Connection</title>
                </head>

                <body style="
                    font-family: system-ui, sans-serif;
                    background: #f1f5f9;
                    color: #0f172a;
                    text-align: center;
                    padding: 40px 20px;
                ">

                    <h1>Sari-Sari POS</h1>

                    <h2>No Internet Connection</h2>

                    <p>
                        Please connect to Wi-Fi
                        or mobile data.
                    </p>

                    <button
                        onclick="location.reload()"
                        style="
                            background: #2563eb;
                            color: white;
                            border: none;
                            border-radius: 8px;
                            padding: 16px 32px;
                            font-size: 18px;
                        ">
                        Try Again
                    </button>

                </body>
                </html>`,

                {
                    status: 503,
                    headers: {
                        "Content-Type":
                            "text/html; charset=utf-8"
                    }
                }
            );
        })
    );
});
