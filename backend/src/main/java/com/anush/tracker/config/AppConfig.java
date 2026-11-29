package com.anush.tracker.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

@Configuration
public class AppConfig {

    /**
     * One Clock for the whole app, fixed to your time zone.
     * Every "today" in the services comes from LocalDate.now(clock), so a log at 11:30 PM IST
     * lands on the right day even though the server runs in UTC. It also makes the code testable
     * (a test can pass Clock.fixed(...)).
     */
    @Bean
    public Clock clock(@Value("${app.zone}") String zone) {
        return Clock.system(ZoneId.of(zone));
    }

    @Bean
    public FilterRegistrationBean<TokenAuthFilter> tokenAuthFilter(@Value("${app.token}") String token) {
        FilterRegistrationBean<TokenAuthFilter> reg = new FilterRegistrationBean<>(new TokenAuthFilter(token));
        reg.addUrlPatterns("/api/*");
        reg.setOrder(1);
        return reg;
    }
}
