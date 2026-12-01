package immobilier.example.immobilier.repository;


import immobilier.example.immobilier.model.MessageContact;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageContactRepository
        extends JpaRepository<MessageContact, Long> {
}