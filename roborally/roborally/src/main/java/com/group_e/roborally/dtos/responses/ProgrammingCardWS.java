package com.group_e.roborally.dtos.responses;

import lombok.Data;
import java.util.List;

@Data
public class ProgrammingCardWS {
    private String playerId;
    private List<SlotDTO> registerSlots;

    @Data
    public static class SlotDTO {
        private Integer register;
        private String cardId;
    }
}
