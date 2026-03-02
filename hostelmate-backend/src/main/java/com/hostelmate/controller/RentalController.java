package com.hostelmate.controller;

import com.hostelmate.dto.ApiResponse;
import com.hostelmate.dto.RentalRequest;
import com.hostelmate.entity.Rental;
import com.hostelmate.entity.RentalItem;
import com.hostelmate.service.RentalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rentals")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RentalController {

    private final RentalService rentalService;

    @GetMapping("/items")
    public ResponseEntity<ApiResponse<List<RentalItem>>> getAllItems() {
        return ResponseEntity.ok(ApiResponse.success("Items fetched", rentalService.getAllItems()));
    }

    @GetMapping("/items/available")
    public ResponseEntity<ApiResponse<List<RentalItem>>> getAvailableItems() {
        return ResponseEntity.ok(ApiResponse.success("Available items", rentalService.getAvailableItems()));
    }

    @GetMapping("/items/{id}")
    public ResponseEntity<ApiResponse<RentalItem>> getItem(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Item fetched", rentalService.getItemById(id)));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<RentalItem>> createItem(@RequestBody RentalItem item) {
        return ResponseEntity.ok(ApiResponse.success("Item created", rentalService.createItem(item)));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<ApiResponse<RentalItem>> updateItem(@PathVariable Long id, @RequestBody RentalItem item) {
        return ResponseEntity.ok(ApiResponse.success("Item updated", rentalService.updateItem(id, item)));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteItem(@PathVariable Long id) {
        rentalService.deleteItem(id);
        return ResponseEntity.ok(ApiResponse.success("Item deleted", null));
    }

    @PostMapping("/calculate-cost/{itemId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> calculateCost(
            @PathVariable Long itemId,
            @Valid @RequestBody RentalRequest request) {
        BigDecimal cost = rentalService.calculateRentalCost(itemId, request);
        return ResponseEntity.ok(ApiResponse.success("Cost calculated",
                Map.of("totalCost", cost, "itemId", itemId)));
    }

    @PostMapping("/confirm")
    public ResponseEntity<ApiResponse<Rental>> confirmRental(
            @Valid @RequestBody RentalRequest request,
            @RequestParam(required = false) Long paymentId) {
        return ResponseEntity.ok(ApiResponse.success("Rental confirmed", rentalService.confirmRental(request, paymentId)));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<Rental>>> getUserRentals(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Rentals fetched", rentalService.getRentalsByUser(userId)));
    }

    @PutMapping("/{rentalId}/return")
    public ResponseEntity<ApiResponse<Rental>> returnItem(@PathVariable Long rentalId) {
        return ResponseEntity.ok(ApiResponse.success("Item returned", rentalService.returnItem(rentalId)));
    }
}
