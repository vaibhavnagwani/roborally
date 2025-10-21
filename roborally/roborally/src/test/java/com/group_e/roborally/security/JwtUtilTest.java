//package com.group_e.roborally.security;
//
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//
//import java.util.Date;
//
//import static org.junit.jupiter.api.Assertions.*;
//
//public class JwtUtilTest {
//
//    private JwtUtil jwtUtil;
//    private final String testSecret = "testSecretKeyForJWTTokenGenerationThatIsLongEnoughForHS256Algorithm";
//    private final long testExpiration = 86400000; // 24 hours
//
//    @BeforeEach
//    public void setUp() {
//        jwtUtil = new JwtUtil(testSecret, testExpiration);
//    }
//
//    @Test
//    public void testGenerateToken() {
//        String username = "testuser";
//        String token = jwtUtil.generateToken(username);
//
//        assertNotNull(token, "Token should not be null");
//        assertFalse(token.isEmpty(), "Token should not be empty");
//        assertTrue(token.contains("."), "Token should contain JWT structure");
//    }
//
//    @Test
//    public void testGetUsernameFromToken() {
//        String username = "testuser";
//        String token = jwtUtil.generateToken(username);
//
//        String extractedUsername = jwtUtil.getUsernameFromToken(token);
//
//        assertEquals(username, extractedUsername, "Username should match");
//    }
//
//    @Test
//    public void testGetExpirationDateFromToken() {
//        String username = "testuser";
//        String token = jwtUtil.generateToken(username);
//
//        Date expirationDate = jwtUtil.getExpirationDateFromToken(token);
//
//        assertNotNull(expirationDate, "Expiration date should not be null");
//        assertTrue(expirationDate.after(new Date()), "Expiration date should be in the future");
//    }
//
//    @Test
//    public void testValidateTokenWithValidToken() {
//        String username = "testuser";
//        String token = jwtUtil.generateToken(username);
//
//        Boolean isValid = jwtUtil.validateToken(token, username);
//
//        assertTrue(isValid, "Token should be valid");
//    }
//
//    @Test
//    public void testValidateTokenWithWrongUsername() {
//        String username = "testuser";
//        String wrongUsername = "wronguser";
//        String token = jwtUtil.generateToken(username);
//
//        Boolean isValid = jwtUtil.validateToken(token, wrongUsername);
//
//        assertFalse(isValid, "Token should be invalid for wrong username");
//    }
//
//    @Test
//    public void testValidateTokenWithoutUsername() {
//        String username = "testuser";
//        String token = jwtUtil.generateToken(username);
//
//        Boolean isValid = jwtUtil.validateToken(token);
//
//        assertTrue(isValid, "Token should be valid");
//    }
//
//    @Test
//    public void testIsTokenExpired() {
//        String username = "testuser";
//        String token = jwtUtil.generateToken(username);
//
//        Boolean isExpired = jwtUtil.isTokenExpired(token);
//
//        assertFalse(isExpired, "Token should not be expired");
//    }
//
//    @Test
//    public void testValidateTokenWithInvalidToken() {
//        String invalidToken = "invalid.token.here";
//
//        Boolean isValid = jwtUtil.validateToken(invalidToken);
//
//        assertFalse(isValid, "Invalid token should return false");
//    }
//
//    @Test
//    public void testValidateTokenWithMalformedToken() {
//        String malformedToken = "malformed-token";
//
//        Boolean isValid = jwtUtil.validateToken(malformedToken, "testuser");
//
//        assertFalse(isValid, "Malformed token should return false");
//    }
//
//    @Test
//    public void testGetUsernameFromInvalidToken() {
//        String invalidToken = "invalid.token.here";
//
//        assertThrows(RuntimeException.class, () -> {
//            jwtUtil.getUsernameFromToken(invalidToken);
//        });
//    }
//
//    @Test
//    public void testGetExpirationFromInvalidToken() {
//        String invalidToken = "invalid.token.here";
//
//        assertThrows(RuntimeException.class, () -> {
//            jwtUtil.getExpirationDateFromToken(invalidToken);
//        });
//    }
//}