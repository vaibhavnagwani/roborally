//package com.group_e.roborally.services;
//
//import com.group_e.roborally.dtos.LoginRequest;
//import com.group_e.roborally.dtos.RegisterUserRequest;
//import com.group_e.roborally.dtos.responses.AuthResponse;
//import com.group_e.roborally.model.User;
//import com.group_e.roborally.repositories.UserRepo;
//import com.group_e.roborally.security.JwtUtil;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//import org.mockito.InjectMocks;
//import org.mockito.Mock;
//import org.mockito.MockitoAnnotations;
//import org.springframework.security.crypto.password.PasswordEncoder;
//
//import java.util.Optional;
//import java.util.UUID;
//
//import static org.junit.jupiter.api.Assertions.*;
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.ArgumentMatchers.anyString;
//import static org.mockito.ArgumentMatchers.eq;
//import static org.mockito.Mockito.*;
//
//public class AuthServiceTest {
//
//    @Mock
//    private UserRepo userRepository;
//
//    @Mock
//    private JwtUtil jwtUtil;
//
//    @Mock
//    private PasswordEncoder passwordEncoder;
//
//    @InjectMocks
//    private AuthService authService;
//
//    private RegisterUserRequest validRegisterRequest;
//    private LoginRequest validLoginRequest;
//    private User testUser;
//
//    @BeforeEach
//    public void setUp() {
//        MockitoAnnotations.openMocks(this);
//        validRegisterRequest = new RegisterUserRequest();
//        validRegisterRequest.setUsername("testuser");
//        validRegisterRequest.setNickname("Test User");
//        validRegisterRequest.setPassword("TestPass123");
//
//        validLoginRequest = new LoginRequest();
//        validLoginRequest.setUsername("testuser");
//        validLoginRequest.setPassword("TestPass123");
//
//        testUser = new User("testuser", "hashedPassword", "Test User");
//        testUser.setId(UUID.randomUUID());
//    }
//
//    @Test
//    public void testRegisterUserSuccess() throws Exception {
//        // Arrange
//        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());
//        when(passwordEncoder.encode(anyString())).thenReturn("hashedPassword");
//        when(userRepository.save(any(User.class))).thenReturn(testUser);
//        when(jwtUtil.generateToken(anyString())).thenReturn("jwt-token");
//
//        // Act
//        AuthResponse response = authService.registerUser(validRegisterRequest);
//
//        // Assert
//        assertNotNull(response, "Response should not be null");
//        assertEquals("jwt-token", response.getToken(), "Token should match");
//        assertNotNull(response.getUser(), "User should not be null");
//        assertEquals("testuser", response.getUser().getUsername(), "Username should match");
//
//        verify(userRepository).findByUsername("testuser");
//        verify(passwordEncoder).encode("TestPass123");
//        verify(userRepository).save(any(User.class));
//        verify(jwtUtil).generateToken("testuser");
//    }
//
//    @Test
//    public void testRegisterUserWithExistingUsername() throws Exception {
//        // Arrange
//        when(userRepository.findByUsername(anyString())).thenReturn(Optional.of(testUser));
//
//        // Act & Assert
//        assertThrows(AuthService.UserRegistrationException.class, () -> {
//            authService.registerUser(validRegisterRequest);
//        });
//    }
//
//    @Test
//    public void testRegisterUserWithInvalidPassword() throws Exception {
//        // Arrange
//        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());
//        validRegisterRequest.setPassword("weak"); // Invalid password
//
//        // Act & Assert
//        assertThrows(AuthService.UserRegistrationException.class, () -> {
//            authService.registerUser(validRegisterRequest);
//        });
//    }
//
//    @Test
//    public void testAuthenticateUserSuccess() throws Exception {
//        // Arrange
//        when(userRepository.findByUsername(anyString())).thenReturn(Optional.of(testUser));
//        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);
//        when(jwtUtil.generateToken(anyString())).thenReturn("jwt-token");
//
//        // Act
//        AuthResponse response = authService.authenticateUser(validLoginRequest);
//
//        // Assert
//        assertNotNull(response, "Response should not be null");
//        assertEquals("jwt-token", response.getToken(), "Token should match");
//        assertNotNull(response.getUser(), "User should not be null");
//        assertEquals("testuser", response.getUser().getUsername(), "Username should match");
//
//        verify(userRepository).findByUsername("testuser");
//        verify(passwordEncoder).matches(eq("TestPass123"), eq("hashedPassword"));
//        verify(jwtUtil).generateToken("testuser");
//    }
//
//    @Test
//    public void testAuthenticateUserWithInvalidUsername() throws Exception {
//        // Arrange
//        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());
//
//        // Act & Assert
//        assertThrows(AuthService.AuthenticationException.class, () -> {
//            authService.authenticateUser(validLoginRequest);
//        });
//    }
//
//    @Test
//    public void testAuthenticateUserWithInvalidPassword() throws Exception {
//        // Arrange
//        when(userRepository.findByUsername(anyString())).thenReturn(Optional.of(testUser));
//        when(passwordEncoder.matches(anyString(), anyString())).thenReturn(false);
//
//        // Act & Assert
//        assertThrows(AuthService.AuthenticationException.class, () -> {
//            authService.authenticateUser(validLoginRequest);
//        });
//    }
//
//    @Test
//    public void testValidateJwtToken() {
//        // Arrange
//        String token = "valid-jwt-token";
//        when(jwtUtil.validateToken(token)).thenReturn(true);
//
//        // Act
//        boolean isValid = authService.validateJwtToken(token);
//
//        // Assert
//        assertTrue(isValid, "Token should be valid");
//        verify(jwtUtil).validateToken(token);
//    }
//
//    @Test
//    public void testGetUserFromTokenSuccess() throws Exception {
//        // Arrange
//        String token = "valid-jwt-token";
//        when(jwtUtil.getUsernameFromToken(token)).thenReturn("testuser");
//        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
//
//        // Act
//        User user = authService.getUserFromToken(token);
//
//        // Assert
//        assertNotNull(user, "User should not be null");
//        assertEquals("testuser", user.getUsername(), "Username should match");
//
//        verify(jwtUtil).getUsernameFromToken(token);
//        verify(userRepository).findByUsername("testuser");
//    }
//
//    @Test
//    public void testGetUserFromTokenWithInvalidToken() throws Exception {
//        // Arrange
//        String token = "invalid-jwt-token";
//        when(jwtUtil.getUsernameFromToken(token)).thenThrow(new RuntimeException("Invalid token"));
//
//        // Act & Assert
//        assertThrows(AuthService.AuthenticationException.class, () -> {
//            authService.getUserFromToken(token);
//        });
//    }
//
//    @Test
//    public void testGetUserFromTokenWithNonExistentUser() throws Exception {
//        // Arrange
//        String token = "valid-jwt-token";
//        when(jwtUtil.getUsernameFromToken(token)).thenReturn("nonexistent");
//        when(userRepository.findByUsername("nonexistent")).thenReturn(Optional.empty());
//
//        // Act & Assert
//        assertThrows(AuthService.AuthenticationException.class, () -> {
//            authService.getUserFromToken(token);
//        });
//    }
//}