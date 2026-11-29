package com.anush.tracker.repository;

import com.anush.tracker.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByTxnDateBetweenOrderByTxnDateDescCreatedAtDesc(LocalDate from, LocalDate to);

    @Query("select distinct t.category from Transaction t order by t.category")
    List<String> categories();
}
