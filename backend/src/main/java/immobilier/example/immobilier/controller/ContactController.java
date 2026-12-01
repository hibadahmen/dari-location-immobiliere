package immobilier.example.immobilier.controller;

import immobilier.example.immobilier.model.MessageContact;
import immobilier.example.immobilier.repository.MessageContactRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final MessageContactRepository repository;

    public ContactController(MessageContactRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<Void> envoyer(@RequestBody ContactRequest demande) {
        if (demande.type() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Choisissez un type de demande.");
        }

        String nom = verifierChamp(demande.nom(), 100, "nom");
        String email = verifierChamp(demande.email(), 254, "email");
        String sujet = verifierChamp(demande.sujet(), 150, "sujet");
        String message = verifierChamp(demande.message(), 4000, "message");

        if (!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Adresse e-mail invalide.");
        }

        repository.save(new MessageContact(demande.type(), nom, email, sujet, message));
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    private String verifierChamp(String valeur, int tailleMax, String champ) {
        if (valeur == null || valeur.isBlank() || valeur.strip().length() > tailleMax) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Champ invalide : " + champ);
        }
        return valeur.strip();
    }

    public record ContactRequest(
            MessageContact.Type type,
            String nom,
            String email,
            String sujet,
            String message
    ) {}
}