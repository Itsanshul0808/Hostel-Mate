package com.hostelmate.controller;

import com.hostelmate.dto.ApiResponse;
import com.hostelmate.dto.SubscriptionRequest;
import com.hostelmate.entity.MessPlan;
import com.hostelmate.entity.Subscription;
import com.hostelmate.service.MessService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mess")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MessController {

    private final MessService messService;

    @GetMapping("/plans")
    public ResponseEntity<ApiResponse<List<MessPlan>>> getAllPlans() {
        return ResponseEntity.ok(ApiResponse.success("Plans fetched", messService.getAllActivePlans()));
    }

    @GetMapping("/plans/{id}")
    public ResponseEntity<ApiResponse<MessPlan>> getPlan(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Plan fetched", messService.getPlanById(id)));
    }

    @PostMapping("/plans")
    public ResponseEntity<ApiResponse<MessPlan>> createPlan(@RequestBody MessPlan plan) {
        return ResponseEntity.ok(ApiResponse.success("Plan created", messService.createPlan(plan)));
    }

    @PutMapping("/plans/{id}")
    public ResponseEntity<ApiResponse<MessPlan>> updatePlan(@PathVariable Long id, @RequestBody MessPlan plan) {
        return ResponseEntity.ok(ApiResponse.success("Plan updated", messService.updatePlan(id, plan)));
    }

    @DeleteMapping("/plans/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePlan(@PathVariable Long id) {
        messService.deletePlan(id);
        return ResponseEntity.ok(ApiResponse.success("Plan deleted", null));
    }

    @PostMapping("/subscribe")
    public ResponseEntity<ApiResponse<Subscription>> subscribe(
            @Valid @RequestBody SubscriptionRequest request,
            @RequestParam(required = false) Long paymentId) {
        return ResponseEntity.ok(ApiResponse.success("Subscribed successfully", messService.subscribe(request, paymentId)));
    }

    @GetMapping("/subscriptions/user/{userId}")
    public ResponseEntity<ApiResponse<List<Subscription>>> getUserSubscriptions(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Subscriptions fetched", messService.getUserSubscriptions(userId)));
    }
}
