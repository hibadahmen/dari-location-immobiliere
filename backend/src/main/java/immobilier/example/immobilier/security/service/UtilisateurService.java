
package immobilier.example.immobilier.security.service;

import immobilier.example.immobilier.model.Utilisateur;
import immobilier.example.immobilier.security.model.AppRole;
import immobilier.example.immobilier.security.repository.UtilisateurRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

// nom de bean explicite : il existe aussi un UtilisateurService dans le package service
@Service("securityUtilisateurService")
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    // Injection via le constructeur
    @Autowired
    public UtilisateurService(UtilisateurRepository utilisateurRepository,
                             PasswordEncoder passwordEncoder) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Recherche un utilisateur par email
    public Optional<Utilisateur> trouverParEmail(String email) {
        return utilisateurRepository.findByEmail(email);
    }

    // Vérifie si l'email existe déjà
    public boolean existeParEmail(String email) {
        return utilisateurRepository.findByEmail(email).isPresent();
    }

    // Inscription (appelee par POST /utilisateurs) : verifications + mot de passe encode
    public Utilisateur inscrire(Utilisateur u) {
        if (u.getEmail() == null || u.getEmail().isBlank()
                || u.getMotDePasse() == null || u.getMotDePasse().isBlank()
                || u.getNom() == null || u.getNom().isBlank()
                || u.getPrenom() == null || u.getPrenom().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Remplissez tous les champs");
        }
        if (u.getMotDePasse().length() < 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Mot de passe trop court (4 caracteres minimum)");
        }
        if (u.getRole() == null) {
            u.setRole(AppRole.LOCATAIRE);
        }
        String email = u.getEmail().trim();
        if (existeParEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet email est deja utilise");
        }
        u.setId(null);
        u.setEmail(email);
        u.setMotDePasse(passwordEncoder.encode(u.getMotDePasse()));
        return utilisateurRepository.save(u);
    }
}
