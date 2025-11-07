package com.group_e.roborally.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;

import javax.crypto.spec.SecretKeySpec;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

/**
 * JWT utility using Spring Security's built-in JWT support
 */
@Component
public class JwtUtil {

    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;
    private final long expiration;

    public JwtUtil(@Value("${jwt.secret}") String secret, 
                   @Value("${jwt.expiration}") long expiration) {
        this.expiration = expiration;
        
        // Create secret key
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        
        // Configure JWT encoder
        NimbusJwtEncoder encoder = new NimbusJwtEncoder(
            new ImmutableSecret<>(secretKey)
        );
        this.jwtEncoder = encoder;
        
        // Configure JWT decoder
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(secretKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
        this.jwtDecoder = decoder;
    }

    public String generateToken(String username) {
        try {
            Instant now = Instant.now();
            Instant expiry = now.plus(expiration, ChronoUnit.MILLIS);
            
            JwtClaimsSet claims = JwtClaimsSet.builder()
                    .issuer("roborally")
                    .issuedAt(now)
                    .expiresAt(expiry)
                    .subject(username)
                    .build();

            JwtEncoderParameters parameters = JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), 
                claims
            );
            
            return jwtEncoder.encode(parameters).getTokenValue();
        } catch (Exception e) {
            throw new RuntimeException("Error creating JWT token", e);
        }
    }

    public String getUsernameFromToken(String token) {
        try {
            Jwt jwt = jwtDecoder.decode(token);
            return jwt.getSubject();
        } catch (JwtException e) {
            throw new RuntimeException("Invalid JWT token", e);
        }
    }

    public Date getExpirationDateFromToken(String token) {
        try {
            Jwt jwt = jwtDecoder.decode(token);
            Instant expiry = jwt.getExpiresAt();
            return expiry != null ? Date.from(expiry) : null;
        } catch (JwtException e) {
            throw new RuntimeException("Invalid JWT token", e);
        }
    }

    public Boolean isTokenExpired(String token) {
        try {
            Jwt jwt = jwtDecoder.decode(token);
            Instant expiry = jwt.getExpiresAt();
            return expiry != null && expiry.isBefore(Instant.now());
        } catch (JwtException e) {
            return true; // Consider invalid tokens as expired
        }
    }

    public Boolean validateToken(String token, String username) {
        try {
            Jwt jwt = jwtDecoder.decode(token);
            String tokenUsername = jwt.getSubject();
            Instant expiry = jwt.getExpiresAt();
            
            return username.equals(tokenUsername) && 
                   expiry != null && 
                   expiry.isAfter(Instant.now());
        } catch (JwtException e) {
            return false;
        }
    }

    public Boolean validateToken(String token) {
        try {
            Jwt jwt = jwtDecoder.decode(token);
            Instant expiry = jwt.getExpiresAt();
            return expiry != null && expiry.isAfter(Instant.now());
        } catch (JwtException e) {
            return false;
        }
    }

    /**
     * Get the JWT decoder for use in Spring Security configuration
     */
    public JwtDecoder getJwtDecoder() {
        return jwtDecoder;
    }

    /**
     * Extract JWT token from Authorization header,
     */
    public String extractTokenFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }
}