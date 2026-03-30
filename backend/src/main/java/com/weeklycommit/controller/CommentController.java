package com.weeklycommit.controller;

import com.weeklycommit.dto.request.CreateCommentRequest;
import com.weeklycommit.entity.PlanComment;
import com.weeklycommit.security.UserPrincipal;
import com.weeklycommit.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlanComment addComment(
            @Valid @RequestBody CreateCommentRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return commentService.addComment(request, principal.id(), principal.role());
    }

    @GetMapping
    public List<PlanComment> getPlanComments(@RequestParam("planId") UUID planId) {
        return commentService.getPlanComments(planId);
    }

    @DeleteMapping("/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(
            @PathVariable UUID commentId,
            @AuthenticationPrincipal UserPrincipal principal) {
        commentService.deleteComment(commentId, principal.id());
    }
}
