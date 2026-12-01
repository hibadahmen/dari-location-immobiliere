package immobilier.example.immobilier.repository;

import immobilier.example.immobilier.model.DemandeLocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DemandeLocationRepository
        extends JpaRepository<DemandeLocation, Long> {

    // Les demandes envoyées par un locataire
    List<DemandeLocation> findByLocataireEmail(String email);

    // Les demandes d'un logement
    List<DemandeLocation> findByLogementId(Long id);

    // Les demandes reçues par un propriétaire
    List<DemandeLocation> findByLogementProprietaireEmail(String email);
}
