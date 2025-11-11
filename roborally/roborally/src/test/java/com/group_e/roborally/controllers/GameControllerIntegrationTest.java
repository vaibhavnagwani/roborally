//package com.group_e.roborally.controllers;
//
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.group_e.roborally.dtos.CreateGameRequest;
//import com.group_e.roborally.dtos.JoinGameRequest;
//import com.group_e.roborally.dtos.RegisterUserRequest;
//import com.group_e.roborally.dtos.StartGameRequest;
//import com.group_e.roborally.model.Colour;
//import com.group_e.roborally.model.Game;
//import com.group_e.roborally.model.User;
//import com.group_e.roborally.repositories.GameRepo;
//import com.group_e.roborally.repositories.UserRepo;
//import com.group_e.roborally.security.JwtUtil;
//import com.group_e.roborally.services.AuthService;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.test.web.servlet.MockMvc;
//import org.springframework.test.web.servlet.setup.MockMvcBuilders;
//import org.springframework.web.context.WebApplicationContext;
//import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.http.MediaType;
//import org.springframework.test.context.TestPropertySource;
//import org.springframework.test.web.servlet.MockMvc;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.UUID;
//
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
//import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
//
///**
// * Integration tests for GameController to verify protected routes require authentication
// */
//@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
//@TestPropertySource(properties = {
//    "jwt.secret=test-secret-key-for-testing-purposes-only",
//    "jwt.expiration=3600000"
//})
//@Transactional
//public class GameControllerIntegrationTest {
//
//    private MockMvc mockMvc;
//
//    @Autowired
//    private WebApplicationContext webApplicationContext;
//
//    @Autowired
//    private ObjectMapper objectMapper;
//
//    @Autowired
//    private AuthService authService;
//
//    @Autowired
//    private JwtUtil jwtUtil;
//
//    @Autowired
//    private UserRepo userRepository;
//
//    @Autowired
//    private GameRepo gameRepository;
//
//    private String validJwtToken;
//    private String invalidJwtToken;
//    private User testUser;
//    private Game testGame;
//
//    @BeforeEach
//    public void setUp() throws Exception {
//        // Set up MockMvc with Spring Security
//        mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext)
//                .apply(springSecurity())
//                .build();
//
//        // Clean up any existing data
//        gameRepository.deleteAll();
//        userRepository.deleteAll();
//
//        // Create a test user and get a valid JWT token
//        RegisterUserRequest registerRequest = new RegisterUserRequest();
//        registerRequest.setUsername("testuser");
//        registerRequest.setPassword("TestPass123");
//        registerRequest.setNickname("Test User");
//
//        var authResponse = authService.registerUser(registerRequest);
//        validJwtToken = authResponse.getToken();
//        testUser = authResponse.getUser();
//
//        // Create an invalid JWT token
//        invalidJwtToken = "invalid.jwt.token";
//
//        // Create a test game for join tests
//        testGame = new Game(testUser, "Test Game", 8, 8, 4);
//        testGame = gameRepository.save(testGame);
//    }

    // Test CREATE GAME endpoint protection
