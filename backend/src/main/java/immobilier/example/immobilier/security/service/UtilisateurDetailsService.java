package immobilier.example.immobilier.security.service;

import immobilier.example.immobilier.model.Utilisateur;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class UtilisateurDetailsService implements UserDetailsService {

    private final UtilisateurService utilisateurService;

    public UtilisateurDetailsService(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Ici le "username" est l'email
    @Override
    public UserDetails loadUserByUsername(String email) {
        Utilisateur u = utilisateurService.trouverParEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur introuvable"));

        return org.springframework.security.core.userdetails.User
                .withUsername(u.getEmail())
                .password(u.getMotDePasse())
                .roles(u.getRole().name())   // ROLE_LOCATAIRE ou ROLE_PROPRIETAIRE
                .build();
    }
}
