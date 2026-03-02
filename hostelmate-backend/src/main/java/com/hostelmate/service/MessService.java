package com.hostelmate.service;

import com.hostelmate.dto.SubscriptionRequest;
import com.hostelmate.entity.MessPlan;
import com.hostelmate.entity.Payment;
import com.hostelmate.entity.Subscription;
import com.hostelmate.entity.User;
import com.hostelmate.repository.MessPlanRepository;
import com.hostelmate.repository.PaymentRepository;
import com.hostelmate.repository.SubscriptionRepository;
import com.hostelmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MessService {

    private final MessPlanRepository messPlanRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;

    public List<MessPlan> getAllActivePlans() {
        return messPlanRepository.findByIsActiveTrue();
    }

    public MessPlan getPlanById(Long id) {
        return messPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Mess plan not found with id: " + id));
    }

    @Transactional
    public MessPlan createPlan(MessPlan plan) {
        return messPlanRepository.save(plan);
    }

    @Transactional
    public MessPlan updatePlan(Long id, MessPlan updated) {
        MessPlan plan = getPlanById(id);
        plan.setPlanName(updated.getPlanName());
        plan.setPlanType(updated.getPlanType());
        plan.setPricePerMonth(updated.getPricePerMonth());
        plan.setMealsPerDay(updated.getMealsPerDay());
        plan.setMenuDescription(updated.getMenuDescription());
        plan.setIsActive(updated.getIsActive());
        return messPlanRepository.save(plan);
    }

    @Transactional
    public void deletePlan(Long id) {
        messPlanRepository.deleteById(id);
    }

    @Transactional
    public Subscription subscribe(SubscriptionRequest request, Long paymentId) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        MessPlan plan = getPlanById(request.getMessPlanId());

        long months = ChronoUnit.MONTHS.between(request.getStartDate(), request.getEndDate());
        if (months <= 0) months = 1;
        BigDecimal totalAmount = plan.getPricePerMonth().multiply(BigDecimal.valueOf(months));

        Payment payment = null;
        if (paymentId != null) {
            payment = paymentRepository.findById(paymentId).orElse(null);
        }

        Subscription sub = Subscription.builder()
                .user(user)
                .messPlan(plan)
                .payment(payment)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .totalAmount(totalAmount)
                .status(Subscription.SubscriptionStatus.ACTIVE)
                .build();

        return subscriptionRepository.save(sub);
    }

    public List<Subscription> getUserSubscriptions(Long userId) {
        return subscriptionRepository.findByUserId(userId);
    }
}
