package com.hostelmate.service;

import com.hostelmate.repository.BookingRepository;
import com.hostelmate.repository.PaymentRepository;
import com.hostelmate.repository.RentalRepository;
import com.hostelmate.repository.SubscriptionRepository;
import com.hostelmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final RentalRepository rentalRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;

    public Map<String, Object> getAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", userRepository.count());
        analytics.put("totalBookings", bookingRepository.count());
        analytics.put("confirmedBookings", bookingRepository.countConfirmedBookings());
        analytics.put("activeRentals", rentalRepository.countActiveRentals());
        analytics.put("activeSubscriptions", subscriptionRepository.countByStatus(
                com.hostelmate.entity.Subscription.SubscriptionStatus.ACTIVE));
        analytics.put("totalPayments", paymentRepository.count());
        BigDecimal revenue = paymentRepository.calculateTotalRevenue();
        analytics.put("totalRevenue", revenue != null ? revenue : BigDecimal.ZERO);
        return analytics;
    }
}
