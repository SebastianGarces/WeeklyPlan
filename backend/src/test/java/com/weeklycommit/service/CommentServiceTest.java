package com.weeklycommit.service;

import com.weeklycommit.dto.request.CreateCommentRequest;
import com.weeklycommit.entity.*;
import com.weeklycommit.entity.enums.*;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.repository.*;
import com.weeklycommit.test.TestDataFactory;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class CommentServiceTest {

    @Autowired private CommentService commentService;
    @Autowired private UserRepository userRepository;
    @Autowired private WeeklyPlanRepository weeklyPlanRepository;
    @Autowired private PlanCommentRepository planCommentRepository;
    @Autowired private EntityManager em;

    private User planOwner;
    private User managerUser;
    private WeeklyPlan plan;

    @BeforeEach
    void setUp() {
        planOwner = TestDataFactory.createMember();
        planOwner = userRepository.save(planOwner);

        managerUser = TestDataFactory.createManager();
        managerUser = userRepository.save(managerUser);

        plan = TestDataFactory.createDraftPlan(planOwner.getId());
        plan = weeklyPlanRepository.save(plan);
    }

    @Test
    void addComment_createsForPlanOwner() {
        var request = new CreateCommentRequest(plan.getId(), "My comment");

        PlanComment comment = commentService.addComment(request, planOwner.getId(), "member");

        assertThat(comment.getId()).isNotNull();
        assertThat(comment.getContent()).isEqualTo("My comment");
        assertThat(comment.getAuthorId()).isEqualTo(planOwner.getId());
        assertThat(comment.getWeeklyPlanId()).isEqualTo(plan.getId());
    }

    @Test
    void addComment_allowsManager() {
        var request = new CreateCommentRequest(plan.getId(), "Manager feedback");

        PlanComment comment = commentService.addComment(request, managerUser.getId(), "manager");

        assertThat(comment.getId()).isNotNull();
        assertThat(comment.getContent()).isEqualTo("Manager feedback");
    }

    @Test
    void addComment_rejectsUnauthorizedMember() {
        User otherMember = TestDataFactory.createMember();
        otherMember = userRepository.save(otherMember);

        var request = new CreateCommentRequest(plan.getId(), "Unauthorized comment");
        UUID otherId = otherMember.getId();

        assertThatThrownBy(() -> commentService.addComment(request, otherId, "member"))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void getPlanComments_returnsOrderedByCreatedAt() throws InterruptedException {
        PlanComment c1 = TestDataFactory.createComment(plan.getId(), planOwner.getId(), "First comment");
        planCommentRepository.save(c1);
        em.flush();

        // Small delay to ensure different timestamps
        Thread.sleep(10);

        PlanComment c2 = TestDataFactory.createComment(plan.getId(), planOwner.getId(), "Second comment");
        planCommentRepository.save(c2);
        em.flush();
        em.clear();

        List<PlanComment> comments = commentService.getPlanComments(plan.getId());

        assertThat(comments).hasSize(2);
        assertThat(comments.get(0).getContent()).isEqualTo("First comment");
        assertThat(comments.get(1).getContent()).isEqualTo("Second comment");
    }

    @Test
    void deleteComment_removesOwnComment() {
        var request = new CreateCommentRequest(plan.getId(), "To delete");
        PlanComment comment = commentService.addComment(request, planOwner.getId(), "member");

        commentService.deleteComment(comment.getId(), planOwner.getId());

        assertThat(planCommentRepository.findById(comment.getId())).isEmpty();
    }

    @Test
    void deleteComment_rejectsForeignUser() {
        var request = new CreateCommentRequest(plan.getId(), "My comment");
        PlanComment comment = commentService.addComment(request, planOwner.getId(), "member");

        UUID foreignId = managerUser.getId();
        UUID commentId = comment.getId();

        assertThatThrownBy(() -> commentService.deleteComment(commentId, foreignId))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void addComment_allowsAdmin() {
        User admin = TestDataFactory.createAdmin();
        admin = userRepository.save(admin);

        var request = new CreateCommentRequest(plan.getId(), "Admin comment");

        PlanComment comment = commentService.addComment(request, admin.getId(), "admin");

        assertThat(comment.getId()).isNotNull();
        assertThat(comment.getContent()).isEqualTo("Admin comment");
    }

    @Test
    void getPlanComments_returnsEmptyForNoPlanComments() {
        List<PlanComment> comments = commentService.getPlanComments(plan.getId());

        assertThat(comments).isEmpty();
    }

    @Test
    void getPlanComments_includesAuthorInfo() {
        PlanComment c = TestDataFactory.createComment(plan.getId(), planOwner.getId(), "Test");
        planCommentRepository.save(c);
        em.flush();
        em.clear();

        List<PlanComment> comments = commentService.getPlanComments(plan.getId());

        assertThat(comments).hasSize(1);
        assertThat(comments.get(0).getAuthor()).isNotNull();
        assertThat(comments.get(0).getAuthor().getName()).isEqualTo(planOwner.getName());
    }
}
