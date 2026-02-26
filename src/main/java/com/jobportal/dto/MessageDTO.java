package com.jobportal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MessageDTO {

    private Long id;

    @NotNull(message = "Receiver ID is required")
    private Long receiverId;

    private Long senderId;
    private String senderName;
    private String receiverName;

    private String subject;

    @NotBlank(message = "Message content is required")
    private String content;

    private Boolean isRead;
    private LocalDateTime createdAt;
}
