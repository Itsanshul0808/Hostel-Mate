package com.hostelmate.repository;

import com.hostelmate.entity.Hostel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface HostelRepository extends JpaRepository<Hostel, Long> {

    List<Hostel> findByCityIgnoreCase(String city);

    List<Hostel> findByAvailableRoomsGreaterThan(int count);

    @Query("SELECT h FROM Hostel h WHERE " +
           "(:city IS NULL OR LOWER(h.city) LIKE LOWER(CONCAT('%', :city, '%'))) AND " +
           "(:minPrice IS NULL OR h.pricePerMonth >= :minPrice) AND " +
           "(:maxPrice IS NULL OR h.pricePerMonth <= :maxPrice) AND " +
           "(:available IS NULL OR (:available = TRUE AND h.availableRooms > 0))")
    List<Hostel> searchHostels(@Param("city") String city,
                               @Param("minPrice") BigDecimal minPrice,
                               @Param("maxPrice") BigDecimal maxPrice,
                               @Param("available") Boolean available);
}
