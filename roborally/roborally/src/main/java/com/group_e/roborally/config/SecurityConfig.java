package com.group_e.roborally.config;

import com.group_e.roborally.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
public class SecurityConfig {

    @Autowired
    private JwtUtil jwtUtil;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.asList(
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://frontend:3000",
            "http://se2-e.compute.dtu.dk",
            "http://se2-e.compute.dtu.dk:8000"
        ));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource())) // enable CORS
                .csrf(csrf -> csrf.disable()) // disable CSRF for REST API
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)) // stateless sessions
                .formLogin(form -> form.disable()) // disable form login
                .httpBasic(basic -> basic.disable()) // disable basic auth

                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**").permitAll()  // allow register/login
                        .requestMatchers("/api/auth/register").permitAll()  // allow register/login
                        .requestMatchers("/api/auth/login").permitAll()  // allow register/login
                        .requestMatchers("/api/health").permitAll()   // allow health check
                        .requestMatchers("/api/test").permitAll()     // allow test/smoke endpoint
                        .requestMatchers("/v3/api-docs.yaml").permitAll()     // allow test/smoke endpoint
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**", "/swagger.html").permitAll() // allow swagger
                        .requestMatchers("/ws/**").permitAll()        // allow WebSocket connections
                        .requestMatchers("/api/movement/movementHistory").permitAll()
                        .anyRequest().authenticated()                 // secure everything else
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.decoder(jwtUtil.getJwtDecoder()))
                );

        return http.build();
    }
}