package com.jobportal.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;

    @Async
    public void sendResetCode(String to, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("kurbankaisar2008@gmail.com");
        message.setTo(to);
        message.setSubject("Ваш код для восстановления пароля");
        message.setText(
                "Используйте этот код для восстановления пароля: " + code + "\nКод действителен в течение 15 минут.");
        mailSender.send(message);
    }
}
