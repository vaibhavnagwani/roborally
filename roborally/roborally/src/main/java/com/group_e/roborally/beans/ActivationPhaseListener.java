package com.group_e.roborally.beans;

import com.group_e.roborally.dtos.responses.ActivationEvent;
import com.group_e.roborally.services.RoundService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class ActivationPhaseListener {
    @Autowired
    RoundService roundService;

    public ActivationPhaseListener(RoundService roundService) {
        this.roundService = roundService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onActivation(ActivationEvent e) {
        roundService.startActivationPhase(e.gameId(), e.players());
    }
}
