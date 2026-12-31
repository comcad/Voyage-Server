package net.server.admin;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import tools.DatabaseConnection;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublisher;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * The admin page's Database tab: phpMyAdmin, which docker/start.sh runs beside the server on an address only this
 * container reaches (PHPMYADMIN in the environment). It logs in to the database by itself, so everything it is asked
 * goes through here, and only for somebody signed in on the admin page. It is under the same path there as here, so
 * its pages need no changing.
 */
final class DatabaseTab {
    static final String PATH = "/database/";
    private static final String COOKIE = "voyage_server_admin";
    /** Headers that are about one connection, or that the client or the server here writes itself. */
    private static final Set<String> OWN = Set.of("connection", "keep-alive", "proxy-connection", "te", "trailer", "transfer-encoding", "upgrade", "host",
            "content-length", "expect", "date", "cookie", "http2-settings");
    private static final HttpClient client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1)
            .followRedirects(HttpClient.Redirect.NEVER).connectTimeout(Duration.ofSeconds(5)).build();

    private DatabaseTab() {
    }

    private static String base() {
        String at = System.getenv("PHPMYADMIN");
        return at == null || at.isBlank() ? null : at.replaceAll("/+$", "");
    }

    /** What the tab starts with: whether phpMyAdmin is there, or why not, and which login the server uses. */
    static Map<String, Object> about() {
        Map<String, Object> out = new LinkedHashMap<>();
        String why = null;
        if (base() == null) {
            why = "phpMyAdmin comes with the Docker image, and this server runs without it. Use a database program of your own.";
        } else {
            try {
                client.send(HttpRequest.newBuilder(URI.create(base() + PATH + "robots.txt")).timeout(Duration.ofSeconds(10)).build(), HttpResponse.BodyHandlers.discarding());
            } catch (IOException e) {
                why = "phpMyAdmin is not running (yet). Try again in a moment.";
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                why = "The server is stopping.";
            }
        }
        out.put("there", why == null);
        out.put("why", why == null ? "" : why);
        out.put("user", DatabaseConnection.user());
        out.put("url", DatabaseConnection.address());
        return out;
    }

    static void handle(HttpExchange ex, boolean signedIn) throws IOException {
        if (!signedIn) {
            say(ex, 401, "Sign in on the admin page first.");
            return;
        }
        if (base() == null) {
            say(ex, 404, "phpMyAdmin comes with the Docker image, and this server runs without it.");
            return;
        }
        String method = ex.getRequestMethod();
        if (!Set.of("GET", "HEAD", "POST").contains(method)) {
            say(ex, 405, "Not that way.");
            return;
        }
        URI asked = ex.getRequestURI();
        URI to = URI.create(base() + asked.getRawPath() + (asked.getRawQuery() == null ? "" : "?" + asked.getRawQuery()));
        HttpRequest.Builder request = HttpRequest.newBuilder(to).method(method, what(ex, method));
        ex.getRequestHeaders().forEach((name, values) -> {
            if (!OWN.contains(name.toLowerCase(Locale.ROOT))) {
                values.forEach(v -> request.header(name, v));
            }
        });
        String cookies = cookies(ex.getRequestHeaders());
        if (!cookies.isEmpty()) {
            request.header("Cookie", cookies);
        }

        HttpResponse<InputStream> answer;
        try {
            answer = client.send(request.build(), HttpResponse.BodyHandlers.ofInputStream());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        } catch (IOException e) {
            say(ex, 502, "phpMyAdmin did not answer. Try again in a moment.");
            return;
        }
        try (InputStream in = answer.body()) {
            Headers out = ex.getResponseHeaders();
            answer.headers().map().forEach((name, values) -> {
                if (name.equalsIgnoreCase("location")) {
                    values.forEach(v -> out.add("Location", v.startsWith(base() + "/") ? v.substring(base().length()) : v));
                } else if (!OWN.contains(name.toLowerCase(Locale.ROOT))) {
                    values.forEach(v -> out.add(name, v));
                }
            });
            int status = answer.statusCode();
            if (method.equals("HEAD") || status == 204 || status == 304) {
                ex.sendResponseHeaders(status, -1);
                return;
            }
            long length = answer.headers().firstValueAsLong("content-length").orElse(-1);
            ex.sendResponseHeaders(status, length < 0 ? 0 : length == 0 ? -1 : length);   // (0: as much as there comes)
            if (length != 0) {
                try (OutputStream to2 = ex.getResponseBody()) {
                    in.transferTo(to2);
                }
            }
        }
    }

    /** What is sent along (a form, a file to import), passed on as it comes in. */
    private static BodyPublisher what(HttpExchange ex, String method) {
        if (!method.equals("POST")) {
            return BodyPublishers.noBody();
        }
        BodyPublisher stream = BodyPublishers.ofInputStream(ex::getRequestBody);
        long length = AdminServer.number(ex.getRequestHeaders().getFirst("Content-Length"));
        return length > 0 ? BodyPublishers.fromPublisher(stream, length) : BodyPublishers.noBody();
    }

    /** Its own cookies: the admin page's sign-in stays here. */
    private static String cookies(Headers headers) {
        List<String> out = new ArrayList<>();
        for (String header : headers.getOrDefault("Cookie", List.of())) {
            for (String part : header.split(";")) {
                if (!part.isBlank() && !part.trim().startsWith(COOKIE + "=")) {
                    out.add(part.trim());
                }
            }
        }
        return String.join("; ", out);
    }

    private static void say(HttpExchange ex, int status, String words) throws IOException {
        ex.getResponseHeaders().set("Cache-Control", "no-store");
        AdminServer.send(ex, status, "text/plain; charset=utf-8", words.getBytes(StandardCharsets.UTF_8));
    }
}
