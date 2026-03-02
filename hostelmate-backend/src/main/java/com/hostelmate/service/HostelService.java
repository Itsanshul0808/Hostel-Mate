package com.hostelmate.service;

import com.hostelmate.entity.Booking;
import com.hostelmate.entity.Hostel;
import com.hostelmate.entity.Payment;
import com.hostelmate.entity.Room;
import com.hostelmate.entity.User;
import com.hostelmate.dto.BookingRequest;
import com.hostelmate.repository.BookingRepository;
import com.hostelmate.repository.HostelRepository;
import com.hostelmate.repository.PaymentRepository;
import com.hostelmate.repository.RoomRepository;
import com.hostelmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HostelService {

    private final HostelRepository hostelRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;

    public List<Hostel> getAllHostels() {
        return hostelRepository.findAll();
    }

    public Hostel getHostelById(Long id) {
        return hostelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hostel not found with id: " + id));
    }

    public List<Hostel> searchHostels(String city, BigDecimal minPrice, BigDecimal maxPrice, Boolean available) {
        return hostelRepository.searchHostels(city, minPrice, maxPrice, available);
    }

    public List<Room> getRoomsByHostel(Long hostelId) {
        return roomRepository.findByHostelId(hostelId);
    }

    public List<Room> getAvailableRooms(Long hostelId) {
        return roomRepository.findByHostelIdAndIsAvailableTrue(hostelId);
    }

    @Transactional
    public Hostel createHostel(Hostel hostel) {
        return hostelRepository.save(hostel);
    }

    @Transactional
    public Hostel updateHostel(Long id, Hostel updatedHostel) {
        Hostel hostel = getHostelById(id);
        hostel.setName(updatedHostel.getName());
        hostel.setAddress(updatedHostel.getAddress());
        hostel.setCity(updatedHostel.getCity());
        hostel.setDescription(updatedHostel.getDescription());
        hostel.setAmenities(updatedHostel.getAmenities());
        hostel.setPricePerMonth(updatedHostel.getPricePerMonth());
        hostel.setTotalRooms(updatedHostel.getTotalRooms());
        hostel.setAvailableRooms(updatedHostel.getAvailableRooms());
        hostel.setGenderType(updatedHostel.getGenderType());
        return hostelRepository.save(hostel);
    }

    @Transactional
    public void deleteHostel(Long id) {
        hostelRepository.deleteById(id);
    }

    @Transactional
    public Booking bookRoom(BookingRequest request, Long paymentId) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (!room.getIsAvailable()) {
            throw new RuntimeException("Room is not available for booking");
        }

        boolean alreadyBooked = bookingRepository.existsByRoomIdAndStatusIn(
                room.getId(), List.of(Booking.BookingStatus.CONFIRMED, Booking.BookingStatus.PENDING));
        if (alreadyBooked) {
            throw new RuntimeException("Room is already booked");
        }

        Payment payment = null;
        if (paymentId != null) {
            payment = paymentRepository.findById(paymentId).orElse(null);
        }

        Booking booking = Booking.builder()
                .user(user)
                .room(room)
                .payment(payment)
                .checkIn(request.getCheckIn())
                .checkOut(request.getCheckOut())
                .totalAmount(room.getPrice())
                .status(payment != null && payment.getStatus() == Payment.PaymentStatus.SUCCESS
                        ? Booking.BookingStatus.CONFIRMED
                        : Booking.BookingStatus.PENDING)
                .build();

        room.setIsAvailable(false);
        roomRepository.save(room);

        // Update hostel available rooms count
        Hostel hostel = room.getHostel();
        if (hostel.getAvailableRooms() > 0) {
            hostel.setAvailableRooms(hostel.getAvailableRooms() - 1);
            hostelRepository.save(hostel);
        }

        return bookingRepository.save(booking);
    }

    public List<Booking> getBookingsByUser(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    @Transactional
    public Booking cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        Room room = booking.getRoom();
        room.setIsAvailable(true);
        roomRepository.save(room);
        Hostel hostel = room.getHostel();
        hostel.setAvailableRooms(hostel.getAvailableRooms() + 1);
        hostelRepository.save(hostel);
        return bookingRepository.save(booking);
    }
}
