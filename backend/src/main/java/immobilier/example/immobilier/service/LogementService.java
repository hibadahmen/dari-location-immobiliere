package immobilier.example.immobilier.service;

import immobilier.example.immobilier.model.DemandeLocation;
import immobilier.example.immobilier.model.Logement;
import immobilier.example.immobilier.model.StatutLogement;
import immobilier.example.immobilier.model.Utilisateur;
import immobilier.example.immobilier.repository.DemandeLocationRepository;
import immobilier.example.immobilier.repository.LogementRepository;
import immobilier.example.immobilier.security.repository.UtilisateurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class LogementService {

    private final LogementRepository repository;
    private final UtilisateurRepository utilisateurRepository;
    private final DemandeLocationRepository demandeRepository;

    public LogementService(LogementRepository repository,
                           UtilisateurRepository utilisateurRepository,
                           DemandeLocationRepository demandeRepository) {
        this.repository = repository;
        this.utilisateurRepository = utilisateurRepository;
        this.demandeRepository = demandeRepository;
    }

    // Afficher tous les logements
    public List<Logement> getAll() {
        return repository.findAll();
    }

    // Afficher les logements du propriétaire connecté
    public List<Logement> getMesLogements(String email) {
        return repository.findByProprietaireEmail(email);
    }

    // Consulter un logement par ID
    public Optional<Logement> getById(Long id) {
        return repository.findById(id);
    }

    // Ajouter un logement : le propriétaire est l'utilisateur connecté
    public Logement ajouter(Logement l, String emailProprietaire) {
        Utilisateur proprietaire = utilisateurRepository.findByEmail(emailProprietaire)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        l.setId(null);
        l.setProprietaire(proprietaire);
        if (l.getStatut() == null) {
            l.setStatut(StatutLogement.DISPONIBLE);
        }
        return repository.save(l);
    }

    // Modifier un logement (seulement le sien)
    public Logement modifier(Long id, Logement l, String email) {
        Logement ancien = getLogementDe(id, email);
        l.setId(id);
        l.setProprietaire(ancien.getProprietaire());
        if (l.getStatut() == null) {
            l.setStatut(ancien.getStatut());
        }
        return repository.save(l);
    }

    // Supprimer un logement (seulement le sien) et ses demandes
    public void supprimer(Long id, String email) {
        getLogementDe(id, email);
        List<DemandeLocation> demandes = demandeRepository.findByLogementId(id);
        demandeRepository.deleteAll(demandes);
        repository.deleteById(id);
    }

    // Vérifie que le logement existe et appartient bien à cet email
    private Logement getLogementDe(Long id, String email) {
        Logement l = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Logement introuvable"));
        if (l.getProprietaire() == null || !l.getProprietaire().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Ce logement ne vous appartient pas");
        }
        return l;
    }
}
