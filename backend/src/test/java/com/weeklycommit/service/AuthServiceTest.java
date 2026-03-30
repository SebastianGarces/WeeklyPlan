package com.weeklycommit.service;

import com.weeklycommit.dto.request.LoginRequest;
import com.weeklycommit.dto.request.RegisterRequest;
import com.weeklycommit.dto.response.AuthResponse;
import com.weeklycommit.entity.User;
import com.weeklycommit.entity.enums.UserRole;
import com.weeklycommit.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AuthServiceTest {

    @Autowired private AuthService authService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void register_createsUserWithMemberRole() {
        var request = new RegisterRequest("John Doe", "john@example.com", "password123");

        AuthResponse response = authService.register(request);

        User saved = userRepository.findByEmail("john@example.com").orElseThrow();
        assertThat(saved.getRole()).isEqualTo(UserRole.member);
        assertThat(saved.getName()).isEqualTo("John Doe");
    }

    @Test
    void register_hashesPassword() {
        var request = new RegisterRequest("Jane Doe", "jane@example.com", "mypassword");

        authService.register(request);

        User saved = userRepository.findByEmail("jane@example.com").orElseThrow();
        assertThat(saved.getPasswordHash()).isNotEqualTo("mypassword");
        assertThat(passwordEncoder.matches("mypassword", saved.getPasswordHash())).isTrue();
    }

    @Test
    void register_returnsTokenAndUserInfo() {
        var request = new RegisterRequest("Alice", "alice@example.com", "pass123");

        AuthResponse response = authService.register(request);

        assertThat(response.token()).isNotNull().isNotEmpty();
        assertThat(response.user().email()).isEqualTo("alice@example.com");
        assertThat(response.user().name()).isEqualTo("Alice");
        assertThat(response.user().role()).isEqualTo("member");
        assertThat(response.user().id()).isNotNull();
    }

    @Test
    void register_throwsForDuplicateEmail() {
        var request = new RegisterRequest("Bob", "bob@example.com", "pass");
        authService.register(request);

        var duplicate = new RegisterRequest("Bob2", "bob@example.com", "pass2");

        assertThatThrownBy(() -> authService.register(duplicate))
                .isInstanceOf(AuthService.EmailAlreadyExistsException.class)
                .hasMessageContaining("bob@example.com");
    }

    @Test
    void login_returnsTokenForValidCredentials() {
        User user = new User();
        user.setEmail("login@example.com");
        user.setName("Login User");
        user.setPasswordHash(passwordEncoder.encode("correctpass"));
        user.setRole(UserRole.member);
        userRepository.save(user);

        var request = new LoginRequest("login@example.com", "correctpass");

        AuthResponse response = authService.login(request);

        assertThat(response.token()).isNotNull().isNotEmpty();
        assertThat(response.user().email()).isEqualTo("login@example.com");
    }

    @Test
    void login_throwsForWrongPassword() {
        User user = new User();
        user.setEmail("wrong@example.com");
        user.setName("Wrong");
        user.setPasswordHash(passwordEncoder.encode("correct"));
        user.setRole(UserRole.member);
        userRepository.save(user);

        var request = new LoginRequest("wrong@example.com", "incorrect");

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(AuthService.InvalidCredentialsException.class);
    }

    @Test
    void login_throwsForNonexistentEmail() {
        var request = new LoginRequest("nobody@example.com", "password");

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(AuthService.InvalidCredentialsException.class);
    }
}
