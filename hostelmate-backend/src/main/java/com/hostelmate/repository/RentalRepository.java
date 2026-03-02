package com.hostelmate.repository;

import com.hostelmate.entity.Rental;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RentalRepository extends JpaRepository<Rental, Long> {
    List<Rental> findByUserId(Long userId);
    List<Rental> findByStatus(Rental.RentalStatus status);

    @Query("SELECT COUNT(r) FROM Rental r WHERE r.status IN ('PENDING', 'ACTIVE')")
    long countActiveRentals();
}
