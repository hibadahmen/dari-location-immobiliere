
package immobilier.example.immobilier.controller;

import immobilier.example.immobilier.model.Utilisateur;
import immobilier.example.immobilier.service.UtilisateurService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/utilisateurs")
public class UtilisateurController {

    private final UtilisateurService service;
    private final immobilier.example.immobilier.security.service.UtilisateurService securityService;

    public UtilisateurController(UtilisateurService service,
            immobilier.example.immobilier.security.service.UtilisateurService securityService) {
        this.service = service;
        this.securityService = securityService;
    }

    // Afficher tous les utilisateurs
    @GetMapping
    public List<Utilisateur> listeUtilisateurs() {
        return service.getAll();
    }

    // Consulter un utilisateur
    @GetMapping("/{id}")
    public Utilisateur consulterUtilisateur(@PathVariable Long id) {
        return service.getById(id)
                .orElseThrow(() ->
                    new RuntimeException("Utilisateur introuvable"));
    }

    // Ajouter un utilisateur
    @PostMapping
    public Utilisateur ajouter(@RequestBody Utilisateur u) {
        return securityService.inscrire(u);
    }

    // Modifier un utilisateur
    @PutMapping("/{id}")
    public Utilisateur modifier(
            @PathVariable Long id,
            @RequestBody Utilisateur u) {
        return service.modifier(id, u);
    }

    // Supprimer un utilisateur
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable Long id) {
        service.supprimer(id);
    }
}
