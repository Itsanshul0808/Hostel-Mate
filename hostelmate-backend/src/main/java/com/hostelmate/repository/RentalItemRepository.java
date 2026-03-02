package com.hostelmate.repository;

import com.hostelmate.entity.RentalItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RentalItemRepository extends JpaRepository<RentalItem, Long> {
    List<RentalItem> findByAvailableStockGreaterThan(int count);
    List<RentalItem> findByCategoryIgnoreCase(String category);
}
