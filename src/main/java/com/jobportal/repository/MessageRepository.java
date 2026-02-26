package com.jobportal.repository;

import com.jobportal.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    
    List<Message> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);
    
    List<Message> findBySenderIdOrderByCreatedAtDesc(Long senderId);
    
    List<Message> findByReceiverIdAndIsReadFalse(Long receiverId);
}
