package io.github.jhipster.sample.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.emptyString;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import io.github.jhipster.sample.IntegrationTest;
import io.github.jhipster.sample.domain.User;
import io.github.jhipster.sample.repository.UserRepository;
import io.github.jhipster.sample.security.AuthoritiesConstants;
import io.github.jhipster.sample.service.UserService;
import io.github.jhipster.sample.service.dto.AdminUserDTO;
import io.github.jhipster.sample.web.rest.vm.LoginVM;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

/**
 * Integration tests for the {@link AuthenticateController} REST controller.
 */
@AutoConfigureMockMvc
@IntegrationTest
class AuthenticateControllerIT {

    private static final int NO_CONTENT = 204;

    private static final int UNAUTHORIZED = 401;

    @Autowired
    private ObjectMapper om;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserService userService;

    @Autowired
    private MockMvc mockMvc;

    @Test
    @Transactional
    void testAuthorize() throws Exception {
        User user = new User();
        user.setLogin("user-jwt-controller");
        user.setEmail("user-jwt-controller@example.com");
        user.setActivated(true);
        user.setPassword(passwordEncoder.encode("test"));

        userRepository.saveAndFlush(user);

        LoginVM login = new LoginVM();
        login.setUsername("user-jwt-controller");
        login.setPassword("test");
        mockMvc
            .perform(post("/api/authenticate").contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(login)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id_token").isString())
            .andExpect(jsonPath("$.id_token").isNotEmpty())
            .andExpect(header().string("Authorization", not(nullValue())))
            .andExpect(header().string("Authorization", not(is(emptyString()))));
    }

    @Test
    @Transactional
    void testAuthorizeWithRememberMe() throws Exception {
        User user = new User();
        user.setLogin("user-jwt-controller-remember-me");
        user.setEmail("user-jwt-controller-remember-me@example.com");
        user.setActivated(true);
        user.setPassword(passwordEncoder.encode("test"));

        userRepository.saveAndFlush(user);

        LoginVM login = new LoginVM();
        login.setUsername("user-jwt-controller-remember-me");
        login.setPassword("test");
        login.setRememberMe(true);
        mockMvc
            .perform(post("/api/authenticate").contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(login)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id_token").isString())
            .andExpect(jsonPath("$.id_token").isNotEmpty())
            .andExpect(header().string("Authorization", not(nullValue())))
            .andExpect(header().string("Authorization", not(is(emptyString()))));
    }

    @Test
    void testAuthorizeFails() throws Exception {
        LoginVM login = new LoginVM();
        login.setUsername("wrong-user");
        login.setPassword("wrong password");
        mockMvc
            .perform(post("/api/authenticate").contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(login)))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.id_token").doesNotExist())
            .andExpect(header().doesNotExist("Authorization"));
    }

    @Test
    @Transactional
    void testTokenEndsWithAPasswordReset() throws Exception {
        User user = createUser("token-password-reset");
        String token = authenticate("token-password-reset");
        assertThat(authenticationStatus(token)).isEqualTo(NO_CONTENT);

        user.setResetKey("token-reset-key");
        user.setResetDate(Instant.now());
        userRepository.saveAndFlush(user);
        assertThat(userService.completePasswordReset("new password", "token-reset-key")).isNotNull();

        assertThat(authenticationStatus(token)).isEqualTo(UNAUTHORIZED);
    }

    @Test
    @Transactional
    void testTokenEndsWithADeactivation() throws Exception {
        User user = createUser("token-deactivation");
        String token = authenticate("token-deactivation");
        AdminUserDTO userDTO = new AdminUserDTO(user);

        userDTO.setFirstName("changed");
        userService.updateUser(userDTO);
        assertThat(authenticationStatus(token)).isEqualTo(NO_CONTENT);

        userDTO.setActivated(false);
        userService.updateUser(userDTO);
        assertThat(authenticationStatus(token)).isEqualTo(UNAUTHORIZED);
    }

    @Test
    @Transactional
    void testTokenEndsWithAChangeOfTheAuthorities() throws Exception {
        User user = createUser("token-authorities");
        String token = authenticate("token-authorities");
        assertThat(authenticationStatus(token)).isEqualTo(NO_CONTENT);

        AdminUserDTO userDTO = new AdminUserDTO(user);
        userDTO.setAuthorities(Set.of(AuthoritiesConstants.ADMIN));
        userService.updateUser(userDTO);

        assertThat(authenticationStatus(token)).isEqualTo(UNAUTHORIZED);
    }

    @Test
    @Transactional
    void testTokenEndsWithADeletion() throws Exception {
        createUser("token-deletion");
        String token = authenticate("token-deletion");
        assertThat(authenticationStatus(token)).isEqualTo(NO_CONTENT);

        userService.deleteUser("token-deletion");

        assertThat(authenticationStatus(token)).isEqualTo(UNAUTHORIZED);
    }

    private User createUser(String login) {
        User user = new User();
        user.setLogin(login);
        user.setEmail(login + "@example.com");
        user.setActivated(true);
        user.setPassword(passwordEncoder.encode("test"));
        return userRepository.saveAndFlush(user);
    }

    private String authenticate(String login) throws Exception {
        LoginVM loginVM = new LoginVM();
        loginVM.setUsername(login);
        loginVM.setPassword("test");
        Map<?, ?> body = om.readValue(
            mockMvc
                .perform(post("/api/authenticate").contentType(MediaType.APPLICATION_JSON).content(om.writeValueAsBytes(loginVM)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsByteArray(),
            Map.class
        );
        return (String) body.get("id_token");
    }

    private int authenticationStatus(String token) throws Exception {
        return mockMvc
            .perform(get("/api/authenticate").header("Authorization", "Bearer " + token))
            .andReturn()
            .getResponse()
            .getStatus();
    }
}
