package com.hostelmate.service;

import com.hostelmate.dto.RentalRequest;
import com.hostelmate.entity.Payment;
import com.hostelmate.entity.Rental;
import com.hostelmate.entity.RentalItem;
import com.hostelmate.entity.User;
import com.hostelmate.repository.PaymentRepository;
import com.hostelmate.repository.RentalItemRepository;
import com.hostelmate.repository.RentalRepository;
import com.hostelmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RentalService {

    private final RentalItemRepository rentalItemRepository;
    private final RentalRepository rentalRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;

    public List<RentalItem> getAllItems() {
        return rentalItemRepository.findAll();
    }

    public List<RentalItem> getAvailableItems() {
        return rentalItemRepository.findByAvailableStockGreaterThan(0);
    }

    public RentalItem getItemById(Long id) {
        return rentalItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rental item not found with id: " + id));
    }

    @Transactional
    public RentalItem createItem(RentalItem item) {
        return rentalItemRepository.save(item);
    }

    @Transactional
    public RentalItem updateItem(Long id, RentalItem updated) {
        RentalItem item = getItemById(id);
        item.setItemName(updated.getItemName());
        item.setCategory(updated.getCategory());
        item.setDescription(updated.getDescription());
        item.setPricePerDay(updated.getPricePerDay());
        item.setTotalStock(updated.getTotalStock());
        item.setAvailableStock(updated.getAvailableStock());
        return rentalItemRepository.save(item);
    }

    @Transactional
    public void deleteItem(Long id) {
        rentalItemRepository.deleteById(id);
    }

    public BigDecimal calculateRentalCost(Long itemId, RentalRequest request) {
        RentalItem item = getItemById(itemId);
        long days = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate());
        if (days <= 0) days = 1;
        return item.getPricePerDay().multiply(BigDecimal.valueOf(days));
    }

    @Transactional
    public Rental confirmRental(RentalRequest request, Long paymentId) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        RentalItem item = getItemById(request.getRentalItemId());

        if (item.getAvailableStock() <= 0) {
            throw new RuntimeException("Item is out of stock");
        }

        long days = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate());
        if (days <= 0) days = 1;
        BigDecimal totalCost = item.getPricePerDay().multiply(BigDecimal.valueOf(days));

        Payment payment = null;
        if (paymentId != null) {
            payment = paymentRepository.findById(paymentId).orElse(null);
        }

        Rental rental = Rental.builder()
                .user(user)
                .rentalItem(item)
                .payment(payment)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .totalCost(totalCost)
                .status(payment != null && payment.getStatus() == Payment.PaymentStatus.SUCCESS
                        ? Rental.RentalStatus.ACTIVE
                        : Rental.RentalStatus.PENDING)
                .build();

        item.setAvailableStock(item.getAvailableStock() - 1);
        rentalItemRepository.save(item);

        return rentalRepository.save(rental);
    }

    public List<Rental> getRentalsByUser(Long userId) {
        return rentalRepository.findByUserId(userId);
    }

    @Transactional
    public Rental returnItem(Long rentalId) {
        Rental rental = rentalRepository.findById(rentalId)
                .orElseThrow(() -> new RuntimeException("Rental not found"));
        rental.setStatus(Rental.RentalStatus.RETURNED);
        RentalItem item = rental.getRentalItem();
        item.setAvailableStock(item.getAvailableStock() + 1);
        rentalItemRepository.save(item);
        return rentalRepository.save(rental);
    }
}
