package com.medivault.app.security;

import com.medivault.app.model.Account;
import com.medivault.app.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final AccountRepository accountRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Account account = accountRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Account not found with email: " + email));

        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new UsernameNotFoundException("Account is not active");
        }

        return new User(
                account.getEmail(),
                account.getPasswordHash(),
                Collections.emptyList() // Roles/Authorities can be added here later if needed
        );
    }
}
