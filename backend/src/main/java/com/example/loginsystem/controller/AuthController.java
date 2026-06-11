package com.example.loginsystem.controller;

import com.example.loginsystem.model.User;
import com.example.loginsystem.payload.request.LoginRequest;
import com.example.loginsystem.payload.response.JwtResponse;
import com.example.loginsystem.repository.UserRepository;
import com.example.loginsystem.security.jwt.JwtUtils;
import com.example.loginsystem.service.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.example.loginsystem.service.AuditLogService;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    AuditLogService auditLogService;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

            return ResponseEntity.ok(new JwtResponse(jwt,
                    userDetails.getId(),
                    userDetails.getUsername(),
                    userDetails.getEmail(),
                    userDetails.getRole()));
        } catch (org.springframework.security.core.AuthenticationException e) {
            auditLogService.log("LOGIN_FAILED", loginRequest.getUsername(), e.getMessage(), request.getRemoteAddr());
            return ResponseEntity.status(org.springframework.http.HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Error: Unauthorized", "error", e.getMessage()));
        } catch (Exception e) {
            auditLogService.log("LOGIN_ERROR", loginRequest.getUsername(), e.getMessage(), request.getRemoteAddr());
            return ResponseEntity.status(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of("message", "Error: Internal Server Error", "error", e.getMessage()));
        }
    }

    @PostMapping("/login-success-hook")
    public void logLoginSuccess(@RequestParam String username, HttpServletRequest request) {
        auditLogService.log("LOGIN_SUCCESS", username, "User logged in successfully", request.getRemoteAddr());
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User signUpRequest, HttpServletRequest request) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            return ResponseEntity
                    .badRequest()
                    .body("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body("Error: Email is already in use!");
        }

        // Create new user's account
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));

        // Use default role if not provided or set to a specific one
        if (signUpRequest.getRole() != null) {
            user.setRole(signUpRequest.getRole());
        } else {
            user.setRole("ROLE_USER");
        }

        userRepository.save(user);

        auditLogService.log("USER_REGISTERED", user.getUsername(), "New user account created", request.getRemoteAddr());

        return ResponseEntity.ok("User registered successfully!");
    }
}
