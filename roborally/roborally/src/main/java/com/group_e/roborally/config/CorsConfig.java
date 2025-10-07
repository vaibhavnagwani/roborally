package com.group_e.roborally.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns(
                    "http://localhost:3000",           // Local development
                    "http://127.0.0.1:3000",          // Local development alternative
                    "http://frontend:3000",            // Docker compose frontend service
                    "http://se2-e.compute.dtu.dk",     // Production frontend (port 80)
                    "http://se2-e.compute.dtu.dk:8000" // Staging frontend (port 8000)
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }
}