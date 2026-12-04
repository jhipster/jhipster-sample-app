package io.github.jhipster.sample.security;

import static io.github.jhipster.sample.security.SecurityUtils.CREDENTIALS_CLAIM;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import io.github.jhipster.sample.security.DomainUserDetailsService.UserWithId;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;

class JwtCredentialsValidatorTest {

    private static final String LOGIN = "user";

    private final UserDetailsService userDetailsService = mock(UserDetailsService.class);

    private final JwtCredentialsValidator validator = new JwtCredentialsValidator(userDetailsService);

    @Test
    void readsTheUserOnceForSeveralRequests() {
        UserWithId user = user("password");
        when(userDetailsService.loadUserByUsername(LOGIN)).thenReturn(user);
        Jwt jwt = jwt(user.getCredentialsStamp());

        assertThat(validate(jwt)).isSameAs(jwt);
        assertThat(validate(jwt)).isSameAs(jwt);

        verify(userDetailsService, times(1)).loadUserByUsername(LOGIN);
    }

    @Test
    void readsTheUserAgainOnceEvicted() {
        UserWithId user = user("password");
        UserWithId changedUser = user("changed");
        when(userDetailsService.loadUserByUsername(LOGIN)).thenReturn(user, changedUser);
        Jwt jwt = jwt(user.getCredentialsStamp());
        validate(jwt);

        validator.evict(LOGIN);

        assertThatExceptionOfType(BadJwtException.class).isThrownBy(() -> validate(jwt));
        assertThat(validate(jwt(changedUser.getCredentialsStamp()))).isNotNull();
    }

    @Test
    void rejectsATokenWithoutStamp() {
        UserWithId user = user("password");
        when(userDetailsService.loadUserByUsername(LOGIN)).thenReturn(user);

        Jwt jwt = jwt(null);

        assertThatExceptionOfType(BadJwtException.class).isThrownBy(() -> validate(jwt));
    }

    @Test
    void rejectsTheTokenOfAUserThatCannotLogIn() {
        UserWithId user = user("password");
        when(userDetailsService.loadUserByUsername(LOGIN)).thenThrow(new UsernameNotFoundException(LOGIN));

        Jwt jwt = jwt(user.getCredentialsStamp());

        assertThatExceptionOfType(BadJwtException.class).isThrownBy(() -> validate(jwt));
    }

    private Jwt validate(Jwt jwt) {
        return validator.validate(jwt);
    }

    private static UserWithId user(String password) {
        return new UserWithId(LOGIN, password, List.of(new SimpleGrantedAuthority(AuthoritiesConstants.USER)), null);
    }

    private static Jwt jwt(String credentialsStamp) {
        Jwt.Builder builder = Jwt.withTokenValue("token").header("alg", "HS512").subject(LOGIN);
        if (credentialsStamp != null) {
            builder.claim(CREDENTIALS_CLAIM, credentialsStamp);
        }
        return builder.build();
    }
}
