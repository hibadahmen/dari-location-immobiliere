package immobilier.example.immobilier.service;

import immobilier.example.immobilier.model.DemandeLocation;
import immobilier.example.immobilier.model.Logement;
import immobilier.example.immobilier.model.StatutDemande;
import immobilier.example.immobilier.model.StatutLogement;
import immobilier.example.immobilier.model.Utilisateur;
import immobilier.example.immobilier.repository.DemandeLocationRepository;
import immobilier.example.immobilier.repository.LogementRepository;
import immobilier.example.immobilier.security.repository.UtilisateurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DemandeLocationService {

    private final DemandeLocationRepository repository;
    private final UtilisateurRepository utilisateurRepository;
    private final LogementRepository logementRepository;
    private final EmailService emailService;

    public DemandeLocationService(
            DemandeLocationRepository repository,
            UtilisateurRepository utilisateurRepository,
            LogementRepository logementRepository,
            EmailService emailService) {
        this.repository = repository;
        this.utilisateurRepository = utilisateurRepository;
        this.logementRepository = logementRepository;
        this.emailService = emailService;
    }

    // Afficher toutes les demandes
    public List<DemandeLocation> getAll() {
        return repository.findAll();
    }

    // Demandes envoyées par le locataire connecté
    public List<DemandeLocation> getMesDemandes(String email) {
        return repository.findByLocataireEmail(email);
    }

    // Demandes reçues par le propriétaire connecté
    public List<DemandeLocation> getDemandesRecues(String email) {
        return repository.findByLogementProprietaireEmail(email);
    }

    // Consulter une demande
    public Optional<DemandeLocation> getById(Long id) {
        return repository.findById(id);
    }

    // Ajouter une demande : le locataire est l'utilisateur connecté
    public DemandeLocation ajouter(DemandeLocation d, String emailLocataire) {
        Utilisateur locataire = utilisateurRepository.findByEmail(emailLocataire)
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Locataire introuvable"));

        if (d.getLogement() == null || d.getLogement().getId() == null) {
            throw erreur(HttpStatus.BAD_REQUEST, "Logement manquant");
        }
        Logement logement = logementRepository.findById(d.getLogement().getId())
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Logement introuvable"));

        if (logement.getStatut() != StatutLogement.DISPONIBLE) {
            throw erreur(HttpStatus.BAD_REQUEST, "Ce logement n'est plus disponible");
        }
        if (d.getDateDebut() == null || d.getDateFin() == null
                || d.getDateFin().isBefore(d.getDateDebut())) {
            throw erreur(HttpStatus.BAD_REQUEST, "Dates invalides");
        }

        if (d.getDateDebut().isBefore(LocalDate.now())) {
            throw erreur(HttpStatus.BAD_REQUEST, "La date de debut est deja passee");
        }
        if (d.getMessage() == null || d.getMessage().isBlank()) {
            throw erreur(HttpStatus.BAD_REQUEST, "Message obligatoire");
        }

        // Une seule demande en attente par locataire et par logement
        boolean dejaEnAttente = repository.findByLogementId(logement.getId()).stream()
                .anyMatch(x -> x.getStatut() == StatutDemande.EN_ATTENTE
                        && x.getLocataire().getId().equals(locataire.getId()));
        if (dejaEnAttente) {
            throw erreur(HttpStatus.CONFLICT, "Vous avez deja une demande en attente pour ce logement");
        }

        d.setId(null);
        d.setLocataire(locataire);
        d.setLogement(logement);
        d.setDate(LocalDate.now());
        d.setStatut(StatutDemande.EN_ATTENTE);
        DemandeLocation enregistree = repository.save(d);

        // Email au proprietaire (en arriere-plan)
        emailService.notifierNouvelleDemande(
                logement.getProprietaire().getEmail(),
                logement.getTitre(),
                locataire.getPrenom() + " " + locataire.getNom(),
                locataire.getEmail(),
                locataire.getTelephone() == null ? "" : locataire.getTelephone(),
                enregistree.getDateDebut().toString(),
                enregistree.getDateFin().toString(),
                enregistree.getMessage());

        return enregistree;
    }

    // Modifier une demande
    public DemandeLocation modifier(Long id, DemandeLocation d) {
        d.setId(id);
        return repository.save(d);
    }

    // Accepter une demande (le logement devient LOUE)
    public DemandeLocation accepter(Long id, String emailProprietaire) {
        DemandeLocation d = demandeDuProprietaire(id, emailProprietaire);
        if (d.getLogement().getStatut() != StatutLogement.DISPONIBLE) {
            throw erreur(HttpStatus.BAD_REQUEST, "Ce logement est deja loue");
        }
        d.setStatut(StatutDemande.ACCEPTEE);

        Logement logement = d.getLogement();
        logement.setStatut(StatutLogement.LOUE);
        logementRepository.save(logement);

        return repository.save(d);
    }

    // Refuser une demande
    public DemandeLocation refuser(Long id, String emailProprietaire) {
        DemandeLocation d = demandeDuProprietaire(id, emailProprietaire);
        d.setStatut(StatutDemande.REJETEE);
        return repository.save(d);
    }

    // Supprimer une demande
    @Transactional
    public void supprimer(Long id, String emailLocataire) {
        DemandeLocation demande = repository.findById(id)
                .orElseThrow(() -> erreur(
                        HttpStatus.NOT_FOUND, "Demande introuvable"));
        if (demande.getStatut() == StatutDemande.ACCEPTEE) {
            throw erreur(HttpStatus.CONFLICT,
                    "Une demande acceptée ne peut pas être supprimée.");
        }
        if (demande.getLocataire() == null
                || !emailLocataire.equals(demande.getLocataire().getEmail())) {
            throw erreur(HttpStatus.FORBIDDEN,
                    "Vous pouvez supprimer uniquement vos propres demandes");
        }

        repository.delete(demande);
    }
    // Vérifie que la demande concerne un logement de ce propriétaire
    private DemandeLocation demandeDuProprietaire(Long id, String email) {
        DemandeLocation d = repository.findById(id)
                .orElseThrow(() -> erreur(HttpStatus.NOT_FOUND, "Demande introuvable"));
        if (!d.getLogement().getProprietaire().getEmail().equals(email)) {
            throw erreur(HttpStatus.FORBIDDEN, "Cette demande ne vous concerne pas");
        }
        if (d.getStatut() != StatutDemande.EN_ATTENTE) {
            throw erreur(HttpStatus.BAD_REQUEST, "Cette demande a deja ete traitee");
        }
        return d;
    }

    private ResponseStatusException erreur(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