//    @Test
//    public void testCreateGameWithoutAuthentication() throws Exception {
//        CreateGameRequest request = new CreateGameRequest();
//        request.setUserId(testUser.getId());
//        request.setName("Test Game");
//        request.setWidth(8);
//        request.setHeight(8);
//        request.setNumberOfPlayers(4);
//
//        mockMvc.perform(post("/api/game")
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testCreateGameWithInvalidToken() throws Exception {
//        CreateGameRequest request = new CreateGameRequest();
//        request.setUserId(testUser.getId());
//        request.setName("Test Game");
//        request.setWidth(8);
//        request.setHeight(8);
//        request.setNumberOfPlayers(4);
//
//        mockMvc.perform(post("/api/game")
//                .header("Authorization", "Bearer " + invalidJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testCreateGameWithValidAuthentication() throws Exception {
//        CreateGameRequest request = new CreateGameRequest();
//        request.setUserId(testUser.getId());
//        request.setName("Test Game");
//        request.setWidth(8);
//        request.setHeight(8);
//        request.setNumberOfPlayers(4);
//
//        mockMvc.perform(post("/api/game")
//                .header("Authorization", "Bearer " + validJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.name").value("Test Game"))
//                .andExpect(jsonPath("$.numberOfPlayers").value(4))
//                .andExpect(jsonPath("$.status").value("LOBBY"));
//    }
//
//    // Test JOIN GAME endpoint protection
//    @Test
//    public void testJoinGameWithoutAuthentication() throws Exception {
//        JoinGameRequest request = new JoinGameRequest();
//        request.setUserId(testUser.getId());
//        request.setGameId(testGame.getId());
//        request.setColour(Colour.BLUE);
//
//        mockMvc.perform(post("/api/game/join")
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testJoinGameWithInvalidToken() throws Exception {
//        JoinGameRequest request = new JoinGameRequest();
//        request.setUserId(testUser.getId());
//        request.setGameId(testGame.getId());
//        request.setColour(Colour.BLUE);
//
//        mockMvc.perform(post("/api/game/join")
//                .header("Authorization", "Bearer " + invalidJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testJoinGameWithValidAuthentication() throws Exception {
//        JoinGameRequest request = new JoinGameRequest();
//        request.setUserId(testUser.getId());
//        request.setGameId(testGame.getId());
//        request.setColour(Colour.BLUE);
//
//        mockMvc.perform(post("/api/game/join")
//                .header("Authorization", "Bearer " + validJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isOk())
//                .andExpect(content().string("Joined game successfully"));
//    }
//
//    // Test START GAME endpoint protection
//    @Test
//    public void testStartGameWithoutAuthentication() throws Exception {
//        StartGameRequest request = new StartGameRequest();
//        request.setUserId(testUser.getId());
//        request.setGameId(testGame.getId());
//
//        mockMvc.perform(post("/api/game/start")
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testStartGameWithInvalidToken() throws Exception {
//        StartGameRequest request = new StartGameRequest();
//        request.setUserId(testUser.getId());
//        request.setGameId(testGame.getId());
//
//        mockMvc.perform(post("/api/game/start")
//                .header("Authorization", "Bearer " + invalidJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testStartGameWithValidAuthentication() throws Exception {
//        StartGameRequest request = new StartGameRequest();
//        request.setUserId(testUser.getId());
//        request.setGameId(testGame.getId());
//
//        mockMvc.perform(post("/api/game/start")
//                .header("Authorization", "Bearer " + validJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isOk());
//    }
//
//    // Test GET AVAILABLE COLOURS endpoint protection
//    @Test
//    public void testGetAvailableColoursWithoutAuthentication() throws Exception {
//        mockMvc.perform(get("/api/game/colours")
//                .header("gameId", testGame.getId().toString()))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testGetAvailableColoursWithInvalidToken() throws Exception {
//        mockMvc.perform(get("/api/game/colours")
//                .header("Authorization", "Bearer " + invalidJwtToken)
//                .header("gameId", testGame.getId().toString()))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testGetAvailableColoursWithValidAuthentication() throws Exception {
//        mockMvc.perform(get("/api/game/colours")
//                .header("Authorization", "Bearer " + validJwtToken)
//                .header("gameId", testGame.getId().toString()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$").isArray());
//    }
//
//    // Test GET ALL GAMES endpoint protection
//    @Test
//    public void testGetAllGamesWithoutAuthentication() throws Exception {
//        mockMvc.perform(get("/api/game/getAllGames"))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testGetAllGamesWithInvalidToken() throws Exception {
//        mockMvc.perform(get("/api/game/getAllGames")
//                .header("Authorization", "Bearer " + invalidJwtToken))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testGetAllGamesWithValidAuthentication() throws Exception {
//        mockMvc.perform(get("/api/game/getAllGames")
//                .header("Authorization", "Bearer " + validJwtToken))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$").isArray());
//    }

    // Test expired token handling
//    @Test
//    public void testCreateGameWithExpiredToken() throws Exception {
//        // Create an expired token (this is a simplified test - in real scenario you'd need to wait or mock time)
//        String expiredToken = jwtUtil.generateToken("testuser");
//        // For this test, we'll use an obviously malformed token to simulate expiration
//        String malformedExpiredToken = expiredToken.substring(0, expiredToken.length() - 5) + "xxxxx";
//
//        CreateGameRequest request = new CreateGameRequest();
//        request.setUserId(testUser.getId());
//        request.setName("Test Game");
//        request.setWidth(8);
//        request.setHeight(8);
//        request.setNumberOfPlayers(4);
//
//        mockMvc.perform(post("/api/game")
//                .header("Authorization", "Bearer " + malformedExpiredToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    // Test malformed Authorization header
//    @Test
//    public void testCreateGameWithMalformedAuthHeader() throws Exception {
//        CreateGameRequest request = new CreateGameRequest();
//        request.setUserId(testUser.getId());
//        request.setName("Test Game");
//        request.setWidth(8);
//        request.setHeight(8);
//        request.setNumberOfPlayers(4);
//
//        // Test without "Bearer " prefix
//        mockMvc.perform(post("/api/game")
//                .header("Authorization", validJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//
//        // Test with wrong prefix
//        mockMvc.perform(post("/api/game")
//                .header("Authorization", "Basic " + validJwtToken)
//                .contentType(MediaType.APPLICATION_JSON)
//                .content(objectMapper.writeValueAsString(request)))
//                .andExpect(status().isUnauthorized());
//    }
//
//    @Test
//    public void testMovementHistoryEndpoint() throws Exception {
//        User user = userRepository.findByUsername("testuser")
//                .orElseGet(() -> {
//                    User newUser = new User("testuser", "password", "nickname");
//                    return userRepository.save(newUser);
//                });
//
//        String jwt = jwtUtil.generateToken(user.getUsername());
//        Game game = gameRepository.save(new Game(user, "Movement Test Game", 8, 8, 2));
//
//        mockMvc.perform(get("/api/movement/movementHistory")
//                        .param("roundNumber", "1")
//                        .header("Authorization", "Bearer " + jwt))
//                .andDo(print())
//                .andExpect(status().isOk());
//    }
//}