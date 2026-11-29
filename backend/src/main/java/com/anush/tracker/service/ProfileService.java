package com.anush.tracker.service;

import com.anush.tracker.dto.Dto.ProfileDto;
import com.anush.tracker.entity.UserProfile;
import com.anush.tracker.repository.UserProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final UserProfileRepository repo;

    public ProfileService(UserProfileRepository repo) {
        this.repo = repo;
    }

    /** Returns the single profile row, creating it with defaults the first time. */
    @Transactional
    public UserProfile get() {
        return repo.findById(UserProfile.SINGLETON_ID).orElseGet(() -> repo.save(new UserProfile()));
    }

    public ProfileDto toDto(UserProfile p) {
        return new ProfileDto(p.getName(), p.getWeightKg(), p.getHeightCm(), p.getAge(), p.getSex(),
                p.getStepGoal(), p.getStepStretchGoal(), p.getWaterGoalMl(), p.getCalorieGoal(),
                p.getActiveKcalGoal(), p.getStudyGoalMin(), p.getMonthlyBudget(), p.bmr());
    }

    @Transactional
    public ProfileDto update(ProfileDto d) {
        if (d.stepStretchGoal() < d.stepGoal()) {
            throw new IllegalArgumentException("Stretch step goal must be at least the step goal");
        }
        UserProfile p = get();
        p.setName(d.name().trim());
        p.setWeightKg(d.weightKg());
        p.setHeightCm(d.heightCm());
        p.setAge(d.age());
        p.setSex(d.sex());
        p.setStepGoal(d.stepGoal());
        p.setStepStretchGoal(d.stepStretchGoal());
        p.setWaterGoalMl(d.waterGoalMl());
        p.setCalorieGoal(d.calorieGoal());
        p.setActiveKcalGoal(d.activeKcalGoal());
        p.setStudyGoalMin(d.studyGoalMin());
        p.setMonthlyBudget(d.monthlyBudget());
        return toDto(repo.save(p));
    }
}
