package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.*;
import com.anush.tracker.entity.WaterLog;
import com.anush.tracker.repository.WaterLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
public class WaterService {

    private final WaterLogRepository repo;
    private final ProfileService profiles;
    private final Clock clock;

    public WaterService(WaterLogRepository repo, ProfileService profiles, Clock clock) {
        this.repo = repo;
        this.profiles = profiles;
        this.clock = clock;
    }

    @Transactional
    public WaterDay add(WaterRequest r) {
        WaterLog w = new WaterLog();
        w.setMl(r.ml());
        LocalDate date = r.date() != null ? r.date() : LocalDate.now(clock);
        w.setLogDate(date);
        repo.save(w);
        return day(date);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NotFoundException("Water log", id);
        repo.deleteById(id);
    }

    public WaterDay day(LocalDate date) {
        List<WaterLog> logs = repo.findByLogDateOrderByLoggedAtAsc(date);
        int total = logs.stream().mapToInt(WaterLog::getMl).sum();
        return new WaterDay(date, total, profiles.get().getWaterGoalMl(),
                logs.stream().map(w -> new WaterResponse(w.getId(), w.getMl(), w.getLoggedAt())).toList());
    }
}
