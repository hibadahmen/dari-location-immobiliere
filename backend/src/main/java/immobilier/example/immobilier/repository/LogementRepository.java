package immobilier.example.immobilier.repository;

import immobilier.example.immobilier.model.Logement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LogementRepository
        extends JpaRepository<Logement, Long> {

    // Les logements d'un propriétaire (via son email)
    List<Logement> findByProprietaireEmail(String email);
}
