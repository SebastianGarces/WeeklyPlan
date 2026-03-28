package com.weeklycommit.exception;

import com.weeklycommit.dto.response.ErrorResponse;
import com.weeklycommit.service.AuthService;
import jakarta.persistence.OptimisticLockException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.orm.ObjectOptimisticLockingFailureException;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

    private GlobalExceptionHandler handler;

    @BeforeEach
    void setUp() {
        handler = new GlobalExceptionHandler();
    }

    @Test
    void handleEmailExists_returnsErrorResponse() {
        var ex = new AuthService.EmailAlreadyExistsException("test@example.com");

        ErrorResponse response = handler.handleEmailExists(ex);

        assertThat(response.error()).contains("test@example.com");
    }

    @Test
    void handleInvalidCredentials_returnsErrorResponse() {
        var ex = new AuthService.InvalidCredentialsException();

        ErrorResponse response = handler.handleInvalidCredentials(ex);

        assertThat(response.error()).isNotNull();
        assertThat(response.error()).contains("Invalid");
    }

    @Test
    void handleNotFound_returnsErrorResponse() {
        var ex = new ResourceNotFoundException("Plan not found");

        ErrorResponse response = handler.handleNotFound(ex);

        assertThat(response.error()).isEqualTo("Plan not found");
    }

    @Test
    void handleForbidden_returnsErrorResponse() {
        var ex = new ForbiddenException();

        ErrorResponse response = handler.handleForbidden(ex);

        assertThat(response.error()).isEqualTo("Forbidden");
    }

    @Test
    void handleBadRequest_returnsErrorResponse() {
        var ex = new BadRequestException("Plan must be in DRAFT state");

        ErrorResponse response = handler.handleBadRequest(ex);

        assertThat(response.error()).isEqualTo("Plan must be in DRAFT state");
    }

    @Test
    void handleOptimisticLockingFailure_returnsConflictResponse() {
        var ex = new ObjectOptimisticLockingFailureException("WeeklyPlan", "some-id");

        ErrorResponse response = handler.handleOptimisticLock(ex);

        assertThat(response.error()).isEqualTo("Resource was modified by another request. Please refresh and try again.");
    }

    @Test
    void handleOptimisticLockException_returnsConflictResponse() {
        var ex = new OptimisticLockException("version conflict");

        ErrorResponse response = handler.handleJpaOptimisticLock(ex);

        assertThat(response.error()).isEqualTo("Resource was modified by another request. Please refresh and try again.");
    }
}
