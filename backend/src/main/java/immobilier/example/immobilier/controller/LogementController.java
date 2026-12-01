package immobilier.example.immobilier.controller;

import immobilier.example.immobilier.model.Logement;
import immobilier.example.immobilier.service.LogementService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/logements")
public class LogementController {

    private final LogementService service;

    public LogementController(LogementService service) {
        this.service = service;
    }

    // Afficher tous les logements (public)
    @GetMapping
    public List<Logement> listeLogements() {
        return service.getAll();
    }

    // Afficher MES logements (propriétaire connecté)

    @GetMapping("/mes-logements")
    public List<Logement> mesLogements(Authentication auth) {
        return service.getMesLogements(auth.getName());
    }

    // Consulter un logement (public)
    @GetMapping("/{id}")
    public Logement consulterLogement(@PathVariable Long id) {
        return service.getById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Logement introuvable"));
    }

    // Ajouter un logement (propriétaire)
    @PostMapping
    public Logement ajouterLogement(@RequestBody Logement l, Authentication auth) {
        return service.ajouter(l, auth.getName());
    }

    // Modifier un logement (propriétaire)
    @PutMapping("/{id}")
    public Logement modifierLogement(@PathVariable Long id,
                                     @RequestBody Logement l,
                                     Authentication auth) {
        return service.modifier(id, l, auth.getName());
    }

    // Supprimer un logement (propriétaire)
    @DeleteMapping("/{id}")
    public void supprimerLogement(@PathVariable Long id, Authentication auth) {
        service.supprimer(id, auth.getName());
    }
}
