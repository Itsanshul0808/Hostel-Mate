package com.hostelmate.repository;

import com.hostelmate.entity.MessPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MessPlanRepository extends JpaRepository<MessPlan, Long> {
    List<MessPlan> findByIsActiveTrue();
}
