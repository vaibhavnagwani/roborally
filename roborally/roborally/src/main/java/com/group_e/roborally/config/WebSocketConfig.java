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
        // Clients connect here. Specific origins for security
        // So /ws = pipe entrance (WebSocket handshake)
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns(
                    "http://localhost:3000",
                    "http://127.0.0.1:3000",
                    "http://frontend:3000",
                    "http://se2-e.compute.dtu.dk",
                    "http://se2-e.compute.dtu.dk:8000"
                )
                .withSockJS();
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {

        //enableSimpleBroker() it to enable a simple memory-based message broker to carry the messages back to the client on destinations prefixed with /topic.
        /*When a client connects to /ws and SUBSCRIBEs to /topic/game/{id}, the broker records:
        destination -> {session1, session2, ...}.
        When you call:
        msg.convertAndSend("/topic/game/" + gameId, event);
        the broker looks up current subscribers for that exact destination and pushes the frame to them.*/
        registry.enableSimpleBroker("/topic");   // server -> client
        registry.setApplicationDestinationPrefixes("/app"); // client -> server
    }
}