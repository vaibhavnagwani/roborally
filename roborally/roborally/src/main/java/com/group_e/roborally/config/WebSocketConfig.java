package com.group_e.roborally.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        //registerStompEndpoints: Registers the /ws endpoint for WebSocket connections.
        // Clients connect here. setAllowedOriginPatterns("*") allows any origin (for development).
        registry.addEndpoint("/ws").setAllowedOriginPatterns("*"); // wss://host/ws
        // .withSockJS(); // optional fallback
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");   // server -> client
        registry.setApplicationDestinationPrefixes("/app"); // client -> server (if you need it later)
    }
}