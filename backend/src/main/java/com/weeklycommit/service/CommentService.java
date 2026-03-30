package com.weeklycommit.service;

import com.weeklycommit.dto.request.CreateCommentRequest;
import com.weeklycommit.entity.PlanComment;
import com.weeklycommit.entity.WeeklyPlan;
import com.weeklycommit.exception.ForbiddenException;
import com.weeklycommit.exception.ResourceNotFoundException;
import com.weeklycommit.repository.PlanCommentRepository;
import com.weeklycommit.repository.WeeklyPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final PlanCommentRepository planCommentRepository;
    private final WeeklyPlanRepository weeklyPlanRepository;

    @Transactional
    public PlanComment addComment(CreateCommentRequest request, UUID authorId, String authorRole) {
        WeeklyPlan plan = weeklyPlanRepository.findById(request.weeklyPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));

        // Plan owner, manager, or admin can comment
        boolean isOwner = plan.getUserId().equals(authorId);
        boolean isManagerOrAdmin = "manager".equals(authorRole) || "admin".equals(authorRole);
        if (!isOwner && !isManagerOrAdmin) {
            throw new ForbiddenException();
        }

        PlanComment comment = new PlanComment();
        comment.setWeeklyPlanId(request.weeklyPlanId());
        comment.setAuthorId(authorId);
        comment.setContent(request.content());
        return planCommentRepository.save(comment);
    }

    @Transactional(readOnly = true)
    public List<PlanComment> getPlanComments(UUID weeklyPlanId) {
        return planCommentRepository.findByWeeklyPlanIdWithAuthor(weeklyPlanId);
    }

    @Transactional
    public void deleteComment(UUID commentId, UUID userId) {
        PlanComment comment = planCommentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));

        if (!comment.getAuthorId().equals(userId)) {
            throw new ForbiddenException();
        }

        planCommentRepository.delete(comment);
    }
}
