package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.Transaction;
import com.anush.tracker.entity.TxnType;
import com.anush.tracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    public static final List<String> DEFAULT_CATEGORIES = List.of(
            "Food", "Transport", "Shopping", "Bills", "Education", "Health", "Entertainment", "Other",
            "Salary", "Freelance", "Pocket money");

    private final TransactionRepository repo;
    private final ProfileService profiles;
    private final Clock clock;

    public TransactionService(TransactionRepository repo, ProfileService profiles, Clock clock) {
        this.repo = repo;
        this.profiles = profiles;
        this.clock = clock;
    }

    public List<TxnResponse> between(LocalDate from, LocalDate to) {
        return repo.findByTxnDateBetweenOrderByTxnDateDescCreatedAtDesc(from, to).stream().map(this::toDto).toList();
    }

    @Transactional
    public TxnResponse create(TxnRequest r) {
        Transaction t = new Transaction();
        apply(t, r);
        return toDto(repo.save(t));
    }

    @Transactional
    public TxnResponse update(Long id, TxnRequest r) {
        Transaction t = repo.findById(id).orElseThrow(() -> new NotFoundException("Transaction", id));
        apply(t, r);
        return toDto(t);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NotFoundException("Transaction", id);
        repo.deleteById(id);
    }

    public List<String> categories() {
        // Defaults first, then any custom ones you've typed before.
        LinkedHashSet<String> all = new LinkedHashSet<>(DEFAULT_CATEGORIES);
        all.addAll(repo.categories());
        return new ArrayList<>(all);
    }

    public MonthSummary month(YearMonth ym) {
        List<Transaction> txns = repo.findByTxnDateBetweenOrderByTxnDateDescCreatedAtDesc(ym.atDay(1), ym.atEndOfMonth());
        BigDecimal income = sum(txns, TxnType.INCOME);
        BigDecimal expense = sum(txns, TxnType.EXPENSE);

        Map<String, BigDecimal> byCat = txns.stream()
                .filter(t -> t.getType() == TxnType.EXPENSE)
                .collect(Collectors.groupingBy(Transaction::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)));
        List<CategoryTotal> cats = byCat.entrySet().stream()
                .map(e -> new CategoryTotal(e.getKey(), e.getValue()))
                .sorted(Comparator.comparing(CategoryTotal::total).reversed())
                .toList();

        return new MonthSummary(ym.toString(), income, expense, income.subtract(expense),
                profiles.get().getMonthlyBudget(), cats, txns.stream().map(this::toDto).toList());
    }

    public BigDecimal spent(LocalDate from, LocalDate to) {
        return sum(repo.findByTxnDateBetweenOrderByTxnDateDescCreatedAtDesc(from, to), TxnType.EXPENSE);
    }

    static BigDecimal sum(List<Transaction> txns, TxnType type) {
        return txns.stream().filter(t -> t.getType() == type).map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void apply(Transaction t, TxnRequest r) {
        t.setType(r.type());
        t.setAmount(r.amount());
        t.setCategory(r.category().trim());
        t.setNote(r.note() == null || r.note().isBlank() ? null : r.note().trim());
        t.setTxnDate(r.date() != null ? r.date() : LocalDate.now(clock));
    }

    TxnResponse toDto(Transaction t) {
        return new TxnResponse(t.getId(), t.getType(), t.getAmount(), t.getCategory(), t.getNote(), t.getTxnDate());
    }
}
