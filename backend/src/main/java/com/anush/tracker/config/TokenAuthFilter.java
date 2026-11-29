package com.anush.tracker.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * Single-user auth: every /api request must carry the app token, either as
 * "Authorization: Bearer <token>" (web app) or "X-API-Key: <token>" (iPhone Shortcut).
 *
 * Why not Spring Security? For one user with one secret, a 30-line filter is easier to
 * understand and has nothing hidden. Move to Spring Security + JWT if you add more users.
 */
public class TokenAuthFilter extends OncePerRequestFilter {

    private final byte[] expected;

    public TokenAuthFilter(String token) {
        this.expected = token.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // Health check for the hosting platform, and CORS preflight.
        return request.getRequestURI().equals("/api/ping") || "OPTIONS".equals(request.getMethod());
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String supplied = req.getHeader("X-API-Key");
        String auth = req.getHeader("Authorization");
        if (supplied == null && auth != null && auth.startsWith("Bearer ")) {
            supplied = auth.substring(7);
        }
        // MessageDigest.isEqual is constant-time, so response timing doesn't leak how many
        // leading characters of a guess were right.
        if (supplied == null || !MessageDigest.isEqual(expected, supplied.trim().getBytes(StandardCharsets.UTF_8))) {
            res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            res.setContentType("application/json");
            res.getWriter().write("{\"error\":\"Invalid or missing token\"}");
            return;
        }
        chain.doFilter(req, res);
    }
}
