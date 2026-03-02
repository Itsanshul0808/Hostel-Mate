package com.hostelmate.repository;

import com.hostelmate.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByHostelId(Long hostelId);
    List<Room> findByHostelIdAndIsAvailableTrue(Long hostelId);
    long countByHostelIdAndIsAvailableTrue(Long hostelId);
}
