package com.group_e.roborally.security;

import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Component;

import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    // Secret key for signing JWT (keep it safe in production!)
    private final String secretString = "mySecretKeyForJWTTokenGenerationThatIsLongEnoughForHS256Algorithm";
    private final Key key = new SecretKeySpec(secretString.getBytes(StandardCharsets.UTF_8), "HmacSHA256");

    // Token validity: 24 hours
    private final long expiration = 24 * 60 * 60 * 1000;

    public String generateToken(String username) {
        return Jwts.builder()
                .subject(username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(key)
                .compact();
    }

}