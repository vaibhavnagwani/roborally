package com.group_e.roborally.controller;

import com.group_e.roborally.controllers.GameController;
import com.group_e.roborally.services.GameService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.mockito.Mockito.when;

//@ExtendWith(MockitoExtension.class)
//public class GameControllerTest {
//    @Mock
//    private GameService gameService;
//
//    @InjectMocks
//    private GameController gameController;
//
//    @Test
//    void gameListTest() {
//        when(gameService.getAllGames()).thenReturn(gameService.getAllGames());
//    }
//}
