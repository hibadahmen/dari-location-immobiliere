package immobilier.example.immobilier.service;

import immobilier.example.immobilier.model.Utilisateur;
import immobilier.example.immobilier.security.repository.UtilisateurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class UtilisateurService {

    private final UtilisateurRepository repository;
    public UtilisateurService(UtilisateurRepository repository) {
        this.repository = repository;
    }

    // Afficher tous les utilisateurs
    public List<Utilisateur> getAll() {
        return repository.findAll();
    }

    // Consulter un utilisateur par ID
    public Optional<Utilisateur> getById(Long id) {
        return repository.findById(id);
    }

    // Modifier un utilisateur (le mot de passe n'est pas changé ici)
    public Utilisateur modifier(Long id, Utilisateur u) {
        Utilisateur ancien = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        ancien.setNom(u.getNom());
        ancien.setPrenom(u.getPrenom());
        ancien.setTelephone(u.getTelephone());
        return repository.save(ancien);
    }

    // Supprimer un utilisateur
    public void supprimer(Long id) {
        repository.deleteById(id);
    }
}
