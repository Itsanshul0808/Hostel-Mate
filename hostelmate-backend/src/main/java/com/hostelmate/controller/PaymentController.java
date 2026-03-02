package com.hostelmate.controller;

import com.hostelmate.dto.ApiResponse;
import com.hostelmate.dto.PaymentRequest;
import com.hostelmate.entity.Payment;
import com.hostelmate.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/process")
    public ResponseEntity<ApiResponse<Payment>> processPayment(@Valid @RequestBody PaymentRequest request) {
        Payment payment = paymentService.processPayment(request);
        String msg = payment.getStatus() == Payment.PaymentStatus.SUCCESS
                ? "Payment successful! Transaction ID: " + payment.getTransactionId()
                : "Payment failed. Please try again.";
        return ResponseEntity.ok(new ApiResponse<>(
                payment.getStatus() == Payment.PaymentStatus.SUCCESS, msg, payment));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Payment>> getPayment(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Payment fetched", paymentService.getPaymentById(id)));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Payment>>> getUserPayments(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Payments fetched", paymentService.getPaymentsByUser(userId)));
    }
}
