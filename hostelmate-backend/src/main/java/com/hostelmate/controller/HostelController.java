package com.hostelmate.controller;

import com.hostelmate.dto.ApiResponse;
import com.hostelmate.dto.BookingRequest;
import com.hostelmate.entity.Booking;
import com.hostelmate.entity.Hostel;
import com.hostelmate.entity.Room;
import com.hostelmate.service.HostelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/hostels")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class HostelController {

    private final HostelService hostelService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Hostel>>> getAllHostels() {
        return ResponseEntity.ok(ApiResponse.success("Hostels fetched", hostelService.getAllHostels()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Hostel>> getHostel(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Hostel fetched", hostelService.getHostelById(id)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<Hostel>>> searchHostels(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean available) {
        return ResponseEntity.ok(ApiResponse.success("Search results",
                hostelService.searchHostels(city, minPrice, maxPrice, available)));
    }

    @GetMapping("/{id}/rooms")
    public ResponseEntity<ApiResponse<List<Room>>> getRooms(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Rooms fetched", hostelService.getRoomsByHostel(id)));
    }

    @GetMapping("/{id}/rooms/available")
    public ResponseEntity<ApiResponse<List<Room>>> getAvailableRooms(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Available rooms", hostelService.getAvailableRooms(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Hostel>> createHostel(@RequestBody Hostel hostel) {
        return ResponseEntity.ok(ApiResponse.success("Hostel created", hostelService.createHostel(hostel)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Hostel>> updateHostel(@PathVariable Long id, @RequestBody Hostel hostel) {
        return ResponseEntity.ok(ApiResponse.success("Hostel updated", hostelService.updateHostel(id, hostel)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteHostel(@PathVariable Long id) {
        hostelService.deleteHostel(id);
        return ResponseEntity.ok(ApiResponse.success("Hostel deleted", null));
    }

    @PostMapping("/book")
    public ResponseEntity<ApiResponse<Booking>> bookRoom(
            @Valid @RequestBody BookingRequest request,
            @RequestParam(required = false) Long paymentId) {
        return ResponseEntity.ok(ApiResponse.success("Room booked", hostelService.bookRoom(request, paymentId)));
    }

    @GetMapping("/bookings/user/{userId}")
    public ResponseEntity<ApiResponse<List<Booking>>> getUserBookings(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Bookings fetched", hostelService.getBookingsByUser(userId)));
    }

    @PutMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<ApiResponse<Booking>> cancelBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled", hostelService.cancelBooking(bookingId)));
    }
}
