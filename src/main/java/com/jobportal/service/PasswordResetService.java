package com.jobportal.service;

import com.jobportal.model.PasswordResetCode;
import com.jobportal.model.User;
import com.jobportal.repository.PasswordResetCodeRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class PasswordResetService {
    private final PasswordResetCodeRepository codeRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void generateAndSendCode(String email) {
        if (!userRepository.existsByEmail(email)) {
            throw new RuntimeException("Пользователь с таким email не найден");
        }

        codeRepository.deleteByEmail(email);

        String code = String.format("%06d", new Random().nextInt(1000000));
        PasswordResetCode resetCode = new PasswordResetCode();
        resetCode.setEmail(email);
        resetCode.setCode(code);
        resetCode.setExpiryDate(LocalDateTime.now().plusMinutes(15));

        codeRepository.save(resetCode);
        emailService.sendResetCode(email, code);
    }

    public boolean verifyCode(String email, String code) {
        Optional<PasswordResetCode> resetCodeOpt = codeRepository.findByEmailAndCode(email, code);
        if (resetCodeOpt.isPresent()) {
            PasswordResetCode resetCode = resetCodeOpt.get();
            return resetCode.getExpiryDate().isAfter(LocalDateTime.now());
        }
        return false;
    }

    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        if (!verifyCode(email, code)) {
            throw new RuntimeException("Неверный или просроченный код");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Пользователь не найден"));

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        codeRepository.deleteByEmail(email);
    }
}
