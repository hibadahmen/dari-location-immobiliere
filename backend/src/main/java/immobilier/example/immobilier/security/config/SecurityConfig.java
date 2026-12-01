package immobilier.example.immobilier.security.config;
import immobilier.example.immobilier.security.service.UtilisateurDetailsService;


import immobilier.example.immobilier.security.tokenisation.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(UtilisateurDetailsService detailsService,
                                                            PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(detailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(DaoAuthenticationProvider provider) {
        return new ProviderManager(provider);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable());
        http.cors(Customizer.withDefaults());   // utilise CorsConfig
        http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/error").permitAll()   // pour renvoyer les vrais messages d'erreur

                // Propriétaire : ses logements (avant la règle publique /logements/{id})
                .requestMatchers("/logements/mes-logements").hasRole("PROPRIETAIRE")

                // Public : connexion, inscription, contact, voir les logements
                .requestMatchers("/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/utilisateurs").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/contact").permitAll()
                .requestMatchers(HttpMethod.GET, "/logements", "/logements/{id}").permitAll()

                // Propriétaire : gérer ses logements et traiter les demandes
                .requestMatchers("/logements/**").hasRole("PROPRIETAIRE")
                .requestMatchers(HttpMethod.GET, "/demandes/recues").hasRole("PROPRIETAIRE")
                .requestMatchers("/demandes/*/accepter", "/demandes/*/refuser").hasRole("PROPRIETAIRE")

                // Locataire : envoyer une demande et voir les siennes
                .requestMatchers(HttpMethod.POST, "/demandes").hasRole("LOCATAIRE")
                .requestMatchers(HttpMethod.GET, "/demandes/mes-demandes").hasRole("LOCATAIRE")
                .requestMatchers(HttpMethod.GET, "/demandes/{id}").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/demandes/{id}").hasRole("LOCATAIRE")
                .requestMatchers("/demandes/**").denyAll()

                // Liste / modification des utilisateurs : interdit (données privées)
                .requestMatchers("/utilisateurs/**").denyAll()

                // Le reste : connecté seulement
                .anyRequest().authenticated()
        );

        // pas connecte ou token invalide : 401 (le front deconnecte alors l'utilisateur)
        http.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));

        http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
