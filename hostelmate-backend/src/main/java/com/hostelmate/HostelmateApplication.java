package com.hostelmate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class HostelmateApplication {
    public static void main(String[] args) {
        SpringApplication.run(HostelmateApplication.class, args);
        System.out.println("============================================");
        System.out.println("  HOSTELMATE Backend Started Successfully!  ");
        System.out.println("  API Base: http://localhost:8080/api        ");
        System.out.println("============================================");
    }
}
