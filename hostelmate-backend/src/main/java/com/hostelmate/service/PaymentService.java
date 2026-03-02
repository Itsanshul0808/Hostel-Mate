package com.hostelmate.service;

import com.hostelmate.dto.PaymentRequest;
import com.hostelmate.entity.Payment;
import com.hostelmate.entity.User;
import com.hostelmate.repository.PaymentRepository;
import com.hostelmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final Random random = new Random();

    @Transactional
    public Payment processPayment(PaymentRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Simulate payment: 85% success rate
        boolean isSuccess = random.nextInt(100) < 85;

        Payment payment = Payment.builder()
                .user(user)
                .amount(request.getAmount())
                .paymentMethod(request.getPaymentMethod())
                .description(request.getDescription())
                .status(isSuccess ? Payment.PaymentStatus.SUCCESS : Payment.PaymentStatus.FAILED)
                .transactionId(isSuccess ? "TXN-" + UUID.randomUUID().toString().toUpperCase().replace("-", "").substring(0, 12) : null)
                .build();

        return paymentRepository.save(payment);
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
    }

    public List<Payment> getPaymentsByUser(Long userId) {
        return paymentRepository.findByUserId(userId);
    }

    public BigDecimal getTotalRevenue() {
        return paymentRepository.calculateTotalRevenue();
    }
}
